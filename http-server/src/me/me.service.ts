import {Injectable, NotFoundException} from '@nestjs/common';
import {PrismaService} from "../prisma/prisma.service.js";
import {PrismaClientKnownRequestError} from "@prisma/client/runtime/client";
import {SocketGateway} from "../socket/socket.gateway.js";
import {RelationshipType} from "../generated/prisma/enums.js";
import {UserResZod} from "../shared/types.js";
import {ObjectsService} from "../object/objects.service.js";

@Injectable()
export class MeService {
	constructor(private readonly conn: PrismaService, private readonly gateway: SocketGateway, private readonly object: ObjectsService) {}

	async getMe(userId: bigint) {
		const result = await this.conn.user.findFirstOrThrow({
			where: {
				id: userId
			},
			select: {
				id: true,
				username: true,
				description: true,
				picture: true,
				display_name: true
			}
		}).catch(e => {
			if (e instanceof PrismaClientKnownRequestError) {
				if (e.code === "P2025") {
					throw new NotFoundException("User not found");
				}
			}
			throw e;
		})
		return {
			id: result.id.toString(),
			username: result.username,
			description: result.description,
			picture: await this.object.keyToGetPresigned(result.picture),
			display_name: result.display_name
		};
	}

	async patchMe(userId: bigint, display_name: string, description: string) {
		const u = await this.conn.user.update({
			where: { id: userId },
			data: { description: description, display_name: display_name },
		})
		const users = await this.conn.relation.findMany({
			where: {
				relationship: {notIn: [RelationshipType.BLOCKED]},
				other_id: userId,
			}
		})
		this.gateway.emitMessageToRoom([...users.map(v => v.owner_id.toString()), userId.toString()], "users:update", UserResZod.parse({...u, user_id: u.id}))
		return;
	}

	async deleteUser(id: bigint) {
		try {
			await this.conn.user.delete({
				where: {id},
			});
			this.gateway.exitRoom(id.toString());
		} catch (err) {
			if (err instanceof PrismaClientKnownRequestError && err.code === "P2025") {
				throw new NotFoundException(`User ${id} not found`)
			}
			throw err;
		}
	}
}
