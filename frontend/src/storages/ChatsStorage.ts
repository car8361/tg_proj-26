import type {ChatBody, ChatData} from "../queries/chats/types.ts";
import {useEffect, useSyncExternalStore} from "react";
import {useQueryChats} from "../queries/chats/queries.ts";

const garbageField: ChatBody[] = [];

const listeners: Set<() => void> = new Set();
let store: {isLoading: boolean, chats: ChatBody[]} = {isLoading: true, chats: []};

const subscribe = (l: () => void) => {
	listeners.add(l);
	return () => {
		listeners.delete(l);
	}
}

const getSnapshot = () => {
	return store;
}

const notify = () => {
	for (const l of listeners) {
		l();
	}
}

export function appendChat(chat: ChatBody) {
	store.chats = [...store.chats, chat];
	store = {...store};
	notify();
}

export function removeChat(chat: ChatBody) {
	store.chats = [...store.chats.filter(v => v.id !== chat.id)];
	store = {...store};
	notify();
}

export function updateChat(chat: ChatBody) {
	store.chats = [...store.chats.filter(v => v.id !== chat.id)];
	store = {...store};
	notify();
}

export function useChatsStorage() {
	const {data: chatsData, isLoading: chatsLoading} = useQueryChats();
	useEffect(() => {
		if (!chatsData) { store.chats = garbageField; return; }
		store.chats = chatsData.chats;
		store.isLoading = chatsLoading;
		store = {...store};
		notify();
	}, [chatsData, chatsLoading])
	return useSyncExternalStore(subscribe, getSnapshot);
}