import {useQuery} from "@tanstack/react-query";
import {statusWithMessage} from "../utils.ts";
import type {ChatData, ChatMembersData, ChatMessagesData, ChatsData} from "./types.ts";
import type {ChatPrivelageData} from "../relations/types.ts";

export const useQueryChats = () => useQuery<ChatsData>({
	queryKey: ["chats"],
	queryFn: async () => {
		const res = await fetch("/api/chats", {
			method: "GET",
			credentials: "include",
		});
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res.json();
	},
})

export const useQueryChatMembers = ({chatId, enabled}: {chatId: string, enabled: boolean}) => useQuery({
	queryKey: ["chat_members", chatId],
	queryFn: async (): Promise<ChatMembersData> => {
		const res = await fetch(`/api/chats/${chatId}/members`, {
			method: "GET",
			credentials: "include"
		})
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res.json();
	},
	enabled: enabled,
})

export const useQueryChatMessages = (chatId: string | null, enabled: boolean) => useQuery({
	queryKey: ["chat_messages", chatId],
	queryFn: async (): Promise<ChatMessagesData> => {
		const res = await fetch(`/api/chats/${chatId}/messages`, {
			method: "GET",
			credentials: "include"
		})
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		const data = res.json()
		console.log(`UQCM RECV: `, data)
		return data;
	},
	enabled: chatId !== null && enabled,
})

export const useQueryChat = (chatId: string | null) => useQuery({
	queryKey: ["chat_details", chatId],
	queryFn: async (): Promise<ChatData> => {
		const res = await fetch(`/api/chats/${chatId}`, {
			method: "GET",
			credentials: "include",
		});
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res.json();
	},
	enabled: chatId !== null
})

export const useQueryChatUserPrivilages = (chatId: string | null) => useQuery({
	queryKey: ["chat_privelages", chatId],
	queryFn: async (): Promise<ChatPrivelageData> => {
		const res = await fetch(`/api/chats/${chatId}/privilages`, {
			method: "GET",
			credentials: "include",
		})
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res.json();
	},
	enabled: chatId !== null,
})

export const useQueryAddChatMember = (chatId: string) => useQuery({
	queryKey: ["add_member", chatId],
	queryFn: async (): Promise<ChatMembersData> => {
		const res = await fetch(`/api/chats/:chatId/addable-members`, {
			method: "GET",
			credentials: "include",
		})
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res.json();
	}
})

