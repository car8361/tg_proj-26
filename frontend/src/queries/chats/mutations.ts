import {useMutation} from "@tanstack/react-query";
import {ChatEnum, KnownErrorAlerts, PrivilageEnum} from "../utils.ts";
import {queryClient} from "../../queryClient.ts";
import {useNavigate} from "react-router";
import {AlertEnum, getTanstackAlerts} from "../../utils/Alert.ts";
import type {LocalFileStorageInterface} from "../../storages/LocalFileStorage.ts";
import {type FileMetadataInterface} from "../../../../http-server/src/shared/types.ts";

export const useMutationGetFile = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async ({chatId, fileId}: {chatId: string, fileId: string}) => {
			const res = await fetch(`/api/chats/${chatId}/file/${fileId}`, {
				method: "GET",
				credentials: "include",
			});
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
			const data = await res.json();
			return data.url;
		}
	})
}

export const useMutationChat = () => {
	const navigate = useNavigate();
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async ({chatType, targetId}: { chatType: ChatEnum, targetId?: string }) => {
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
		onSuccess: (res) => {
			if (res.ok) {
				queryClient.invalidateQueries({queryKey: ["chats"]});
				location.reload();
			}
		}
	})
}

export const useMutationDeleteMember = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async ({chatId, memberId}: {chatId: string, memberId: string}) => {
			const res = await fetch(`/api/chats/${chatId}/members/${memberId}`, {
				method: "DELETE",
				credentials: "include",
			})
		},
	});
}

export const useMutationPatchRoleMember = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async ({chatId, newRole, memberId}: {chatId: string, newRole: string, memberId: string}) => {
			const res = await fetch(`/api/chats/${chatId}/members/${memberId}`, {
				method: "PATCH",
				credentials: "include",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({newRole})
			})
		}
	})
}

export const useMutationLeaveChat = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async (chatId: string) => {
			const res = await fetch(`/api/chats/${chatId}/members/leave`, {
				method: "DELETE",
				credentials: "include",
			})
			if (!res.ok) {
				if (res.status === 409) {
					return Alert("Cannot leave", AlertEnum.ERROR, "The chat needs to be empty, before the owner can leave.")
				}
				const v = KnownErrorAlerts[res.status];
				if (v) {
					Alert(v.header, v.type, v.description);
				}
			}
			return res;
		},
		onSuccess: (res) => {
			queryClient.invalidateQueries({queryKey: ["chats"]});
		}
	})
}

export const useMutationSendMessage = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async ({chatId, message, files}: { chatId: string, message: string, files: string[] }) => {
			const res = await fetch(`/api/chats/${chatId}/messages`, {
				method: "POST",
				credentials: "include",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({message, files})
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
	})
}
export const useMutationAddMembers = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async ({chatId, targetIds}: { chatId: string, targetIds: string[] }) => {
			const res = await fetch(`/api/chats/${chatId}/members`, {
				method: "POST",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({targetIds})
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
	})
}
export const useMutationPatchChat = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async ({id, name}: {id: number, name: string}) => {
			const res = await fetch(`/api/chats/${id}/`, {
				method: "PATCH",
				credentials: "include",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({name})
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
			return res.json();
		}
	});
}
export const useMutationDeleteMessage = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async ({messageId, chatId}: { messageId: string, chatId: string }) => {
			const res = await fetch(`/api/chats/messages/${messageId}`, {
				method: "DELETE",
				credentials: "include",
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
	})
}
export const useMutationPatchMessage = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async ({messageId, chatId, message, files}: { messageId: string, chatId: string, message: string, files: string[] }) => {
			const res = await fetch(`/api/chats/messages/${messageId}`, {
				method: "PATCH",
				credentials: "include",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({message: message, files: files})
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
	})
}
export const useMutationChatPicture = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async ({length, chatId}: { length: number, chatId: string }) => {
			const res = await fetch(`/api/chats/${chatId}/picture`, {
				method: "PATCH",
				credentials: "include",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({length})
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
			const data = await res.json();
			return data.url;
		},
	})
}

export const useMutationUploadFile = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async ({length, chatId, name}: { length: number, chatId: string, name: string }) => {
			const res = await fetch(`/api/chats/${chatId}/file`, {
				method: "POST",
				credentials: "include",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({length, name})
			})
			if (!res.ok) {
				const v = KnownErrorAlerts[res.status];
				if (v) {
					Alert(v.header, v.type, v.description);
				}
			}
			const data = await res.json();
			return {url: data.url, id: data.id};
		}
	})
}

export const useMutatitionUpdateChatMember = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async ({chatId, userId, newRole} : {chatId: string, userId: string, newRole: PrivilageEnum}) => {
			const res = await fetch(`/api/${chatId}/members`, {
				method: "PATCH",
				credentials: "include",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({userId, newRole})
			})
			if (!res.ok) {
				const v = KnownErrorAlerts[res.status];
				if (v) {
					Alert(v.header, v.type, v.description)
				}
			}
			return;
		}
	});
}