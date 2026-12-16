import {useSyncExternalStore} from "react";
import type {ChatMessage} from "./queries/chats/types.ts";
import {useQueryChatMessages} from "./queries/chats/queries.ts";

const listeners = new Set<() => void>();

const chatMessages: Record<string, ChatMessage[]> = {};

const garbageField: ChatMessage[] = [];

const subscribe = (onStoreChange: () => void) => {
	listeners.add(onStoreChange);
	return () => {
		listeners.delete(onStoreChange);
	};
}

const getSnapshot = () => {
	return chatMessages;
}

export const appendMessage = (message: ChatMessage) => {
	chatMessages[message.chat_id].push(message);
	for (const l of listeners) {
		l();
	}
}

export const useMessageStorage = (chatId: string) => {
	const {data: chatMsgsData} = useQueryChatMessages(chatId, !chatMessages[chatId]);
	chatMessages[chatId] = chatMsgsData?.messages ?? garbageField;
	return useSyncExternalStore(subscribe, () => chatMessages[chatId]);
}