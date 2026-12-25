import z from "zod";
import {PrivilageEnum, Relation} from "../utils.ts";

export const FriendRequestOutgoingBodyZod = z.object({
	targetName: z.string()
})

export type FriendRequestOutgoingBody = z.infer<typeof FriendRequestOutgoingBodyZod>;

export const FriendBodyZod = z.object({ //SS CHANGES REQUIRED
	owner_id: z.string(),
	other_id: z.string(),
	relation: z.enum(Relation),
	picture: z.string(),
	display_name: z.string(),
	username: z.string(),
})

export type FriendBody = z.infer<typeof FriendBodyZod>;

export const FriendsDataZod = z.object({
	success: z.boolean(),
	friends: FriendBodyZod.array() //SS CHANGES REQUIRED
})

export type FriendsData = z.infer<typeof FriendsDataZod>;

export const PendingFriendRequestsDataZod = z.object({
	success: z.boolean(),
	invites: z.object({
		invite_id: z.string(),
		user_id: z.string(),
		username: z.string(),
		created_at: z.string(),
		picture: z.string(),
		display_name: z.string(),
	}).array()
})

export type PendingFriendRequestsData = z.infer<typeof PendingFriendRequestsDataZod>;

export const OutgoingFriendRequestsDataZod = z.object({
	success: z.boolean(),
	invites: z.object({
		invite_id: z.string(),
		user_id: z.string(),
		username: z.string(),
		created_at: z.string(),
		picture: z.string(),
		display_name: z.string(),
	}).array()
})

export type OutgoingFriendRequestsData = z.infer<typeof OutgoingFriendRequestsDataZod>;

export const ChatPrivilageDataZod = z.object({
	success: z.boolean(),
	privilage: z.enum(PrivilageEnum)
})

export type ChatPrivelageData = z.infer<typeof ChatPrivilageDataZod>;





