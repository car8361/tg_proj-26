import {useLocation, useNavigate, useSearchParams} from "react-router";
import {useQueryChats} from "../../queries/chats/queries.ts";
import React, {type ReactNode, useEffect, useMemo, useRef, useState} from "react";
import {Plus, X} from "lucide-react";
import {ChatType} from "../../queries/utils.ts";
import Confirm from "../../components/Confirm.tsx";
import NavigationPanel from "../../components/AppNavigationPanel.tsx";
import {useQueryAuth} from "../../queries/auth/queries.ts";
import {useMutationChat, useMutationDeleteChat} from "../../queries/chats/mutations.ts";
import type {ChatsData} from "../../queries/chats/types.ts";

function ChatsMenuInjector({children} : {children: ReactNode}) {
	const navigate = useNavigate();
	const { pathname } = useLocation();
	const [params, setParams] = useSearchParams();

	const {data: chatsData, isLoading: chatsLoading} = useQueryChats();

	const chatId = params.get("chatId");
	const showMembers = params.get("showMembers");

	type list = "menu" | "chat" | "members";

	const {data: userData, isLoading: userDataLoading} = useQueryAuth();

	useEffect(() => {
		if (userDataLoading) {return;}
		if (!userData || !userData.verified) {
			navigate("/login")
		}
	}, [userDataLoading])

	return (
		<div className="flex min-h-dvh">
			<aside className={`${(pathname === "/chats" && !chatId) ? "flex" : "hidden"} md:flex! md:w-100 w-full`}>
				<ChatsMenu chatsData={chatsData} chatsLoading={chatsLoading} />
			</aside>
			{children}
		</div>
	)
}

export default ChatsMenuInjector;

function ChatsMenu({chatsData, chatsLoading} : {chatsData: ChatsData | undefined, chatsLoading: boolean}) {
	const navigate = useNavigate();

	const createChat = useMutationChat();
	const deleteChat = useMutationDeleteChat();

	const [confirmActive, setConfirmActive] = useState<boolean>(false);
	const deleteChatId = useRef<string>("");
	const confirmData = {
		title: "Are you sure you want to delete this chat? This action cannot be undone.",
		onAccept: () => deleteChat.mutate(deleteChatId.current),
		onReject: () => {},
		setActive: setConfirmActive
	};

	window.scrollTo(0, 0);

	console.log("CHATS WRAPPER RECVD: ", chatsData);

	return (
		<div className="flex flex-1 md:w-[20vw] flex-col">
			<div className={`
					w-[90%]
					mx-auto
				`}>
				<div className="flex flex-row my-4 bg-digital-50 rounded-lg justify-between">
					<h2 className={`
							font-bold text-center text-digital-600 text-4xl
						`}>Chats</h2>
					<button className="group">
						<Plus className="size-10 text-digital-600 group-hover:rotate-10 transition-all duration-150 cursor-pointer" onClick={() => createChat.mutate({chatType: ChatType.GROUP})} />
					</button>
				</div>
			</div>
			<div className="flex flex-1 flex-col gap-1 overflow-y-scroll w-[90%] mx-auto">
				<LoadingChat loading={chatsLoading} length={8}>
					{chatsData?.chats.map((c, i) => (
						<div className={`bg-gray-200 rounded-lg px-2 h-20 flex group cursor-pointer hover:bg-gray-100 transition-all duration-75`}
						     onClick={() => { navigate("/chats?chatId=" + c.id)}}
						>
							<div className="flex flex-row gap-2 max-w-[80%]">
								<img src={c.picture} className={`h-[90%] rounded-full aspect-square my-auto`} />
								<p className={`self-center pl-2 text-2xl truncate text-white font-bold`}>{c.name}</p>
							</div>
							<button className="my-auto ml-auto mr-2 cursor-pointer group" onClick={() => { deleteChatId.current = c.id; setConfirmActive(true);}}>
								{//*<X className={`size-10 shrink-0 text-transparent text-white group-hover:rotate-10 transition-all duration-150 cursor-pointer`} />
								}
							</button>
							{confirmActive && (
								<Confirm data={confirmData} />
							)}
						</div>
					))}
				</LoadingChat>
			</div>
			<NavigationPanel  />
		</div>
	)
}

function LoadingChat({loading, length, children} : {loading: boolean, length: number, children?: React.ReactNode}) {
	return loading ? (
		Array.from({length: length}).map((_, i) => (
			<div className="bg-gradient-to-r from-gray-200 via-digital-100 to-gray-200 h-[10vh] rounded-2xl [background-size:200%_100%] animate-shimmer">
			</div>
		))
	) : (
		children
	)
}