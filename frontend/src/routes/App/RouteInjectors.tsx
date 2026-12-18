import {Chat, LoadingChat, Members } from "./Routes/ChatsProvider.tsx";
import {useQueryChats} from "../../queries/chats/queries.ts";
import {useNavigate, useSearchParams} from "react-router";
import {useMemo} from "react";
import Friends from "./Routes/Friends.tsx";
import {Settings} from "./Routes/Settings.tsx";
import {ChatType} from "../../queries/utils.ts";

export function ChatsInjector() {
	const [params, setParams] = useSearchParams();

	const {data: chatsData, isLoading: chatsLoading} = useQueryChats();

	const chatId = params.get("chatId");
	const showMembers = params.get("showMembers");

	const selectedChat = useMemo(() => {
		return chatsData?.chats.find(c => String(c.id) === String(chatId)) ?? null;
	}, [chatsData, chatId])

	type list = "menu" | "chat" | "members";

	const show = (v: list) => {
		if (v === "members" && showMembers && selectedChat) {
			return "flex";
		}
		if (v === "chat" && selectedChat && !showMembers) {
			return "flex";
		}
		if (v === "menu" && !selectedChat) {
			return "flex";
		}
		return "hidden"
	}
	return selectedChat ? (
		<>
			<section className={`${show("chat")} md:flex! flex-1 min-w-0 flex-col lg:border-x`}>
				<LoadingChat loading={chatsLoading} length={8}>
					<Chat selectedChat={selectedChat} chatId={chatId!} />
				</LoadingChat>
			</section>
			<aside className={`${show("members")} md:flex! w-full lg:flex lg:w-100`}>
				<Members selectedChat={selectedChat} chatId={chatId}/>
			</aside>
		</>
	) : (
		<>
			<h2 className={`${show("chat")} md:flex! self-center mx-auto font-bold text-5xl`}>No chat selected</h2>
		</>
	)
}

export function FriendsInjector() {
	return (
		<>
			<section className="w-full">
				<Friends />
			</section>
		</>
	)
}

export function SettingsInjector() {
	return (
		<>
			<section className="w-full">
				<Settings />
			</section>
		</>
	)
}