import {useSyncExternalStore} from "react";
import type {FriendBody} from "../queries/relations/types.ts";
import type {UserData} from "../queries/auth/types.ts";

let users: UserData[] = [];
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
	return users;
}

export const appendUsersUnique = (users: UserData[]) => {
	for (const user of users) {
		const i = users.findIndex(v => v.id === user.id);
		if (i === -1) {
			users = [user, ...users];
		} else {
			users[i] = user;
		}
	}
	notify();
}

export const appendUserUnique = (user: UserData) => {
	const i = users.findIndex(v => v.id === user.id);
	if (i === -1) {
		users = [user, ...users];
	} else {
		users[i] = user;
	}
	notify();
}

export const updateUser = (user: UserData) => {
	const i = users.findIndex(v => v.id === user.id);
	if (i === -1) return;
	users[i] = user;
	users = [...users];
	notify();
}

export const deleteUser = (user: UserData) => {
	const i = users.findIndex(v => v.id === user.id);
	if (i === -1) return;
	users.splice(i, 1);
	notify();
}

export function useUsersStorage() { //probably won't be used
	return useSyncExternalStore(subscribe, getSnapshot);
}