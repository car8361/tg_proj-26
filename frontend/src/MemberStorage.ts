import {useEffect, useSyncExternalStore} from "react";
import type {ChatMember} from "./queries/chats/types.ts";
import {useQueryChatMembers} from "./queries/chats/queries.ts";

const garbageField: ChatMember[] = [];

const listeners = new Set<() => void>();

const members: Record<string, ChatMember[]> = {};

const notify = () => {
	for (const l of listeners) {
		l();
	}
}

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	}
}

const getSnapshot = (chatId: string) => {
	return members[chatId];
}

export const appendMember = (member: ChatMember) => {
	members[member.chat_id] = [...members[member.chat_id], member];
	notify();
}

export const appendMembers = (m: ChatMember[]) => {
	if (!m[0]) return;
	members[m[0].chat_id] = [...members[m[0].chat_id], ...m];
	notify();
}

export const removeMember = (member: ChatMember) => {
	console.log("MEMBER: ", member, "members chat_id: ", members[member.chat_id]);
	const i = members[member.chat_id].findIndex(v => v.id === member.id);
	if (i === -1) return;
	members[member.chat_id].splice(i, 1);
	members[member.chat_id] = [...members[member.chat_id]];
	notify();
}

export const updateMember = (member: ChatMember) => {
	const i = members[member.chat_id].findIndex(v => v.id === member.id);
	if (i === -1) return;
	members[member.chat_id][i] = member;
	members[member.chat_id] = [...members[member.chat_id]];
	notify()
}

export const useMemberStorage = (chatId: string | null) => {
	if (!chatId) return;
	const {data: membersData, isLoading: membersLoading} = useQueryChatMembers({chatId: chatId, enabled: !members[chatId]});
	useEffect(() => {
		if (!membersData?.members) {members[chatId] = garbageField; return;}
		members[chatId] = [...membersData?.members];
		notify();
	}, [membersData, membersLoading]);
	return useSyncExternalStore(subscribe, () => getSnapshot(chatId));
}