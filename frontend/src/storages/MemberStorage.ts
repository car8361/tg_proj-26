import {useEffect, useMemo, useSyncExternalStore} from "react";
import type {ChatMember} from "../queries/chats/types.ts";
import {useQueryChatMembers} from "../queries/chats/queries.ts";
import {appendUsersUnique, appendUserUnique, findAndMergeUser, useUsersStorage} from "./UserStorage.ts";
import z from "zod";
import {Relation} from "../queries/utils.ts";
import {UserDataZod} from "../queries/auth/types.ts";

const MemberStorageInterfaceZod = z.object({
	id: z.string(),
	user_id: z.string(),
	chat_id: z.string(),
	privilage: z.string()
});

type MemberStorageInterface = z.infer<typeof MemberStorageInterfaceZod>;

const garbageField: ChatMember[] = [];

const listeners = new Set<() => void>();

const members: Record<string, MemberStorageInterface[]> = {};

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
	return members[chatId] ?? garbageField;
}

export const appendMember = (member: ChatMember) => {
	const p = MemberStorageInterfaceZod.safeParse(member);
	if (!p.success) return;
	members[member.chat_id] = [...members[member.chat_id], p.data];
	appendUserUnique(UserDataZod.parse(member));
	notify();
}

export const appendMembers = (m: ChatMember[]) => {
	const cid = m[0].chat_id;
	if (!members[cid]) return;
	const p = z.array(MemberStorageInterfaceZod).safeParse(m);
	if (!p.success) return;
	members[cid] = [...members[cid], ...p.data];
	appendUsersUnique(z.array(UserDataZod).parse(m));
	notify();
}

export const removeMember = (member: ChatMember) => {
	const i = members[member.chat_id].findIndex(v => v.id === member.id);
	if (i === -1) return;
	members[member.chat_id].splice(i, 1);
	members[member.chat_id] = [...members[member.chat_id]];
	notify();
}

export const updateMembers = (membs: ChatMember[]) => {
	const cid = membs[0].chat_id;
	if (!members[cid]) return;
	const p = z.array(MemberStorageInterfaceZod).safeParse(membs);
	if (!p.success) return;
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
		const p = z.array(MemberStorageInterfaceZod).safeParse(membersData.members);
		if (!p.success) return;
		members[chatId] = [...p.data];
		appendUsersUnique(z.array(UserDataZod).parse(membersData.members));
		notify();
	}, [membersData, membersLoading]);
	const membersStore = useSyncExternalStore(subscribe, () => getSnapshot(chatId));
	const usersStore = useUsersStorage();
	console.log(
		"server", membersData?.members,
		"store", membersStore,
		"users", usersStore,
	);

	return useMemo(() => {
		return membersStore ? findAndMergeUser(membersStore) : garbageField;
	}, [membersStore, usersStore])
}