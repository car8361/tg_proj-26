import {ConflictException, Injectable, NotFoundException} from '@nestjs/common';
import { PrismaService } from "../prisma/prisma.service.js";
import {Prisma, RelationshipType} from "../generated/prisma/client.js";
import {PrismaClientKnownRequestError} from "@prisma/client/runtime/client";
import {SocketGateway} from "../socket/socket.gateway.js";
import {RelationResZod, RelationUserResZod} from "../shared/types.js";

@Injectable()
export class RelationsService {
	constructor(private readonly conn: PrismaService, private readonly gateway: SocketGateway) {}

	async createInvite(userId: bigint, targetName: string) {
		try {
			const other_user = await this.conn.user.findFirstOrThrow({
				where: { username: targetName },
				select: { id: true }
			})
			await this.conn.$transaction(async (t) => {
				const o = await t.relation.create({
					data: { owner_id: userId, other_id: other_user.id, relationship: RelationshipType.INVITE_OUTGOING },
					select: { id: true, other_id: true, relationship: true, relation_owner_user_reference: {select: {username: true, picture: true, display_name: true}} }
				})
				const {relation_owner_user_reference: o_user, ...o_data} = o;
				const i = await t.relation.create({
					data: { owner_id: other_user.id, other_id: userId, relationship: RelationshipType.INVITE_INGOING },
					select: { id: true, other_id: true, relationship: true, relation_owner_user_reference: {select: {username: true, picture: true, display_name: true}} }
				})
				const {relation_owner_user_reference: i_user, ...i_data} = i;
				this.gateway.emitMessageToRoom([other_user.id.toString()], "relations:add", RelationUserResZod.parse({...i_user, ...i_data, relation: i.relationship, user_id: i.other_id}))
				this.gateway.emitMessageToRoom([userId.toString()], "relations:add", RelationUserResZod.parse({...o_user, ...o_data, relation: o.relationship, user_id: o.other_id}))
			})
			return;
		} catch (err) {
			if (err instanceof Prisma.PrismaClientKnownRequestError) {
				if (err.code === "P2002") { //unique constraint err code
					console.log("Case 2")
					throw new ConflictException("Friend request already sent")
				}
				if (err.code === "P2025") {
					throw new NotFoundException("User doesn't exist");
				}
			}
			throw err;
		}
	}

	async deleteInvite(userId: bigint, inviteId: bigint) {
		try {
			await this.conn.$transaction(async (t) => {
				const o = await t.relation.delete({
					where: { owner_id: userId, id: inviteId, OR: [{relationship: RelationshipType.INVITE_OUTGOING}, {relationship: RelationshipType.INVITE_INGOING}] },
					select: { id: true, other_id: true, relationship: true }
				})
				const i = await t.relation.delete({
					where: {
						owner_id_other_id: { owner_id: o.other_id, other_id: userId },
						OR: [{relationship: RelationshipType.INVITE_OUTGOING}, {relationship: RelationshipType.INVITE_INGOING}]
					},
					select: { id: true, other_id: true, relationship: true }
				})
				this.gateway.emitMessageToRoom([i.other_id.toString()], "relations:delete", RelationResZod.parse({id: o.id, relation: o.relationship, user_id: o.other_id}));
				this.gateway.emitMessageToRoom([o.other_id.toString()], "relations:delete", RelationResZod.parse({id: i.id, relation: i.relationship, user_id: i.other_id}));
			})
		} catch (err) {
			if (err instanceof PrismaClientKnownRequestError) {
				if (err.code === "P2002") {
					throw new ConflictException("You already have a relation with this person")
				}
				if (err.code === "P2025") {
					throw new NotFoundException("Friend request not found")
				}
				throw err;
			}
		}
	}

	async acceptInvite(userId: bigint, inviteId: bigint) { //rozbíjí logiku - nelze hledat podle inviteId
		console.log("RECVINV: ", userId, inviteId);
		try {
			await this.conn.$transaction(async (t) => {
				const o = await t.relation.update({
					where: { owner_id: userId, id: inviteId, relationship: RelationshipType.INVITE_INGOING },
					data: { relationship: RelationshipType.FRIEND },
					select: { id: true, other_id: true, relationship: true }
				})
				const i = await t.relation.update({
					where: { owner_id_other_id: { owner_id: o.other_id, other_id: userId }, relationship: RelationshipType.INVITE_OUTGOING },
					data: { relationship: RelationshipType.FRIEND },
					select: {id: true, other_id: true, relationship: true }
				})
				this.gateway.emitMessageToRoom([i.other_id.toString()], "relations:update", RelationResZod.parse({ id: o.id, user_id: o.other_id, relation: o.relationship}));
				this.gateway.emitMessageToRoom([o.other_id.toString()], "relations:update", RelationResZod.parse({ id: i.id, user_id: i.other_id, relation: i.relationship}));
			})
		} catch (err) {
			console.log(err);
			if (err instanceof PrismaClientKnownRequestError) {
				if (err.code === "P2002") {
					throw new ConflictException("You already have a relation with this person")
				}
				if (err.code === "P2025") {
					throw new NotFoundException("Friend request not found")
				}
			}
			throw err;
		}
	}

	async myRelations(userId: bigint) {
		const res = await this.conn.relation.findMany({
			where: {
				owner_id: userId
			},
			select: {
				id: true,
				relationship: true,
				relation_other_user_reference: {select: {username: true, id: true, picture: true, display_name: true}},
			}
		})
		return res.map(v => {
			const {relation_other_user_reference: user, ...data} = v;
			return RelationUserResZod.parse({...user, ...data, user_id: user.id, relation: data.relationship});
		});
	}

	async deleteFriend(userId: bigint, otherId: bigint) {
		console.log("DELRECV: ", userId, otherId);
		try {
			await this.conn.$transaction(async (t) => {
				const u = await t.relation.delete({
					where: {
						relationship: RelationshipType.FRIEND,
						owner_id_other_id: { owner_id: userId, other_id: otherId },
					},
					select: {id: true, relationship: true, other_id: true}
				})
				const o = await t.relation.delete({
					where: {
						relationship: RelationshipType.FRIEND,
						owner_id_other_id: { owner_id: otherId, other_id: userId }
					},
					select: {id: true, relationship: true, other_id: true}
				})
				this.gateway.emitMessageToRoom([userId.toString()], "relations:delete", RelationResZod.parse({id: u.id, relation: u.relationship, user_id: u.other_id}));
				this.gateway.emitMessageToRoom([otherId.toString()], "relations:delete", RelationResZod.parse({id: o.id, relation: o.relationship, user_id: o.other_id}));
			})
		} catch (err) {
			if (err instanceof PrismaClientKnownRequestError) {
				if (err.code === "P2025") {
					throw new ConflictException("Friend not found")
				}
			}
			throw err;
		}
	}

	async block(userId: bigint, targetId: bigint) {
		try {
			await this.conn.$transaction(async (t) => {
				const affected = await t.relation.deleteMany({
					where: {
						OR: [
							{owner_id: userId, other_id: targetId, relationship: { in: [RelationshipType.FRIEND, RelationshipType.INVITE_OUTGOING, RelationshipType.INVITE_INGOING] }},
							{owner_id: targetId, other_id: userId, relationship: { in: [RelationshipType.FRIEND, RelationshipType.INVITE_OUTGOING, RelationshipType.INVITE_INGOING] }},
						]},
				})
				const u = await t.relation.create({
					data: {
						owner_id: userId,
						other_id: targetId,
						relationship: "BLOCKED",
					},
					select: {id: true, user_id: true, relationship: true, relation_other_user_reference: {select: {username: true, display_name: true, picture: true}},}
				})
				const {relation_other_user_reference: user, ...data} = u;
				this.gateway.emitMessageToRoom([userId.toString()], "relations:update", RelationUserResZod.parse({...user, ...data}));
				if (affected.count > 0) {
					this.gateway.emitMessageToRoom([targetId.toString()], "relations:delete", {user_id: targetId});
				}
				return;
			})
		} catch (err) {
			if (err instanceof PrismaClientKnownRequestError) {
				if (err.code === "P2002") {
					throw new ConflictException("Already blocked")
				}
				if (err.code === "P2025") {
					throw new NotFoundException("User not found")
				}
			}
			throw err;
		}
	}

	async unblock(userId: bigint, targetId: bigint) {
		try {
			await this.conn.relation.delete({
				where: {
					owner_id_other_id: { owner_id: userId, other_id: targetId, relationship: "BLOCKED" },
				}
			})
			this.gateway.emitMessageToRoom([userId.toString()], "relations:delete", {user_id: targetId});
			return;
		} catch (err) {
			if (err instanceof PrismaClientKnownRequestError) {
				if (err.code === "P2025") {
					throw new NotFoundException("User not blocked")
				}
			}
			throw err;
		}
	}
}
