import {
	BadRequestException,
	ConflictException,
	ForbiddenException,
	Injectable,
	NotFoundException
} from '@nestjs/common';
import {PrismaService} from "../prisma/prisma.service.js";
import {Prisma, PrivilageEnum, ChatEnum} from "../generated/prisma/client.js";
import {SocketGateway} from "../socket/socket.gateway.js";
import {PrismaClientKnownRequestError} from "@prisma/client/runtime/client";

@Injectable()
export class ChatsService {
	constructor(private readonly conn: PrismaService, private readonly gateway: SocketGateway) {}

	async handleMessage(userId: bigint, chatId: bigint, username: string, message: string) {
		const isApart = await this.conn.chat_user.findFirst({
			where: { user_id: userId, chat_id: chatId },
		})
		if (!isApart) {
			throw new ForbiddenException("User not apart of chat");
		}
		const i = await this.conn.chat_message.create({
			data: {user_id: userId, chat_id: chatId, msg: message},
			select: {id: true, user_id: true, chat_id: true, msg: true, created_at: true, chat_message_user_reference: {
				select: {username: true, display_name: true, picture: true}
			}
			}
		}).catch((err) => {
			if (err instanceof Prisma.PrismaClientKnownRequestError) {
				if (err.code === "P2003") {
					throw new BadRequestException("Invalid chat ID");
				}
			}
			throw err;
		})
		const users = await this.conn.chat_user.findMany({
			where: { chat_id: chatId },
			select: { user_id: true, chat_user_user_reference: true }
		})
		const r = {
			id: i.id,
			user_id: i.user_id,
			chat_id: i.chat_id,
			msg: i.msg,
			created_at: i.created_at,
			username: i.chat_message_user_reference.username,
			display_name: i.chat_message_user_reference.display_name,
			picture: i.chat_message_user_reference.picture,
		};
		let roomIds = this.usersRowToEmitField(users); // USERID FILTRING WEBSOCKETS
		this.gateway.emitMessageToRoom(roomIds, "chats:messages:sent", Object.fromEntries(Object.entries(r).map(([key, value]) => typeof value === "bigint" ? ([key, value.toString()]) : ([key, value]))));
		return;
	}

	async delMessage(messageId: bigint) {
		try {
			const m = await this.conn.chat_message.findFirstOrThrow({
				where: { id: messageId },
				select: {
					id: true, user_id: true, chat_id: true, msg: true, created_at: true,
					chat_message_user_reference: {
						select: {id: true, username: true, display_name: true, picture: true}
					},
					chat_message_chat_reference: {
						select: {id: true}
					}
				}
			})
			const rowsGetReceiverUsers = await this.conn.chat_user.findMany({
				where: { chat_id: m.chat_message_chat_reference.id },
				select: { user_id: true }
			})
			let userIds = this.usersRowToEmitField(rowsGetReceiverUsers);
			await this.conn.chat_message.delete({
				where: {id: messageId}
			})
			const r = {
				id: m.id,
				user_id: m.user_id,
				chat_id: m.chat_id,
				msg: m.msg,
				created_at: m.created_at,
				username: m.chat_message_user_reference.username,
				display_name: m.chat_message_user_reference.display_name,
				picture: m.chat_message_user_reference.picture,
			};
			this.gateway.emitMessageToRoom(userIds, "chats:messages:delete", Object.fromEntries(Object.entries(r).map(([key, value]) => typeof value === "bigint" ? ([key, value.toString()]) : ([key, value]))));

		} catch (err) {
			if (err instanceof Prisma.PrismaClientKnownRequestError) {
				if (err.code === "P2025") {
					throw new NotFoundException("Invalid message ID");
				}
			}
			throw err;
		}
	}

	async updMessage(userId: bigint, username: string, messageId: bigint, newMessage: string) {
		try {
			const m = await this.conn.chat_message.update({
				where: {id: messageId},
				data: { msg: newMessage },
				select: {
					id: true, user_id: true, chat_id: true, msg: true, created_at: true,
					chat_message_user_reference: {
						select: {id: true, username: true, display_name: true, picture: true}
					},
				}
			});
			const rowChatId = await this.conn.chat_message.findFirst({
				where: { id: messageId },
				select:
					{ chat_message_chat_reference:
						{ select:
							{ id: true }
						}
					},
			})

			if (!rowChatId) { throw new NotFoundException("Invalid message"); } //ON DELETE CASCADE => CHAT ID NOT NULL (prisma), only for prisma to work

			const rowsUserIds = await this.conn.chat_user.findMany({
				where: { chat_id: rowChatId.chat_message_chat_reference.id },
				select: { user_id: true }
			})
			let roomIds = [];
			for (let i = 0; i < rowsUserIds.length; i++) {
				roomIds.push(`chat:${rowsUserIds[i]}`);
			}
			const r = {
				id: m.id,
				user_id: m.user_id,
				chat_id: m.chat_id,
				msg: m.msg,
				created_at: m.created_at,
				username: m.chat_message_user_reference.username,
				display_name: m.chat_message_user_reference.display_name,
				picture: m.chat_message_user_reference.picture,
			};
			this.gateway.emitMessageToRoom(roomIds, "chats:messages:update", {
				message:  Object.fromEntries(Object.entries(r).map(([key, value]) => typeof value === "bigint" ? ([key, value.toString()]) : ([key, value])))
			});
		} catch (err) {
			if (err instanceof Prisma.PrismaClientKnownRequestError) {
				if (err.code === "P2025") {
					throw new NotFoundException("Invalid message ID");
				}
				throw err;
			}
		}
	}

	async getMessages(chatId: bigint) {
		const msgs = await this.conn.chat_message.findMany({
			where: { chat_id: chatId },
			orderBy: { id: "asc"},
			select: {
				id: true,
				chat_id: true,
				user_id: true,
				chat_message_user_reference: {
					select: {username: true, picture: true, display_name: true}
				},
				msg: true,
				created_at: true
			}
		})
		return msgs.map((m, i) => ({
			id: m.id.toString(),
			chat_id: m.chat_id.toString(),
			user_id: m.user_id.toString(),
			username: m.chat_message_user_reference.username,
			display_name: m.chat_message_user_reference.display_name,
			msg: m.msg,
			created_at: m.created_at,
			picture: String(process.env.BUCKET_DOMAIN) + m.chat_message_user_reference.picture
		}));
	}

	async createChat(userId: bigint, chatType: ChatEnum, targetId: bigint) {
		if (chatType === "DIRECT") {
			if (userId === targetId) {
				throw new BadRequestException("Cannot make a DM with yourself")
			}
			const biggerId = userId > targetId ? userId : targetId;
			const smallerId = userId < targetId ? userId : targetId;
			await this.conn.relation.findFirstOrThrow({
				where: { owner_id: userId, other_id: targetId, relationship: "FRIEND" },
			}).catch((err) => {
				if (err instanceof Prisma.PrismaClientKnownRequestError) {
					if (err.code === "P2025") {
						throw new NotFoundException("Friend not found");
					}
				}
				throw err;
			})
			const result = await this.conn.chat.findFirst({
				where: { dm_key: `${smallerId}:${biggerId}` },
				select: { id: true }
			})
			if (result?.id) {
				return result.id.toString();
			}
			return await this.conn.$transaction(async (t) => {
				const createChat = await t.chat.create({data: {type: "DIRECT", dm_key: `${smallerId}:${biggerId}`}});
				const users = await t.user.findMany({
					where: {
						id: {
							in: [userId, targetId]
						}
					},
					select: {username: true, id: true}
				}) //pozor na pořadí vrácené..
				await t.chat_user.createMany({
					data: [
						{user_id: userId, chat_id: createChat.id, privilage: "USER", display_username: users.filter(u => u.id === userId)[0].username},
						{user_id: targetId,	 chat_id: createChat.id, privilage: "USER", display_username: users.filter(u => u.id === targetId)[0].username},
					]
				})
				return createChat.id.toString();
			})
		} else if (chatType === "GROUP") {
			return await this.conn.$transaction(async (t) => {
				const createChat = await t.chat.create({data: {type: "GROUP"}});
				const user = await t.user.findFirst({
					where: { id: userId },
					select: {username: true, id: true}
				})
				await t.chat_user.create({data: {user_id: userId, chat_id: createChat.id, privilage: "OWNER", display_username: user!.username}});
				return createChat.id.toString();
			})
		}
	}

	//OPTIMALIZATION NEEDED
	async getChats(userId: bigint) {
		const allChats = await this.conn.chat_user.findMany({
			where: { user_id: userId },
			select: { chat_user_chat_reference: { select: { name: true, id: true, type: true, dm_key: true, picture: true } } },
		});
		const directChats = allChats.filter(r => r.chat_user_chat_reference.type === "DIRECT");
		const otherUserIds = directChats.map(r => {
			const spl = r.chat_user_chat_reference.dm_key!.split(":")
			const ind = spl.findIndex(i => i === userId.toString()) === 0 ? 1 : 0;
			return ({other_id: BigInt(spl[ind]), chat_id: r.chat_user_chat_reference.id}); //potential server crash point - probably not though
		})
		const directUsers = await this.conn.chat_user.findMany({
			where: {
				AND: otherUserIds.map(u => ({
					user_id: u.other_id,
					chat_id: u.chat_id,
				}))
			},
			select: { display_username: true, chat_id: true, chat_user_user_reference: {select: {picture: true}}, chat_user_chat_reference: { select: { type: true }, } }
		})

		const res = {chats: allChats.map((a) => { //when directUser chatId === current ID and directUser type is DIRECT ...
			const searchDirectResult = directUsers.find(u => ( u.chat_id === a.chat_user_chat_reference.id && a.chat_user_chat_reference.type === "DIRECT"))
			const name = searchDirectResult?.display_username ?? a.chat_user_chat_reference.name;
			const id = String(a.chat_user_chat_reference.id)
			const picture = String(process.env.BUCKET_DOMAIN) + (searchDirectResult?.chat_user_user_reference.picture ?? a.chat_user_chat_reference.picture);
			return {name, id, picture}
		})}

		return res;
	}

	async getChat(userId: bigint, chatId: bigint) {
		try {
			const res = await this.conn.chat_user.findFirstOrThrow({
				where: {user_id: userId, chat_id: chatId},
				select: {chat_user_chat_reference: {select: {name: true, id: true, type: true, dm_key: true, picture: true}}},
			});
			if (res.chat_user_chat_reference.type === ChatEnum.DIRECT) {
				const spl = res.chat_user_chat_reference.dm_key!.split(":");
				const ind = spl.findIndex(i => i === userId.toString()) === 0 ? 1 : 0;
				const user = await this.conn.chat_user.findFirst({
					where: {user_id: userId, chat_id: chatId},
					select: { display_username: true, chat_user_user_reference: { select: {picture: true} } }
				})
				return {
					name: user?.display_username,
					id: res?.chat_user_chat_reference.id.toString(),
					type: res.chat_user_chat_reference.type,
					picture: String(process.env.BUCKET_DOMAIN) + user?.chat_user_user_reference.picture,
				};
			}
			return {
				name: res?.chat_user_chat_reference.name,
				id: res?.chat_user_chat_reference.id.toString(),
				type: res.chat_user_chat_reference.type,
				picture: String(process.env.BUCKET_DOMAIN) + res.chat_user_chat_reference.picture,
			};
		} catch (err) {
			if (err instanceof Prisma.PrismaClientKnownRequestError) {
				if (err.code === "P2025") {
					throw new NotFoundException("Invalid chat ID");
				}
			}
			throw err;
		}
	}

	async updateChat(chatId: bigint, name: string) {
		await this.conn.chat.update({
			where: { id: chatId },
			data: { name: name },
		})
		const userIdRows = await this.conn.chat_user.findMany({
			where: { chat_id: chatId },
			select: { user_id: true}
		});
		const roomIds = this.usersRowToEmitField(userIdRows);
		return this.gateway.emitMessageToRoom(roomIds, "chats:update", {chatId: chatId.toString(), name})
	}

	async deleteChat(chatId: bigint) {
		try {
			const userIdsRows = await this.conn.chat_user.findMany({
				where: { chat_id: chatId },
				select: { user_id: true }
			})
			await this.conn.chat.delete({
				where: {id: chatId},
			})

			const roomIds = this.usersRowToEmitField(userIdsRows);
			//needs emit
		} catch (err) {
			if (err instanceof Prisma.PrismaClientKnownRequestError) {
				if (err.code === "P2025") {
					throw new NotFoundException("Invalid chat ID");
				}
			}
			console.error(err);
		}
	}

	async getMembers(chatId: bigint) {
		const userRows = await this.conn.chat_user.findMany({
			where: { chat_id: chatId },
			select: { privilage: true, chat_id: true, id: true, chat_user_user_reference: { select: { id: true, username: true, picture: true, display_name: true } } }
		})
		return userRows.map(r => ({
			id: r.id.toString(),
			user_id: r.chat_user_user_reference.id.toString(),
			chat_id: r.chat_id.toString(),
			username: r.chat_user_user_reference.username,
			privilage: r.privilage,
			picture: String(process.env.BUCKET_DOMAIN) + r.chat_user_user_reference.picture,
			display_name: r.chat_user_user_reference.display_name
		}));
	}

	async createMembers(userId: bigint, targetIds: bigint[], chatId: bigint) {
		try {
			const u = await this.conn.chat_user.createMany({
				data: targetIds.map(t => ({ chat_id: chatId, user_id: t, privilage: "USER", display_username: ""})), //NEEDS CHANGES (display_username)
			})
			const r = await this.conn.chat_user.findMany({
				where: {user_id: { in: targetIds }, chat_id: chatId },
				select: {id: true, user_id: true, chat_id: true, privilage: true, chat_user_user_reference: {select: {username: true, picture: true, display_name: true}} }
			})
			const users = await this.conn.chat_user.findMany({
				where: { chat_id: chatId },
				select: { user_id: true }
			})
			const roomIds = this.usersRowToEmitField(users);
			this.gateway.emitMessageToRoom(roomIds, "chats:members:add", r.map((v) => ({
				id: v.id.toString(),
				user_id: v.user_id.toString(),
				chat_id: v.chat_id.toString(),
				privilage: v.privilage,
				display_name: v.chat_user_user_reference.display_name,
				username: v.chat_user_user_reference.username,
				picture: v.chat_user_user_reference.picture,
			})));
			const chat = await this.conn.chat.findFirst({
				where: {id: chatId},
				select: {id: true, name: true, picture: true, type: true, created_at: true}
			})
			this.gateway.emitMessageToRoom([...targetIds.map((v) => v.toString())], "chats:add", Object.fromEntries(
					Object.entries(chat!).map(([key, value]) => {
						if (typeof value === "bigint")
						{
							return ([key, value.toString()]);
						} else {
							return ([key, value]);
						}
					})
				))
			return;
		} catch (err) {
			if (err instanceof Prisma.PrismaClientKnownRequestError) {
				if (err.code === "P2002") {
					throw new ConflictException("User already in chat");
				}
				if (err.code === "P2025") {
					throw new ConflictException("Chat or user not found");
				}
			}
			throw err;
		}
	}

	async updateMember(userId: bigint, memberId: bigint, newRole: PrivilageEnum) {
		try {
			const u = [];
			if (newRole === PrivilageEnum.OWNER) {
				await this.conn.$transaction(async (t) => {
					const qm = await t.chat_user.update({
						where: {id: memberId},
						data: {privilage: newRole},
						select: {id: true, user_id: true, chat_id: true, privilage: true, chat_user_user_reference: {select: {username: true, picture: true, display_name: true}} }
					})
					const qu = await t.chat_user.update({
						where: {user_id_chat_id: {user_id: userId, chat_id: qm.chat_id}},
						data: {privilage: PrivilageEnum.ADMIN},
						select: {id: true, user_id: true, chat_id: true, privilage: true, chat_user_user_reference: {select: {username: true, picture: true, display_name: true}} }
					})
					u.push(qm);
					u.push(qu);
				}).catch(err => console.error(err));
			} else {
				const q = await this.conn.chat_user.update({
					where: { id: memberId },
					data: { privilage: newRole },
					select: {id: true, user_id: true, chat_id: true, privilage: true, chat_user_user_reference: {select: {username: true, picture: true, display_name: true}} }
				})
				u.push(q);
			}
			const userRows = await this.conn.chat_user.findMany({
				where: { chat_id: u[0].chat_id },
			})
			const roomIds = this.usersRowToEmitField(userRows);
			console.log("EMITTING TO: ", roomIds)
			this.gateway.emitMessageToRoom(roomIds, "chats:members:update", u.map((v) => ({
				id: v.id.toString(),
				user_id: v.user_id.toString(),
				chat_id: v.chat_id.toString(),
				privilage: v.privilage,
				display_name: v.chat_user_user_reference.display_name,
				username: v.chat_user_user_reference.username,
				picture: v.chat_user_user_reference.picture,
			})))
			return;
		} catch (err) {
			if (err instanceof Prisma.PrismaClientKnownRequestError) {
				if (err.code === "P2025") {
					throw new NotFoundException("User not in chat");
				}
			}
			throw err;
		}
	}

	async deleteMember(memberId: bigint) {
		try {
			const u = await this.conn.chat_user.delete({
				where: { id: memberId },
				select: {id: true, user_id: true, chat_id: true, privilage: true, chat_user_user_reference: {select: {username: true, picture: true, display_name: true}} }
			})
			const userRows = await this.conn.chat_user.findMany({
				where: { chat_id: u.chat_id },
			})
			const userIds = this.usersRowToEmitField(userRows);
			this.gateway.emitMessageToRoom(userIds, "chats:members:delete", {
				id: u.id.toString(),
				user_id: u.user_id.toString(),
				chat_id: u.chat_id.toString(),
				privilage: u.privilage,
				display_name: u.chat_user_user_reference.display_name,
				username: u.chat_user_user_reference.username,
				picture: u.chat_user_user_reference.picture,
			})
			const chat = await this.conn.chat.findFirst({
				where: {id: u.chat_id},
				select: {id: true, name: true, picture: true, type: true, created_at: true}
			})
			this.gateway.emitMessageToRoom([u.user_id.toString()], "chats:delete", Object.fromEntries(
				Object.entries(chat!).map(([key, value]) => {
					if (typeof value === "bigint")
					{
						return ([key, value.toString()]);
					} else {
						return ([key, value]);
					}
				})
			))
			return;
		} catch (err) {
			if (err instanceof Prisma.PrismaClientKnownRequestError) {
				if (err.code === "P2025") {
					throw new NotFoundException("User not in chat");
				}
			}
			throw err;
		}
	}

	async leaveChat(userId: bigint, chatId: bigint) {
		const u = await this.conn.chat_user.findFirst({
			where: {user_id: userId, chat_id: chatId},
			select: {privilage: true}
		}).catch(e => {
			if (e instanceof PrismaClientKnownRequestError) {
				if (e.code === "P2025") {
					throw new ConflictException("User not in chat");
				}
			}
			throw e;
		})
		if (u?.privilage === PrivilageEnum.OWNER) {
			const a = await this.conn.chat_user.findMany({
				where: {chat_id: chatId},
				take: 2
			})
			if (a.length === 2) {
				throw new ConflictException("Group must be empty");
			}
		}
		const chat = await this.conn.chat_user.delete({
			where: {
				user_id_chat_id: {user_id: userId, chat_id: chatId},
				select: {id: true, name: true, picture: true, type: true, created_at: true}
			}
		})
		this.gateway.emitMessageToRoom([userId.toString()], "chats:delete", Object.fromEntries(
			Object.entries(chat!).map(([key, value]) => {
				if (typeof value === "bigint")
				{
					return ([key, value.toString()]);
				} else {
					return ([key, value]);
				}
			})
		))
		return;
	}

	async getChatUserPrivilages(userId: bigint, chatId: bigint) {
		const result = await this.conn.chat_user.findFirstOrThrow({
			where: { chat_id: chatId, user_id: userId },
			select: { privilage: true }
		}).catch((e) => {
			if (e instanceof Prisma.PrismaClientKnownRequestError) {
				if (e.code === "P2025") {
					throw new NotFoundException("User not found");
				}
			}
		})
		return result!.privilage;
	}

	/*private async systemMessage(chatId: bigint, message: string) {
		const users = await this.conn.chat_user.findMany({
			where: { chat_id: chatId },
		})

	}*/

	private usersRowToEmitField(rowsUserIds: { user_id: bigint }[]) {
		let roomIds = [];
		console.log("UsersRowToEmitField RECEIVER: ", rowsUserIds);
		for (let i = 0; i < rowsUserIds.length; i++) {
			roomIds.push(rowsUserIds[i].user_id.toString());
		}
		return roomIds;
	}
}