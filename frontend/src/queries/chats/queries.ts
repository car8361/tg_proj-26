import {useMutation, useQuery} from "@tanstack/react-query";
import type {
	GetChat,
	GetChatMembers,
	GetChatMessages,
	 GetChatPrivilage,
	GetChats,
} from "../../types/types.ts";
import { ChatType } from "../utils.ts";
import { statusWithMessage } from "../utils.ts";
import {queryClient} from "../../queryClient.ts";
import {useNavigate} from "react-router";

export const useQueryChats = () => useQuery<GetChats>({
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

export const useMutationChat = () => {
	const navigate = useNavigate();
	return useMutation({
		mutationFn: async ({chatType, targetId}: { chatType: ChatType, targetId?: string }) => {
			console.log(`SENDING: chatType: ${chatType}, targetId: ${targetId}`);
			const res = await fetch("/api/chats/", {
				method: "POST",
				credentials: "include",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({chatType, targetId}),
			})
			if (!res.ok) {
				throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
			}
			return res;
		},
		onSuccess: async (res) => {
			if (res.ok) {
				queryClient.invalidateQueries({queryKey: ["chats"]});
				const data = await res.json();
				console.log("MUT CHAT DATA", data);
				navigate(`/chats?chatId=${data.id}`);
			}
		}
	})
}

export const useMutationDeleteChat = () => useMutation({
	mutationFn: async (chatId: string) => {
		const res = await fetch(`/api/chats/${chatId}`, {
			method: "DELETE",
			credentials: "include",
		})
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res;
	},
	onSuccess: (res) => {
		if (res.ok) {
			queryClient.invalidateQueries({queryKey: ["chats"]});
			location.reload();
		}
	}
})

export const useQueryChatMembers = (chatId: string | null) => useQuery({
	queryKey: ["chat_members", chatId],
	queryFn: async (): Promise<GetChatMembers> => {
		const res = await fetch(`/api/chats/${chatId}/members`, {
			method: "GET",
			credentials: "include"
		})
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res.json();
	},
	enabled: chatId !== null,
})

export const useQueryChatMessages = (chatId: string | null) => useQuery({
	queryKey: ["chat_messages", chatId],
	queryFn: async (): Promise<GetChatMessages> => {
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
	enabled: chatId !== null,
})

export const useMutationSendMessage = () => useMutation({
	mutationFn: async ({chatId, message} : {chatId: string, message: string}) => {
		const res = await fetch(`/api/chats/${chatId}/messages`, {
			method: "POST",
			credentials: "include",
			headers: {"Content-Type": "application/json"},
			body: JSON.stringify({message})
		})
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res;
	},
	onSuccess: (res, {chatId}) => {
		if (res.ok) {
			queryClient.invalidateQueries({queryKey: ["chat_messages", chatId]});
			location.reload()
		}
	}
})

export const useQueryChat = (chatId: string | null) => useQuery({
	queryKey: ["chat_details", chatId],
	queryFn: async (): Promise<GetChat> => {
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
	queryFn: async (): Promise<GetChatPrivilage> => {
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

export const useMutationAddMembers = () => useMutation({
	mutationFn: async ({chatId, targetIds} : {chatId: string, targetIds: string[]}) => {
		const res = await fetch(`/api/chats/${chatId}/members`, {
			method: "POST",
			headers: {"Content-Type": "application/json"},
			body: JSON.stringify({targetIds})
		})
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res;
	},
	onSuccess: (res) => {
		location.reload()
	}
})

export const useQueryAddChatMember = (chatId: string) => useQuery({
	queryKey: ["add_member", chatId],
	queryFn: async (): Promise<GetChatMembers> => {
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

export const useMutationUpdChat = () => useMutation({
	mutationFn: async ({chatId, name} : {chatId: string, name: string}) => {
		const res = await fetch(`/api/chats/${chatId}/`, {
			method: "PATCH",
			credentials: "include",
			headers: {"Content-Type": "application/json"},
			body: JSON.stringify({name})
		})
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res.json();
	}
});

export const useMutationDeleteMessage = () => useMutation({
	mutationFn: async ({messageId, chatId} : {messageId: string, chatId: string}) => {
		const res = await fetch(`/api/chats/messages/${messageId}`, {
			method: "DELETE",
			credentials: "include",
		})
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res;
	},
	onSuccess: async (res, {chatId}) => {
		await queryClient.invalidateQueries({queryKey: ["chat_messages", chatId]});
		location.reload();
	}
})

export const useMutationPatchMessage = () => useMutation({
	mutationFn: async ({messageId, chatId, message} : {messageId: string, chatId: string, message: string}) => {
		const res = await fetch(`/api/chats/messages/${messageId}`, {
			method: "PATCH",
			credentials: "include",
			headers: {"Content-Type": "application/json"},
			body: JSON.stringify({message: message})
		})
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res;
	},
	onSuccess: async (res, {chatId}) => {
		await queryClient.invalidateQueries({queryKey: ["chat_messages", chatId]});
		location.reload();
	}
})

export const useMutationChatPicture = () => useMutation({
	mutationFn: async ({form, chatId} : {form: FormData, chatId: string}) => {
		const value = form.get("file");
		const file = value instanceof File ? value : null;
		if (file === null) { return; }
		const res = await fetch(`/api/chats/${chatId}/picture`, {
			method: "PATCH",
			credentials: "include",
		})
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}

		const data = await res.json();

		const url = data.url;
		const resCf = await fetch(url, {
			method: "PUT",
			headers: {"Content-Type": file.type},
			body: file
		})
		if (!resCf.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
	},
	onSuccess: async (res, {chatId}) => {
		location.reload();
	}
})