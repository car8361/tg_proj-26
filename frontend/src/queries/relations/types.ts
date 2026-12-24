import z from "zod";
import {PrivilageEnum} from "../utils.ts";

export const FriendRequestOutgoingBodyZod = z.object({
	targetName: z.string()
})

export type FriendRequestOutgoingBody = z.infer<typeof FriendRequestOutgoingBodyZod>;

export const FriendBodyZod = z.object({
	owner_username: z.string(),
	other_username: z.string(),
	owner_id: z.string(),
	other_id: z.string(),
	other_picture: z.string(),
	other_display_name: z.string(),
})

export type FriendBody = z.infer<typeof FriendBodyZod>;

export const FriendsDataZod = z.object({
	success: z.boolean(),
	friends: z.object({
		owner_username: z.string(),
		other_username: z.string(),
		owner_id: z.string(),
		other_id: z.string(),
		other_picture: z.string(),
		other_display_name: z.string(),
	}).array()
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





