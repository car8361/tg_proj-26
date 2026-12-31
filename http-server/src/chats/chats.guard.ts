import {
	BadRequestException,
	CanActivate,
	ExecutionContext,
	Inject,
	Injectable,
	NotFoundException
} from "@nestjs/common";
import {PrismaService} from "../prisma/prisma.service.js";
import {Reflector} from "@nestjs/core";
import {ChatEnum, PrivilageEnum} from "../generated/prisma/enums.js";
import { Request } from "express";
import {PrismaClientKnownRequestError} from "@prisma/client/runtime/client";
import {string} from "zod";
import {ChatPrivilageEnumerized} from "../prisma/types.js";
import {areBigintParsable, isBigintParsable} from "../utils.js";

/**
 * Pustí request dál pokud je vlastník zprávy
 *
 * přijímá:
 * - **messageId** z params,
 * - **session data**: verified, userId
 */

@Injectable()
export class IsMessageOwner implements CanActivate {
	constructor(private readonly conn: PrismaService) {}

	async canActivate(context: ExecutionContext) {
		const req = context.switchToHttp().getRequest();

		const messageId = req.params.messageId;
		const {userId, verified} = req.session;

		console.log("SERVER GOT:\nmessageId: ", messageId, "\nverified: ", verified);

		if (!messageId || !verified) {
			return false;
		}

		const cmd = await this.conn.chat_message.findFirstOrThrow({
			where: {id: messageId},
			select: {user_id: true},
		})
		return cmd.user_id === BigInt(userId);
	}
}

/**
 * Předá request pokud je vlastník chatu
 *
 * přijímá:
 * - **chatId** - z params
 * - **session data**: verified, userId
 */
/**@Injectable()
export class IsChatPrivilage implements CanActivate {
	constructor(private readonly conn: PrismaService) {}

	async canActivate(context: ExecutionContext) {
		const req = context.switchToHttp().getRequest();
		const {userId, verified} = req.session;
		const chatId = req.params.chatId;

		if (!verified || !chatId) {
			return false;
		}

		try {
			await this.conn.chat_user.findFirstOrThrow({
				where: {chat_id: chatId, },
				select: {id: true}
			})
		} catch {
			return false;
		}

		return true;
	}
}**/

export const Roles = Reflector.createDecorator<PrivilageEnum[]>();

/**
 * **Očekává:**
 * - chatId - params
 * - userId - session
 */
@Injectable()
export class IsChatPrivilage implements CanActivate {
	constructor(private reflector: Reflector, private readonly conn: PrismaService) {}

	async canActivate(context: ExecutionContext) {
		console.log("GUARD IsChatPrivelage RUNNING");
		const roles = this.reflector.get(Roles, context.getHandler());
		if (!roles) { return true; }
		const request = context.switchToHttp().getRequest();
		const session = request.session;
		const chatId = request.params.chatId;
		const userId = session.userId;
		console.log("\n\n\nRECEIVED:", session, chatId, userId);
		const result = await this.conn.chat_user.findFirst({
			where: {user_id: userId, chat_id: chatId, privilage: { in: roles}},
			select: {user_id: true},
		})
		return !!result?.user_id;
	}
}

/**
 * **Očekává:**
 * - targetId - body
 * - chatId - params
 * - userId - session
 */
@Injectable()
export class IsHigherPriority implements CanActivate {
	constructor(private readonly conn: PrismaService) {}

	async canActivate(context: ExecutionContext) {
		const req: Request = context.switchToHttp().getRequest();
		const memberId = req.params.memberId;
		const chatId = req.params.chatId;
		const userId = req.session.userId;
		if (!isBigintParsable(memberId) || !isBigintParsable(chatId)) {
			return false;
		}
		console.log(`BIGINT memberId: ${memberId}, user_id: ${userId}, member_id: ${memberId}`);
		const users = await this.conn.chat_user.findMany({
			where: {
				chat_id: BigInt(chatId),
				OR: [
					{user_id: userId},
					{id: BigInt(memberId)},
				]
			},
			select: {user_id: true, id: true, privilage: true},
		})
		console.log("USERS: ", users)
		const sr = users.find(user => user.user_id === BigInt(userId));
		const tr = users.find(user => user.id === BigInt(memberId));
		if (!sr || !tr) {
			return false;
		}
		if (ChatPrivilageEnumerized[sr.privilage] > ChatPrivilageEnumerized[tr.privilage]) {
			return false;
		}
		return true;
	}
}

/*
if (!users || users.length < 2) {
			return false;
		}
		const RequestorIndex = users[0].user_id === userId ? 0 : 1;
		const OtherIndex = users[0].user_id === targetId ? 0 : 1
		if (users[RequestorIndex].privilage <= users[OtherIndex].privilage) {
			return false;
		}
 */


@Injectable()
export class IsHigherThanNewRole implements CanActivate {
	constructor(private readonly conn: PrismaService) {}
	async canActivate(context: ExecutionContext) {
		const req = context.switchToHttp().getRequest();
		const newRole = req.body.newRole;
		const uid = req.session.userId;
		const cid = req.params.chat_id;
		const nl = ChatPrivilageEnumerized[newRole];
		if (!newRole || !isBigintParsable(uid) || !isBigintParsable(cid) || !nl) return false;
		const q = await this.conn.chat_user.findFirst({
			where: {chat_id: BigInt(cid), user_id: BigInt(uid)},
			select: {privilage: true}
		})
		if (!q) return false;
		if (ChatPrivilageEnumerized[q.privilage] <= nl) {
			return false;
		}
		return true;
	}
}

export const ChatTypes = Reflector.createDecorator<ChatEnum[]>();

@Injectable()
export class IsChatType implements CanActivate {
	constructor(private readonly conn: PrismaService, private reflector: Reflector) {}

	async canActivate(context: ExecutionContext) {
		const req = context.switchToHttp().getRequest();
		const allowed = this.reflector.get(ChatTypes, context.getHandler());
		const chatId = req.params.chatId;
		if (!isBigintParsable(chatId)) {
			throw new BadRequestException("Invalid chat id");
		}
		const chat = await this.conn.chat.findFirstOrThrow({
			where: {id: BigInt(chatId)},
			select: {type: true},
		}).catch(e => {
			if (e instanceof PrismaClientKnownRequestError) {
				if (e.code === "P2025") {
					throw new NotFoundException("Chat not found");
				}
			}
			throw e;
		})
		if (!allowed.find(x => x === chat.type)) {
			return false;
		}
		return true;
	}
}

@Injectable()
export class IsMember implements CanActivate {
	constructor(private readonly conn: PrismaService) {}
	async canActivate(context: ExecutionContext) {
		const req = context.switchToHttp().getRequest();
		const chatId = req.params.chatId;
		const userId = req.session.userId;
		if (!isBigintParsable(chatId) || !isBigintParsable(userId)) {
			console.log("NOT PARSABLE\n\n\n\n\n")
			return false;
		}
		const r = await this.conn.chat_user.findFirst({
			where: {user_id: BigInt(userId), chat_id: BigInt(chatId)},
			select: {id: true}
		})
		if (!r || !r.id) return false;
		return true;
	}
}

@Injectable()
export class OwnsFiles implements CanActivate {
	constructor(private readonly conn: PrismaService) {}
	async canActivate(context: ExecutionContext) {
		const req = context.switchToHttp().getRequest();
		const userId = req.session.userId;
		const chatId = req.params.chatId;
		const files =  req.body.files;
		if (!Array.isArray(files)) {
			console.log("NOT ARRAY");
			return false;
		}
		if (!isBigintParsable(userId) || !isBigintParsable(chatId) || !areBigintParsable(files)) {
			console.log("UNPARSABLE")
			return false;
		}
		const f = await this.conn.chat_file.findMany({
			where: {
				path: {not: null},
				id: {in: files.map(v => BigInt(v))},
				user_id: BigInt(userId),
				chat_id: BigInt(chatId)
			},
			select: {id: true}
		});
		return f.length === files.length;
	}
}

@Injectable()
export class IsFriends implements CanActivate {
	constructor(private readonly conn: PrismaService) {}
	async canActivate(context: ExecutionContext) {
		const req = context.switchToHttp().getRequest();
		const targetIds = req.body.targetIds;
		console.log(targetIds);
		if (!areBigintParsable(targetIds)) {
			console.log("UNPARSABLE")
			return false;
		}
		const q = await this.conn.relation.findMany({
			where: {relation_other_user_reference: {id: { in: targetIds.map(v => BigInt(v))}}, relationship: "FRIEND"},
			select: {id: true}
		})
		if (q.length !== targetIds.length) {
			console.log("INVALID LENGTHT")
			return false;
		}
		return true;
	}
}