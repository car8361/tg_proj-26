import {io, Socket} from "socket.io-client";
import {useQueryAuth} from "./queries/auth/queries.ts";
import {type ReactNode, useEffect} from "react";
import {queryClient} from "./queryClient.ts";
import type {ChatBody, ChatMember, ChatMessage} from "./queries/chats/types.ts";
import {appendMessage, changeMessage, deleteMessage} from "./storages/MessageStorage.ts";
import {appendMember, appendMembers, removeMember, updateMember, updateMembers} from "./storages/MemberStorage.ts";
import {appendChat, removeChat, updateChat} from "./storages/ChatsStorage.ts";
import {updateUser} from "./storages/UserStorage.ts";
import type {UserData} from "./queries/auth/types.ts";

import {type ChatMemberWsRes} from "../../http-server/src/shared/types.js";

const socket = import.meta.env.VITE_DEV === "true" ?
	io("localhost:3000",{
	autoConnect: false,
	withCredentials: true,
}) : io({
	autoConnect: false,
	withCredentials: true,
});

const wsEndpoints = [
	{"url": "chats:messages:sent", "func": (data: ChatMessage) => {appendMessage(data)}}, //WORKING
	{"url": "chats:messages:delete", "func": (data: ChatMessage) => {deleteMessage(data)} }, ///WORKING
	{"url": "chats:messages:update", "func": (data: ChatMessage) => {changeMessage(data)} }, ///WORKING
	{"url": "chats:add", "func": (data: ChatBody) => {appendChat(data)} }, //WORKING
	{"url": "chats:update", "func": (data: ChatBody) => {updateChat(data)} }, //WORKING
	{"url": "chats:delete", "func": (data: ChatBody) => {removeChat(data)} }, //WORKING
	{"url": "chats:members:add", "func": (data: ChatMemberWsRes[] ) => { appendMembers(data) } },//SS CHANGES REQUIRED //WORKING
	{"url": "chats:members:update", "func": (data: ChatMemberWsRes[] ) => { updateMembers(data) } }, //WORKING
	{"url": "chats:members:delete", "func": (data: ChatMemberWsRes) => { removeMember(data) } }, //WORKING
	{"url": "users:update", "func": (data: UserData) => {updateUser(data)} },
	{"url": "relations:invites:ingoing", "func": (data: { username: string, userId: string }) => {queryClient.invalidateQueries({queryKey: ["invites_pending"]})} },
	{"url": "relations:invites:delete", "func": () => {queryClient.invalidateQueries({queryKey: ["invites_pending"]}); queryClient.invalidateQueries({queryKey: ["invites_outgoing"]})} },
	{"url": "relations:invites:accepted", "func": () => {queryClient.invalidateQueries({queryKey: ["invites_pending"]}); queryClient.invalidateQueries({queryKey: ["invites_outgoing"]}); queryClient.invalidateQueries({queryKey: ["friends"]})} },
	{"url": "relations:friends:delete", "func": () => {} },
	{"url": "relations:blocks:block", "func": () => {} },
	{"url": "relations:blocks:unblock", "func": () => {} },
	{"url": "relations:blocks:unblock", "func": () => {} },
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

