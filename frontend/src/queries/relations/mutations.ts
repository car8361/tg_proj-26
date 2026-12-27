import type {SetStateAction} from "react";
import {useMutation} from "@tanstack/react-query";
import type {FriendRequestOutgoingBody} from "./types.ts";
import {KnownErrorAlerts, statusWithMessage} from "../utils.ts";
import {queryClient} from "../../queryClient.ts";
import {getTanstackAlerts} from "../../utils/Alert.ts";

export const useMutationFriendRequest = (setInviteRes: React.Dispatch<SetStateAction<string>>) => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async (Data: FriendRequestOutgoingBody) => {
			const res = await fetch("/api/relations/invites/", {
				method: "POST",
				credentials: "include",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify(Data),
			})
			if (!res.ok) {
				if (res.status === 409) return setInviteRes("Friend request already sent");
				if (res.status === 404) return setInviteRes("User doesn't exist");
				const v = KnownErrorAlerts[res.status];
				if (v) {
					return Alert(v.header, v.type, v.description);
				}
			}
			return res;
		}
	})
}
export const useMutationInvitesDelete = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async (inviteId: string) => {
			const res = await fetch(`/api/relations/invites/${inviteId}`, {
				method: "DELETE",
				credentials: "include",
			});
			if (!res.ok) {
				const v = KnownErrorAlerts[res.status];
				if (v) {
					return Alert(v.header, v.type, v.description);
				}
			}
			return res;
		},
	})
}
export const useMutationInvitesAccept = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async (inviteId: string) => {
			const res = await fetch(`/api/relations/invites/${inviteId}`, {
				method: "PATCH",
				credentials: "include",
			});
			if (!res.ok) {
				const v = KnownErrorAlerts[res.status];
				if (v) {
					return Alert(v.header, v.type, v.description);
				}
			}
			return res;
		},
	})
}
export const useMutationDeleteFriend = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async (targetId: string) => {
			const res = await fetch(`/api/relations/friends`, {
				method: "DELETE",
				credentials: "include",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({targetId}),
			})
			if (!res.ok) {
				const v = KnownErrorAlerts[res.status];
				if (v) {
					Alert(v.header, v.type, v.description);
				}
			}
			return res;
		},
	})
}