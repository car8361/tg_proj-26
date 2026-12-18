import {useMutation} from "@tanstack/react-query";
import {ChatType, statusWithMessage} from "../utils.ts";
import {queryClient} from "../../queryClient.ts";
import {useNavigate} from "react-router";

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
export const useMutationSendMessage = () => useMutation({
	mutationFn: async ({chatId, message}: { chatId: string, message: string }) => {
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
		}
	}
})
export const useMutationAddMembers = () => useMutation({
	mutationFn: async ({chatId, targetIds}: { chatId: string, targetIds: string[] }) => {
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
export const useMutationPatchChat = () => useMutation({
	mutationFn: async ({length, id, name}: {length: number, id: number, name: string}) => {
		const res = await fetch(`/api/chats/${id}/`, {
			method: "PATCH",
			credentials: "include",
			headers: {"Content-Type": "application/json"},
			body: JSON.stringify({name, length})
		})
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res.json();
	}
});
export const useMutationDeleteMessage = () => useMutation({
	mutationFn: async ({messageId, chatId}: { messageId: string, chatId: string }) => {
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
	mutationFn: async ({messageId, chatId, message}: { messageId: string, chatId: string, message: string }) => {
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
	mutationFn: async ({form, chatId}: { form: FormData, chatId: string }) => {
		const value = form.get("file");
		const file = value instanceof File ? value : null;
		if (file === null) {
			return;
		}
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