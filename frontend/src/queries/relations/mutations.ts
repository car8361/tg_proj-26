import type {SetStateAction} from "react";
import {useMutation} from "@tanstack/react-query";
import type {FriendRequestOutgoingBody} from "./types.ts";
import {statusWithMessage} from "../utils.ts";
import {queryClient} from "../../queryClient.ts";

export const useMutationFriendRequest = (setInviteRes: React.Dispatch<SetStateAction<string>>) => useMutation({
	mutationFn: async (Data: FriendRequestOutgoingBody) => {
		const res = await fetch("/api/relations/invites/", {
			method: "POST",
			credentials: "include",
			headers: {"Content-Type": "application/json"},
			body: JSON.stringify(Data),
		})
		if (!res.ok) {
			res.status === 409 && setInviteRes("Friend request already sent");
			res.status === 404 && setInviteRes("User doesn't exist");
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res;
	},
	onSuccess: (res) => {
		if (res.ok) {
			setInviteRes("Invite successfully sent!");
			location.reload();
		}
	}
})
export const useMutationInvitesDelete = () => useMutation({
	mutationFn: async (inviteId: string) => {
		const res = await fetch(`/api/relations/invites/${inviteId}`, {
			method: "DELETE",
			credentials: "include",
		});
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res;
	},
	onSuccess: (res) => {
		if (res.ok) {
			queryClient.invalidateQueries({queryKey: ["invites_pending"]});
			queryClient.invalidateQueries({queryKey: ["invites_outgoing"]});
			location.reload();
		}
	}
})
export const useMutationInvitesAccept = () => useMutation({
	mutationFn: async (inviteId: string) => {
		const res = await fetch(`/api/relations/invites/${inviteId}`, {
			method: "PATCH",
			credentials: "include",
		});
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res;
	},
	onSuccess: (res) => {
		if (res.ok) {
			queryClient.invalidateQueries({queryKey: ["friends"]});
			location.reload();
		}
	}
})
export const useMutationDeleteFriend = () => useMutation({
	mutationFn: async (targetId: string) => {
		console.log("FUNCTION GOT: ", targetId);
		const res = await fetch(`/api/relations/friends`, {
			method: "DELETE",
			credentials: "include",
			headers: {"Content-Type": "application/json"},
			body: JSON.stringify({targetId}),
		})
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res;
	},
	onSuccess: (res) => {
		if (res.ok) {
			queryClient.invalidateQueries({queryKey: ["friends"]});
			location.reload();
		}
	}
})