import {BadRequestException, ConflictException, Injectable, NotFoundException} from '@nestjs/common';
import {GetObjectCommand, PutObjectCommand, S3Client} from "@aws-sdk/client-s3";
import { getSignedUrl} from "@aws-sdk/s3-request-presigner";
import {PrismaService} from "../prisma/prisma.service.js";
import {SocketGateway} from "../socket/socket.gateway.js";
import {PrismaClientKnownRequestError} from "../generated/prisma/internal/prismaNamespace.js";

@Injectable()
export class ObjectsService {
	private S3Client: S3Client;
	constructor(private readonly conn: PrismaService, private readonly gateway: SocketGateway) {
		if (!process.env.S3_API) {
			throw new Error("Missing S3 API in .env");
		}
		const api = process.env.S3_API; //+ "pfp"
		const token = process.env.S3_API_TOKEN;
		const accessKeyId = process.env.S3_ACCESS_KEY_ID;
		const accessKey = process.env.S3_SECRET_ACCESS_KEY;
		if (!api || !token || !accessKeyId || !accessKey) {
			throw new Error("S3 .env variables missing")
		}
		this.S3Client = new S3Client({
			region: "auto",
			endpoint: process.env.S3_API,
			credentials: {
				accessKeyId: accessKeyId,
				secretAccessKey: accessKey,
			},
			requestChecksumCalculation: "WHEN_REQUIRED",
			responseChecksumValidation: "WHEN_REQUIRED"
		})
	}
	async getPresignedUpload(prefix: string, length: number) {
		const url = await getSignedUrl(this.S3Client, new PutObjectCommand({
			Bucket: process.env.BUCKET_NAME,
			Key: `uploads/${prefix}`,
			ContentType: "image/png",
			ContentLength: length
		}), {expiresIn: 120})
		return url;
	}

	async getPresignedPerms(key: string) {
		const url = await getSignedUrl(this.S3Client, new GetObjectCommand({
			Bucket: process.env.BUCKET_NAME,
			Key: key,
		}), {expiresIn: 300})
		return url;
	}

	async saveUpload(destination: string, metadata: string) {
		const s = metadata.split(":");
		const id = s.pop();
		const type = s.pop();
		if (!type || !id) throw new BadRequestException("Invalid upload key");
		const bid = BigInt(id);
		switch (type) {
			case "uid": {
				const ru = await this.conn.user.findFirstOrThrow({
					where: {id: bid},
					select: {picture: true}
				}).catch(() => {throw new ConflictException("Invalid user id")})
				const u = await this.conn.user.update({
					where: {id: bid},
					data: {picture: destination}
				})
				const t = await this.conn.relation.findMany({
					where: {relation_other_user_reference: {id: u.id}},
					select: {relation_owner_user_reference: {select: {id: true}}}
				})
				const uids = t.map(v => v.relation_owner_user_reference.id.toString());
				this.gateway.emitMessageToRoom(uids, "users:update", u);
				return ru?.picture;
				break;
			}
			case "cid": {
				const rc = await this.conn.chat.findFirstOrThrow({
					where: {id: bid},
					select: {picture: true}
				}).catch(() => {
					throw new ConflictException("Invalid chat id")
				})
				const ch = await this.conn.chat.update({
					where: {id: bid},
					data: {picture: destination}
				})
				const t = await this.conn.chat_user.findMany({
					where: {id: ch.id},
					select: {user_id: true}
				})
				const uids = t.map(v => v.user_id.toString());
				this.gateway.emitMessageToRoom(uids, "chats:update", ch);
				return rc?.picture;
				break;
			}
		}
		return;
	}

	async patchFile(destination: string, metadata: string, success: boolean) {
		const s = metadata.split(":");
		const fileId = s.pop();
		const type = s.pop();
		if (!fileId || !type) throw new BadRequestException("Invalid upload key");
		const u = await this.conn.chat_file.findFirstOrThrow({
			where: {
				id: BigInt(fileId)
			},
			select: {user_id: true}
		}).catch((e) => {
			if (e instanceof PrismaClientKnownRequestError) {
				if (e.code === "P2025") throw new NotFoundException("User not found");
			}
			throw e;
		})
		const userId = u.user_id;
		if (!success) {
			const f = await this.conn.chat_file.delete({
				where: {id: BigInt(userId)},
			})
			this.gateway.emitMessageToRoom([f.user_id.toString()], "chats:messages:files:fail", f.id.toString());
			return;
		}
		const f = await this.conn.chat_file.update({
			where: {id: BigInt(fileId)},
			data: {path: destination}
		})
		this.gateway.emitMessageToRoom([f.user_id.toString()], "chats:messages:files:upload", f.id.toString());
		return;
	}

	async keyToGetPresigned(key: string) {
		const url = await getSignedUrl(this.S3Client, new GetObjectCommand({
			Bucket: process.env.BUCKET_NAME,
			Key: key
		}), {expiresIn: 3600});
		return url;
	}

	async keyToGetDownloadPresigned(key: string, filename: string) {
		const url = await getSignedUrl(this.S3Client, new GetObjectCommand({
			Bucket: process.env.BUCKET_NAME,
			Key: key,
			ResponseContentDisposition: `attachment; filename=${filename}`
		}), {expiresIn: 3600});
		return url;
	}

	deleteObjects(keys: string[]) {
		fetch(`${process.env.WORKER_URL}/objects`, {
			method: "DELETE",
			headers: {
				"Authorization": String(process.env.CLOUDFLARE_WORKER_SECRET),
				"Content-Type": "application/json"
			},
			body: JSON.stringify({keys})
		});
	}
}
