import {useEffect, useSyncExternalStore} from "react";
import type {ChatMessage} from "../queries/chats/types.ts";
import {useQueryChatMessages} from "../queries/chats/queries.ts";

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

const notify = () => {
	for (const l of listeners) {
		l();
	}
}

export const changeMessage = (message: ChatMessage) => {
	const i = chatMessages[message.chat_id].findIndex(v => v.id === message.id);
	chatMessages[message.chat_id	][i] = message;
	chatMessages[message.chat_id] = [...chatMessages[message.chat_id]];
	notify();
}

export const deleteMessage = (message: ChatMessage) => {
	const i = chatMessages[message.chat_id].findIndex(v => v.id === message.id);
	chatMessages[message.chat_id].splice(i, 1);
	chatMessages[message.chat_id] =[...chatMessages[message.chat_id]];
	notify();
}

export const appendMessage = (message: ChatMessage) => {
	chatMessages[message.chat_id] = [...chatMessages[message.chat_id], message];
	notify();
}

export const useMessageStorage = (chatId: string) => {
	const {data: chatMsgsData} = useQueryChatMessages(chatId, !chatMessages[chatId]);
	useEffect(() => {
		if (!chatMessages) return;
		chatMessages[chatId] = chatMsgsData?.messages ?? garbageField;
		notify();
	}, [chatId, chatMsgsData]);
	return useSyncExternalStore(subscribe, () => chatMessages[chatId]);
}