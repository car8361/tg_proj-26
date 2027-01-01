import z from "zod";
import {ChatEnum} from "../utils.js"
import {ChatMessageIdentifierResZod, FileMetadataInterfaceZod} from "../../../../http-server/src/shared/types.ts";

export const ChatBodyZod = z.object({
	name: z.string(),
	id: z.string(),
	type: z.enum(ChatEnum),
	picture: z.string(),
})

export type ChatBody = z.infer<typeof ChatBodyZod>;

export const ChatsDataZod = z.object({
	chats: ChatBodyZod.array(),
})

export type ChatsData = z.infer<typeof ChatsDataZod>;

export const ChatDataZod = z.object({
	chat: ChatBodyZod,
});

export type ChatData = z.infer<typeof ChatDataZod>;

export const ChatMessageZod = z.object({
	id: z.string(),
	chat_id: z.string(),
	user_id: z.string(),
	username: z.string(),
	msg: z.string(),
	created_at: z.date(),
	picture: z.string(),
	display_name: z.string(),
	files: FileMetadataInterfaceZod.array()
});

export type ChatMessage = z.infer<typeof ChatMessageZod>;

export type ChatMessageIdentifierRes = z.infer<typeof ChatMessageIdentifierResZod>;

export const ChatMessagesDataZod = z.object({
	success: z.boolean(),
	messages: ChatMessageZod.array()
})

export type ChatMessagesData = z.infer<typeof ChatMessagesDataZod>;

export const ChatMemberZod = z.object({
	id: z.string(),
	username: z.string(),
	picture: z.string(),
	display_name: z.string(),
	privilage: z.string(),
	chat_id: z.string(), //added - possible crash point if not on SS
	user_id: z.string(),
})

export type ChatMember = z.infer<typeof ChatMemberZod>;

export const ChatMembersDataZod = z.object({
	success: z.boolean(),
	members: ChatMemberZod.array()
})

export type ChatMembersData = z.infer<typeof ChatMembersDataZod>;