import {useQuery} from "@tanstack/react-query";
import {statusWithMessage} from "../utils.ts";
import type {FriendsData, OutgoingFriendRequestsData, PendingFriendRequestsData} from "./types.ts";

export const useQueryFriends = () => useQuery<FriendsData>({
	queryKey: ["friends"],
	queryFn: async () => {
		const res = await fetch("/api/relations/friends", {
			method: "GET",
			credentials: "include",
		});
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res.json();
	},
})

export const useQueryPending = () => useQuery({
	queryKey: ["invites_pending"],
	queryFn: async (): Promise<PendingFriendRequestsData> => {
		const res = await fetch(`/api/relations/invites/pending`, {
			credentials: "include",
		});
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res.json();
	},
})

export const useQueryOutgoing = () => useQuery({
	queryKey: ["invites_outgoing"],
	queryFn: async (): Promise<OutgoingFriendRequestsData> => {
		const res = await fetch(`/api/relations/invites/outgoing`, {
			credentials: "include",
		});
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res.json();
	},
})

