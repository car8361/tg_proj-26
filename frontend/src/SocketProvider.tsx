import {io, Socket} from "socket.io-client";
import {useQueryAuth} from "./queries/auth/queries.ts";
import {type ReactNode, useEffect} from "react";
import {queryClient} from "./queryClient.ts";
import type {ChatMember, ChatMessage} from "./queries/chats/types.ts";
import {appendMessage, changeMessage, deleteMessage} from "./MessageStorage.ts";
import {appendMember, appendMembers, removeMember, updateMember, updateMembers} from "./MemberStorage.ts";

const socket = import.meta.env.VITE_DEV === "true" ?
	io("localhost:3000",{
	autoConnect: false,
	withCredentials: true,
}) : io({
	autoConnect: false,
	withCredentials: true,
});

const wsEndpoints = [
	{"url": "chats:messages:sent", "func": (data: ChatMessage) => {appendMessage(data)}}, //needs optimalization (maybe caching users and user id search on FE)
	{"url": "chats:messages:delete", "func": (data: ChatMessage) => {deleteMessage(data)} },
	{"url": "chats:messages:update", "func": (data: ChatMessage) => {changeMessage(data)} },
	{"url": "chats:update", "func": (data: { chatId: string, name: string }) => {} },
	{"url": "chats:delete", "func": (data: { chatId: string}) => {} },
	{"url": "chats:members:add", "func": (data: ChatMember[] ) => { console.log(`RECV: ${data[0].privilage}`); appendMembers(data) } },
	{"url": "chats:members:update", "func": (data: ChatMember[] ) => { updateMembers(data) } },
	{"url": "chats:members:delete", "func": (data: ChatMember) => { removeMember(data) } },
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

