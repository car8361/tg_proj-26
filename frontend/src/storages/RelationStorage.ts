import {useEffect, useMemo, useSyncExternalStore} from "react";
import type {RelationBody} from "../queries/relations/types.ts";
import {useQueryRelations} from "../queries/relations/queries.ts";
import type {Relation} from "../queries/utils.ts";
import {appendUsersUnique, appendUserUnique, findAndMergeUser, useUsersStorage} from "./UserStorage.ts";
import {type UserData, UserDataZod} from "../queries/auth/types.ts";
import z from "zod";
import type {RelationRes} from "../../../http-server/src/shared/types.ts";

export interface RelationStorageInterface {
	user_id: string,
	relation: "FRIEND" | "BLOCKED" | "INVITE_INGOING" | "INVITE_OUTGOING"
}

const garbageField: (RelationStorageInterface & UserData)[] = [];

let relations: RelationStorageInterface[] = [];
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
	return relations ?? garbageField;
}

export const appendRelation = (related: RelationRes) => {
	relations = [({user_id: related.user_id, relation: related.relation}), ...relations];
	appendUserUnique(UserDataZod.parse(related));
	notify();
}

export const updateRelation = (related: RelationRes) => {
	const i = relations.findIndex(v => v.user_id === related.user_id);
	if (i === -1) return;
	relations[i] = {user_id: related.user_id, relation: related.relation};
	relations = [...relations];
	notify();
}

export const deleteRelation = (related: RelationRes) => {
	const i = relations.findIndex(v => v.user_id === related.user_id);
	if (i === -1) return;
	relations.splice(i, 1);
	notify();
}

export function useRelationStorage() {
	const {data: friendsData, isLoading: friendsLoading} = useQueryRelations();
	useEffect(() => {
		if (!friendsData) {relations = garbageField; return; }
		const toAppend = friendsData.relations.map(v => ({user_id: v.user_id, relation: v.relation}));
		relations = [...toAppend, ...relations];
		appendUsersUnique(z.array(UserDataZod).parse(friendsData.relations)); //needs server side changes probably
		notify();
	}, [friendsData, friendsLoading]);
	const relationStore = useSyncExternalStore(subscribe, getSnapshot);
	const userStore = useUsersStorage();
	return useMemo(() => {
		return relationStore !== garbageField ? findAndMergeUser(relationStore) : garbageField;
	}, [relationStore, userStore]);
}