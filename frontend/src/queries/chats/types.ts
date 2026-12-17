import z from "zod";
import {ChatType} from "../utils.js"

export const ChatsDataZod = z.object({
	chats: z.object({
		name: z.string(),
		id: z.string(),
		picture: z.string()
	}).array(),
})

export type ChatsData = z.infer<typeof ChatsDataZod>;

export const ChatDataZod = z.object({
	chat: z.object({
		name: z.string(),
		id: z.string(),
		type: z.enum(ChatType),
		picture: z.string(),
	})
});

export type ChatData = z.infer<typeof ChatDataZod>;

export const ChatBodyZod = z.object({
	name: z.string(),
	id: z.string(),
	type: z.enum(ChatType),
	picture: z.string(),
})

export type ChatBody = z.infer<typeof ChatBodyZod>;

export const ChatMessage = z.object({
	id: z.string(),
	chat_id: z.string(),
	username: z.string(),
	msg: z.string(),
	created_at: z.string(),
	picture: z.string(),
	display_name: z.string(),
});

export type ChatMessage = z.infer<typeof ChatMessage>;

export const ChatMessagesDataZod = z.object({
	success: z.boolean(),
	messages: ChatMessage.array()
})

export type ChatMessagesData = z.infer<typeof ChatMessagesDataZod>;

export const ChatMember = z.object({
	id: z.string(),
	username: z.string(),
	picture: z.string(),
	display_name: z.string()
})

export type ChatMember = z.infer<typeof ChatMember>;

export const ChatMembersDataZod = z.object({
	success: z.boolean(),
	members: ChatMember.array()
})

export type ChatMembersData = z.infer<typeof ChatMembersDataZod>;