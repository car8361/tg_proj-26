import {BadRequestException, CanActivate, ExecutionContext, Injectable, NotFoundException} from "@nestjs/common";
import {PrismaService} from "../prisma/prisma.service.js";
import {Reflector} from "@nestjs/core";
import {ChatEnum, PrivilageEnum} from "../generated/prisma/enums.js";
import { Request } from "express";
import {PrismaClientKnownRequestError} from "@prisma/client/runtime/client";
import {string} from "zod";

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

		const cmd = await this.conn.chat_message.findFirst({
			select: {user_id: true},
			where: {id: messageId}
		});

		if (!cmd) {
			return false;
		}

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
		const userId = session.user_id;
		const result = await this.conn.chat_user.findFirst({
			where: {id: userId, privilage: { in: roles}},
			select: {user_id: true},
		})
		return !!result;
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
		const userId = req.session.user_id;
		if (typeof memberId !== "string" || /^\d+$/.test(memberId) || typeof chatId !== "string" || /^\d+$/.test(chatId)) {
			return false;
		}
		const users = await this.conn.chat_user.findMany({
			where: {
				chat_id: BigInt(memberId),
				OR: [
					{user_id: userId},
					{user_id: memberId},
				]
			},
			select: {user_id: true, privilage: true},
		})
		const sr = users.find(user => user.user_id === userId);
		const tr = users.find(user => user.user_id === BigInt(memberId));
		if (!sr || !tr) {
			return false;
		}
		if (sr.privilage > tr.privilage) {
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
		const uid = req.session.user_id;
		const cid = req.params.chat_id;
		const nl = PrivilageEnum[newRole as keyof typeof PrivilageEnum];
		if (!newRole || !uid || !cid || !nl) return false;
		const q = await this.conn.chat_user.findFirst({
			where: {chat_id: cid, user_id: uid},
			select: {privilage: true}
		})
		if (!q) return false;
		if (q.privilage <= nl) {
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
		if (!chatId) {
			throw new BadRequestException("Missing chat id");
		}
		const chat = await this.conn.chat.findFirstOrThrow({
			where: {id: chatId},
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