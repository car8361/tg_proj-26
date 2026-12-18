import {io, Socket} from "socket.io-client";
import {useQueryAuth} from "./queries/auth/queries.ts";
import {type ReactNode, useEffect} from "react";
import {queryClient} from "./queryClient.ts";
import type {ChatMessage} from "./queries/chats/types.ts";
import {appendMessage} from "./MessageStorage.ts";

const socket = io({
	autoConnect: false,
	withCredentials: true,
});

const wsEndpoints = [
	{"url": "chats:messages:sent", "func": (data: {message: ChatMessage}) => {appendMessage(data.message)}}, //CHANGE REQUIRED
	{"url": "chats:messages:delete", "func": (data: { messageId: string }) => {} },
	{"url": "chats:messages:update", "func": (data: {userId: string, username: string, newMessage: string}) => {} },
	{"url": "chats:update", "func": (data: { chatId: string, name: string }) => {} },
	{"url": "chats:delete", "func": (data: { chatId: string}) => {} },
	{"url": "chats:members:add", "func": (data: { chatId: string }) => { queryClient.invalidateQueries({queryKey: ["chat_members", data.chatId]})} },
	{"url": "chats:members:update", "func": (data: { chatId: string }) => {} },
	{"url": "chats:members:delete", "func": (data: { chatId: string }) => {} },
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
			//temporarily for dev purposes removed
			/*
			console.log("\n\n\nWS ERROR:\n\n\n", e);
			console.log(e);
			 */
		}
		socket.once("connect", onConnect);
		socket.on("disconnect", onDisconnect);
		socket.on("connect_error", onConenctError);
		wsEndpoints.map((o) => {
			socket.on(o["url"], o["func"]);
		})
		socket.connected ? onConnect() : socket.connect();
		return () => {
			socket.off("connect", onConnect);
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

