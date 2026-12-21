import {useEffect, useSyncExternalStore} from "react";
import type {ChatMember} from "../queries/chats/types.ts";
import {useQueryChatMembers} from "../queries/chats/queries.ts";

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
	console.log("HAS: ", members);
	console.log("RECEIVERED: ", m[0]);
	const cid = m[0].chat_id;
	if (!members[cid]) return;
	members[cid] = [...members[cid], ...m];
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

export const updateMembers = (membs: ChatMember[]) => {
	const cid = membs[0].chat_id;
	if (!members[cid]) return;
	for (const m of membs) {
		const i = members[cid].findIndex(x => x.id === m.id);
		members[cid][i] = m;
	}
	members[cid] = [...members[cid]];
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