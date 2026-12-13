import {BadRequestException, ConflictException, Injectable} from '@nestjs/common';
import {PutObjectCommand, S3Client} from "@aws-sdk/client-s3";
import { getSignedUrl} from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import {PrismaService} from "../prisma/prisma.service.js";

@Injectable()
export class ObjectService {
	private S3Client: S3Client;
	constructor(private readonly conn: PrismaService) {
		if (!process.env.S3_API) {
			throw new Error("Missing S3 API in .env");
		}
		const api = process.env.S3_API + "/pfp/";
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
	async getPresigned(prefix: string, length: number) {
		if (length > Number(process.env.CLOUDFLARE_UPLOAD_MAX_MB) * 1024 * 1024) throw new ConflictException("Upload too large");
		const url = await getSignedUrl(this.S3Client, new PutObjectCommand({
			Bucket: `social-media`,
			Key: `uploads/${prefix}`,
			ContentType: "image/png",
			ContentLength: length
		}))
		return url;
	}

	async saveUpload(key: string) {
		const t = key.split("/").pop();
		const value = t?.split("\\").pop();
		const type = value?.split(":")[0];
		const id = value?.split(":")[1];
		if (!value || !type || !id) throw new BadRequestException("Invalid upload key");
		switch (type) {
			case "uid":
				await this.conn.user.update({
					where: {id: BigInt(id)},
					data: {picture: `https://bucket.dnck.dev/${key}`}
				})
				break;
		}
		return;
	}
}
