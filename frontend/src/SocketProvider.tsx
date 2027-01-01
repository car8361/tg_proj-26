import {io, Socket} from "socket.io-client";
import {useQueryAuth} from "./queries/auth/queries.ts";
import {type ReactNode, useEffect} from "react";
import {queryClient} from "./queryClient.ts";
import type {ChatBody, ChatMember, ChatMessage, ChatMessageIdentifierRes} from "./queries/chats/types.ts";
import {appendMessage, changeMessage, deleteMessage, MessageStorageInterfaceZod} from "./storages/MessageStorage.ts";
import {appendMember, appendMembers, removeMember, updateMember, updateMembers} from "./storages/MemberStorage.ts";
import {appendChat, removeChat, updateChat} from "./storages/ChatsStorage.ts";
import {updateUser} from "./storages/UserStorage.ts";
import type {UserData} from "./queries/auth/types.ts";

import {
	type ChatMemberRes, ChatMessageIdentifierResZod, type ChatMessageRes, type RelationRes,
	type RelationUserRes,
} from "../../http-server/src/shared/types.js";
import {appendRelation, deleteRelation, updateRelation} from "./storages/RelationStorage.ts";
import {removeLocalFile, updateLocalFile} from "./storages/LocalFileStorage.ts";

const socket = import.meta.env.VITE_DEV === "true" ?
	io("localhost:3000",{
	autoConnect: false,
	withCredentials: true,
}) : io({
	autoConnect: false,
	withCredentials: true,
});

const wsEndpoints = [
	{"url": "chats:messages:sent", "func": (data: ChatMessageRes) => {appendMessage(MessageStorageInterfaceZod.parse(data))}}, //WORKING - Though the payload is bigger than neccesary
	{"url": "chats:messages:delete", "func": (data: ChatMessageIdentifierRes) => {deleteMessage(ChatMessageIdentifierResZod.parse(data))} }, ///WORKING
	{"url": "chats:messages:update", "func": (data: ChatMessageRes) => {changeMessage(MessageStorageInterfaceZod.parse(data))} }, ///WORKING
	{"url": "chats:add", "func": (data: ChatBody) => {appendChat(data)} }, //WORKING
	{"url": "chats:update", "func": (data: ChatBody) => {updateChat(data)} }, //WORKING
	{"url": "chats:delete", "func": (data: ChatBody) => {removeChat(data)} }, //WORKING
	{"url": "chats:members:add", "func": (data: ChatMemberRes[] ) => { appendMembers(data) } }, //WORKING
	{"url": "chats:members:update", "func": (data: ChatMemberRes[] ) => { updateMembers(data) } }, //WORKING
	{"url": "chats:members:delete", "func": (data: ChatMemberRes) => { removeMember(data) } }, //WORKING
	{"url": "users:update", "func": (data: UserData) => {updateUser(data)} }, //WORKING
	{"url": "relations:add", "func": (data: RelationUserRes) => { appendRelation(data) } }, //WORKING
	{"url": "relations:delete", "func": (data: { user_id: string }) => { deleteRelation(data) } }, //WORKING
	{"url": "relations:update", "func": (data: RelationRes) => { updateRelation(data) } }, //WORKING
	{"url": "chats:messages:files:upload", "func": (id: string) => {updateLocalFile(id) } },
	{"url": "chats:messages:files:drop", "func": (id: string) => {removeLocalFile(id) } },
]

function SocketProvider({children}: {children: ReactNode}) {
	const {data: authData, isLoading: authLoading} = useQueryAuth();
	console.log("SocketProvider render", { authLoading, authData });

	useEffect(() => {
		console.log("SocketProvider useEffect")
		const verified = authData?.verified;
		if (!verified) { console.log("NOT VERIFIED SOCKET, RETURNING"); return; }
		const onConnect = () => {
			console.log("EMITING JOIN")
			socket.emit("room:join", (data: {ok: boolean}) => {
			if (!data.ok) {
				console.log("SOCKET DATA NOT OK");
				return;
			}
			console.log("\n--\n--\n--\nWS ROOM JOINED\n--\n--\n--\n")
		})}
		const onDisconnect = (b: any) => {
			console.log("DISCONNECTED, BODY: ", b);
		}
		const onConenctError = (e: Error) => {
			console.log("\n\n\nWS ERROR:\n\n\n", e);
			console.log(e);
		}
		socket.on("connect", onConnect);
		socket.on("disconnect", onDisconnect);
		socket.on("connect_error", onConenctError);
		wsEndpoints.map((o) => {
			socket.on(o["url"], o["func"]);
		})
		socket.onAny((event, ...args) => {
			console.log("EVENT, ARGS: ", event, " ", args)
		})
		socket.connected ? onConnect() : socket.connect();
		return () => {
			socket.off("connect", onConnect);
			socket.off("disconnect", onDisconnect);
			socket.off("connect_error", onConenctError);
			wsEndpoints.map((e) => {
				socket.off(e["url"], e["func"]);
			})
		}
	}, [authData, authLoading]);

	return (	
		<>
			{children}
		</>
	)
}

export default SocketProvider;

