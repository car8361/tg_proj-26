import z from "zod";
import {PrivilageEnum, RelationshipType} from "../generated/prisma/enums.js";

const Id = z.union([z.string(), z.bigint()]).transform(String);

const privilage = z.enum(PrivilageEnum);

export const ChatMemberResZod = z.object({
	id: Id,
	username: z.string(),
	picture: z.string(),
	display_name: z.string(),
	privilage: privilage,
	chat_id: Id,
	user_id: Id,
})

export type ChatMemberRes = z.infer<typeof ChatMemberResZod>;

export const UserResZod = z.object({
	user_id: Id,
	picture: z.string(),
	display_name: z.string(),
	username: z.string(),
})

export type UserRes = z.infer<typeof UserResZod>;

export const RelatitonResZod = z.object({
	user_id: Id,
	relation: z.enum(RelationshipType),
	picture: z.string(),
	display_name: z.string(),
	username: z.string(),
})

export type RelationRes = z.infer<typeof RelatitonResZod>;

export const ChatMessageResZod = z.object({
	id: Id,
	chat_id: Id,
	user_id: Id,
	username: z.string(),
	msg: z.string(),
	created_at: z.date(),
	picture: z.string(),
	display_name: z.string(),
});

export type ChatMessageRes = z.infer<typeof ChatMessageResZod>;