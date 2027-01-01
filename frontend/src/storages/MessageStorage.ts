import {useEffect, useMemo, useSyncExternalStore} from "react";
import type {ChatMessage, ChatMessageIdentifierRes} from "../queries/chats/types.ts";
import {useQueryChatMessages} from "../queries/chats/queries.ts";
import {appendUsersUnique, findAndMergeUser, useUsersStorage} from "./UserStorage.ts";
import {UserDataZod} from "../queries/auth/types.ts";
import z from "zod";
import {FileMetadataInterfaceZod} from "../../../http-server/src/shared/types.ts";

export const MessageStorageInterfaceZod = z.object({
	id: z.string(),
	chat_id: z.string(),
	user_id: z.string(),
	msg: z.string(),
	created_at: z.union([z.string(), z.date()]).pipe(z.coerce.date()),
	files: FileMetadataInterfaceZod.array(),
})

export type MessageStorageInterface = z.infer<typeof MessageStorageInterfaceZod>;

const listeners = new Set<() => void>();

const chatMessages: Record<string, MessageStorageInterface[]> = {};

const garbageChatMessages: MessageStorageInterface[] = [];

const garbageField: ChatMessage[] = [];

const subscribe = (onStoreChange: () => void) => {
	listeners.add(onStoreChange);
	return () => {
		listeners.delete(onStoreChange);
	};
}

const getSnapshot = (chatId: string) => {
	return chatMessages[chatId];
}

const notify = () => {
	for (const l of listeners) {
		l();
	}
}

export const changeMessage = (message: MessageStorageInterface) => {
	const i = chatMessages[message.chat_id].findIndex(v => v.id === message.id);
	chatMessages[message.chat_id	][i] = message;
	chatMessages[message.chat_id] = [...chatMessages[message.chat_id]];
	notify();
}

export const deleteMessage = (identifier: ChatMessageIdentifierRes) => {
	const i = chatMessages[identifier.chat_id].findIndex(v => v.id === identifier.id);
	if (i === -1) return;
 	chatMessages[identifier.chat_id].splice(i, 1);
	chatMessages[identifier.chat_id] = [...chatMessages[identifier.chat_id]];
	notify();
}

export const appendMessage = (message: MessageStorageInterface) => {
	chatMessages[message.chat_id] = [...chatMessages[message.chat_id], message];
	notify();
}

export const useMessageStorage = (chatId: string) => {
	const {data: chatMsgsData, isLoading: msgsLoading} = useQueryChatMessages(chatId,  !chatMessages[chatId] );
	useEffect(() => {
		if (msgsLoading) return;
		chatMessages[chatId] = chatMsgsData?.messages ?? garbageChatMessages;
		const p = UserDataZod.array().safeParse(chatMsgsData?.messages);
		if (!p.success) {console.error	(p); return;}
		appendUsersUnique(p.data);
		notify();
	}, [chatId, chatMsgsData, msgsLoading]);
	const messageStore = useSyncExternalStore(subscribe, () => getSnapshot(chatId));
	const userStore = useUsersStorage();
	return useMemo(() => {
		console.log("MERGE: ", findAndMergeUser(messageStore));
		return messageStore !== garbageField ? findAndMergeUser(messageStore) : garbageField;
	}, [chatMsgsData, messageStore, userStore]);
}