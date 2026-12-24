import {useSyncExternalStore} from "react";
import type {FriendBody} from "../queries/relations/types.ts";

let friends: FriendBody[] = [];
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

const appendFriend = (friend: FriendBody) => {
	friends = [friend, ...friends];
	notify();
}

const updateFriend = (friend: FriendBody) => {
	const i = friends.findIndex(v => v.other_id === friend.other_id);
	if (i === -1) return;
	friends[i] = friend;
	friends = [...friends];
	notify();
}

const deleteFriend = (friend: FriendBody) => {
	const i = friends.findIndex(v => v.other_id === friend.other_id);
	if (i === -1) return;
	friends.splice(i, 1);
	notify();
}

export function useFriendsStorage() {
	return useSyncExternalStore(subscribe, getSnapshot);
}