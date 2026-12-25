import {useEffect, useSyncExternalStore} from "react";
import type {FriendBody} from "../queries/relations/types.ts";
import {useQueryFriends} from "../queries/relations/queries.ts";
import type {Relation} from "../queries/utils.ts";
import {appendUsersUnique, appendUserUnique} from "./UserStorage.ts";
import {UserDataZod} from "../queries/auth/types.ts";

export interface RelationStorageInterface {
	user_id: string,
	relation: Relation
}

const garbageField: RelationStorageInterface[] = [];

let friends: RelationStorageInterface[] = [];
const listeners: Set<() => void> = new Set();

const subscribe = (l: () => void) => {
	listeners.add(l);
	return () => {
		listeners.delete(l);
	}
}

const notify = () => {
	for (const l of listeners) {
		l();
	}
}


const getSnapshot = () => {
	return friends;
}

const appendRelation = (friend: FriendBody) => {
	friends = [({user_id: friend.other_id, relation: friend.relation}), ...friends];
	appendUserUnique(UserDataZod.parse(friend));
	notify();
}

const updateRelation = (friend: FriendBody) => {
	const i = friends.findIndex(v => v.user_id === friend.other_id);
	if (i === -1) return;
	friends[i] = {user_id: friend.other_id, relation: friend.relation};
	friends = [...friends];
	notify();
}

const deleteRelation = (friend: FriendBody) => {
	const i = friends.findIndex(v => v.user_id === friend.other_id);
	if (i === -1) return;
	friends.splice(i, 1);
	notify();
}

export function useRelationStorage() {
	const {data: friendsData, isLoading: friendsLoading} = useQueryFriends();
	useEffect(() => {
		if (!friendsData) {friends = garbageField; return;}
		const toAppend = friendsData.friends.map(v => ({user_id: v.other_id, relation: v.relation}));
		friends = [...toAppend, ...friends];
		appendUsersUnique(friendsData.friends.map(v => ({id: v.other_id, display_name: v.display_name, username: v.username, picture: v.picture})));
		notify();
	}, [friendsData, friendsLoading]);
	return useSyncExternalStore(subscribe, getSnapshot);
}