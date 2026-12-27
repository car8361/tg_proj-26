import z from "zod";
import {PrivilageEnum, Relation} from "../utils.ts";

export const FriendRequestOutgoingBodyZod = z.object({
	targetName: z.string()
})

export type FriendRequestOutgoingBody = z.infer<typeof FriendRequestOutgoingBodyZod>;

export const RelationBodyZod = z.object({
	id: z.string(),
	user_id: z.string(),
	relation: z.enum(Relation),
	picture: z.string(),
	display_name: z.string(),
	username: z.string(),
})

export type RelationBody = z.infer<typeof RelationBodyZod>;

export const RelationsDataZod = z.object({
	success: z.boolean(),
	relations: RelationBodyZod.array()
})

export type RelationsData = z.infer<typeof RelationsDataZod>;

export const ChatPrivilageDataZod = z.object({
	success: z.boolean(),
	privilage: z.enum(PrivilageEnum)
})

export type ChatPrivelageData = z.infer<typeof ChatPrivilageDataZod>;





