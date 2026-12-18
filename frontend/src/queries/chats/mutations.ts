import {useMutation} from "@tanstack/react-query";
import {ChatType, KnownErrorAlerts, statusWithMessage} from "../utils.ts";
import {queryClient} from "../../queryClient.ts";
import {useNavigate} from "react-router";
import {getTanstackAlerts} from "../../utils/Alert.ts";

export const useMutationChat = () => {
	const navigate = useNavigate();
	const Alert = getTanstackAlerts();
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
				const v = KnownErrorAlerts[res.status];
				if (v) {
					Alert(
						v.header,
						v.type,
						v.description
					)
				}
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
export const useMutationDeleteChat = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async (chatId: string) => {
			const res = await fetch(`/api/chats/${chatId}`, {
				method: "DELETE",
				credentials: "include",
			})
			const v = KnownErrorAlerts[res.status];
			if (v) {
				Alert(
					v.header,
					v.type,
					v.description
				)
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
}
export const useMutationSendMessage = () => {
	const Alert = getTanstackAlerts();
	useMutation({
		mutationFn: async ({chatId, message}: { chatId: string, message: string }) => {
			const res = await fetch(`/api/chats/${chatId}/messages`, {
				method: "POST",
				credentials: "include",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({message})
			})
			const v = KnownErrorAlerts[res.status];
			if (v) {
				Alert(
					v.header,
					v.type,
					v.description
				)
			}
			return res;
		},
		onSuccess: (res, {chatId}) => {
			if (res.ok) {
				queryClient.invalidateQueries({queryKey: ["chat_messages", chatId]});
			}
		}
	})
}
export const useMutationAddMembers = () => {
	const Alert = getTanstackAlerts();
	useMutation({
		mutationFn: async ({chatId, targetIds}: { chatId: string, targetIds: string[] }) => {
			const res = await fetch(`/api/chats/${chatId}/members`, {
				method: "POST",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({targetIds})
			})
			const v = KnownErrorAlerts[res.status];
			if (v) {
				Alert(
					v.header,
					v.type,
					v.description
				)
			}
			return res;
		},
		onSuccess: (res) => {
			location.reload()
		}
	})
}
export const useMutationPatchChat = () => {
	const Alert = getTanstackAlerts();
	useMutation({
		mutationFn: async ({length, id, name}: {length: number, id: number, name: string}) => {
			const res = await fetch(`/api/chats/${id}/`, {
				method: "PATCH",
				credentials: "include",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({name, length})
			})
			const v = KnownErrorAlerts[res.status];
			if (v) {
				Alert(
					v.header,
					v.type,
					v.description
				)
			}
			return res.json();
		}
	});
}
export const useMutationDeleteMessage = () => {
	const Alert = getTanstackAlerts();
	useMutation({
		mutationFn: async ({messageId, chatId}: { messageId: string, chatId: string }) => {
			const res = await fetch(`/api/chats/messages/${messageId}`, {
				method: "DELETE",
				credentials: "include",
			})
			const v = KnownErrorAlerts[res.status];
			if (v) {
				Alert(
					v.header,
					v.type,
					v.description
				)
			}
			return res;
		},
		onSuccess: async (res, {chatId}) => {
			await queryClient.invalidateQueries({queryKey: ["chat_messages", chatId]});
			location.reload();
		}
	})
}
export const useMutationPatchMessage = () => {
	const Alert = getTanstackAlerts();
	useMutation({
		mutationFn: async ({messageId, chatId, message}: { messageId: string, chatId: string, message: string }) => {
			const res = await fetch(`/api/chats/messages/${messageId}`, {
				method: "PATCH",
				credentials: "include",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({message: message})
			})
			const v = KnownErrorAlerts[res.status];
			if (v) {
				Alert(
					v.header,
					v.type,
					v.description
				)
			}
			return res;
		},
		onSuccess: async (res, {chatId}) => {
			await queryClient.invalidateQueries({queryKey: ["chat_messages", chatId]});
			location.reload();
		}
	})
}
export const useMutationChatPicture = () => {
	const Alert = getTanstackAlerts();
	useMutation({
		mutationFn: async ({file, chatId}: { file: Blob, chatId: string }) => {
			const res = await fetch(`/api/chats/${chatId}/picture`, {
				method: "PATCH",
				credentials: "include",
			})
			const v = KnownErrorAlerts[res.status];
			if (v) {
				Alert(
					v.header,
					v.type,
					v.description
				)
			}
			return
		},
	})
}