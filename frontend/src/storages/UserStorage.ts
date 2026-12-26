import {useSyncExternalStore} from "react";
import type {RelationBody} from "../queries/relations/types.ts";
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

export function findAndMergeUser<T extends {user_id: string}>(data?: T[]) {
	if (!data) return;
	const tfield = [...users];
	const nfield = [];
	for (const d of data) {
		let i = 0;
		for (const u of tfield) {
			if (d.user_id === u.user_id) {
				tfield.splice(i, 1);
				nfield.push({...u, ...d});
				break;
			}
			i++
		}
		i = 0;
	}
	return nfield;
}

const getSnapshot = () => {
	return users;
}

export const appendUsersUnique = (u: UserData[]) => {
	for (const user of u) {
		const i = users.findIndex(v => v.user_id === user.user_id);
		if (i === -1) {
			users = [user, ...users];
		} else {
			users[i] = user;
		}
	}
	users = [...users];
	notify();
}

export const appendUserUnique = (user: UserData) => {
	const i = users.findIndex(v => v.user_id === user.user_id);
	if (i === -1) {
		users = [user, ...users];
	} else {
		users[i] = user;
	}
	users = [...users];
	notify();
}

export const updateUser = (user: UserData) => {
	const i = users.findIndex(v => v.user_id === user.user_id);
	if (i === -1) return;
	users[i] = user;
	users = [...users];
	notify();
}

export const deleteUser = (user: UserData) => {
	const i = users.findIndex(v => v.user_id === user.user_id);
	if (i === -1) return;
	users.splice(i, 1);
	users = [...users];
	notify();
}

export function useUsersStorage() { //probably won't be used
	return useSyncExternalStore(subscribe, getSnapshot);
}