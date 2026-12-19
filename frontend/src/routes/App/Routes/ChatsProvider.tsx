import {
	useQueryChat,
	useQueryChatMembers,
	useQueryChatMessages, useQueryChats,
	useQueryChatUserPrivilages
} from "../../../queries/chats/queries.ts";

import {
	Check,
	File,
	Plus,
	UsersRound,
	X,
	ChevronDown,
	ChevronLeft,
	SendHorizonal,
	FaceSlightlySmilingPlus,
	Search,
	FaceSlightlySmiling,
	Leaf,
	Soup,
	Activity,
	TrainHighSpeed,
	LampDesk,
	Asterisk,
	Flag,
	Motorbike,
	Pencil,
	Trash,
	UserRoundMinus, UserStar, UserRoundX, UserRoundPlus, Crown, UserShield, User
} from "lucide-react";
import {act, useEffect, useMemo, useRef, useState} from "react";
import {useNavigate, useParams, useSearchParams} from "react-router";
import React from "react";
import EmojisJSON from "../../../emojis.json";
import Confirm from "../../../components/Confirm.tsx";
import {
	autoUpdate,
	flip,
	offset,
	shift,
	useClick,
	useDismiss,
	useFloating,
	useInteractions,
	useTransitionStatus,
	useTransitionStyles,
	FloatingOverlay,
} from "@floating-ui/react";
import {useQueryAuth} from "../../../queries/auth/queries.ts";
import {useQueryFriends} from "../../../queries/relations/queries.ts";
import {
	useMutationAddMembers, useMutationChat,
	useMutationChatPicture, useMutationDeleteChat, useMutationDeleteMember,
	useMutationDeleteMessage, useMutationPatchChat,
	useMutationPatchMessage, useMutationPatchRoleMember, useMutationSendMessage
} from "../../../queries/chats/mutations.ts";
import type {ChatMember, ChatMembersData} from "../../../queries/chats/types.ts";
import {useMessageStorage} from "../../../MessageStorage.ts";
import type { ChatBody } from "../../../queries/chats/types.ts";
import ProfileChanger from "../../../components/ProfileChanger.tsx";
import {useMutationImageCloudflare} from "../../../queries/cloudflare/mutations.ts";
import type {MeData} from "../../../queries/me/types.ts";
import {useQueryMe} from "../../../queries/me/queries.ts";
import {PrivilageEnum, PrivilageOrder} from "../../../queries/utils.ts";

export function Members({selectedChat, chatId, className} : {selectedChat: ChatBody, chatId: string | null, className?: string}) {
	const {data: meData} = useQueryMe();
	const [searchValue, setSearchValue] = useState("");
	const navigate = useNavigate();
	const {data: membersData, isLoading: membersLoading} = useQueryChatMembers(chatId);
	const [membersMap, setMembersMap] = useState(membersData?.members);

	const [addMembers, setAddMembers] = useState(false);

	useEffect(() => {
		setMembersMap(membersData?.members);
	}, [membersLoading]);

	useEffect(() => {
		window.scrollTo(0, 0);
	}, [])

	return (
		<>
		<div className={`flex flex-col flex-1 ${className} max-h-dvh overflow-y-scroll`}>
			<div className="flex flex-row max-w-dvw justify-between md:justify-center h-12 border-y border-y-white sticky top-0 bg-gray-100">
				<button className="cursor-pointer bg-white group transition-all duration-150 px-2 rounded-r-full lg:hidden" onClick={() => {navigate(`/chats?chatId=${chatId}`);}}>
					<X className="size-10 group-hover:-translate-x-1" />
				</button>
				<div className="flex flex-1 min-w-0 justify-center">
					<input value={searchValue}
						   onChange={(e) => setSearchValue(e.currentTarget.value)}
						   onKeyDown={(e) => {
							   if (e.key === "Enter") {
								   setMembersMap(v => v?.filter(m => m.display_name.includes(searchValue) || m.username.includes(searchValue) ))
							   }
						   }}
						   className="outline-none px-2 truncate my-auto min-w-0 w-full"
						   placeholder={"search members"}
					/>
					<button className="cursor-pointer group transition-all duration-150 px-2 md:bg-transparent rounded-l-full min-w-0"
							onClick={() => {
								setMembersMap(v => v?.filter(v => v.display_name.includes(searchValue) || v.username.includes(searchValue) ))
							}}
					>
						<Search className="size-10 group-hover:rotate-10 transition-all duration-150" />
					</button>
				</div>
				<button className="cursor-pointer bg-white group transition-all duration-150 md:bg-transparent rounded-l-full"
				        onClick={() => {
							setAddMembers(v => !v);
						}}
				>
					<Plus className="size-10 group-hover:rotate-10 transition-all duration-150" />
				</button>
			</div>
			<div className="flex flex-col my-2 gap-2 w-[90%] mx-auto">
				{membersMap?.map((m, i) => (
					<ChatMember member={m} chatId={selectedChat?.id} mePrivilage={membersData?.members.find(v => v.id === meData?.id)?.privilage} />
					))}
			</div>
		</div>
			{addMembers && (
				<AddMemberDiv chatId={chatId} chatMembers={membersData} setOpen={setAddMembers} />
			)}
		</>
	)
}

function ChatMember({member, chatId, mePrivilage} : {member: ChatMember, chatId: string, mePrivilage?: string}) {

	const [active, setActive] = useState(false);
	const {refs, floatingStyles, context} = useFloating({
		open: active,
		onOpenChange: setActive,
		placement: "bottom-start",
		middleware: [offset(8), flip(), shift({padding: 8})],
		whileElementsMounted: autoUpdate
	});

	const click = useClick(context);
	const dismiss = useDismiss(context);
	const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss]);

	const { isMounted, styles } = useTransitionStyles(context, {
		duration: {open: 200, close: 150},
		initial: {opacity: 0, transform: 'scale(0.95)'},
	})
	const [privIndex, setPrivIndex] = useState<number>(-1);
	const [mePrivIndex, setMePrivIndex] = useState<number>(-1);

	useMemo(() => {
		setPrivIndex(PrivilageOrder.findIndex(v => v === member.privilage));
		setMePrivIndex(PrivilageOrder.findIndex(v => v === mePrivilage));
		},
		[member]);

	const t = useMutationDeleteMember();
	const ch = useMutationPatchRoleMember();

	const options = [
		{name: "Promote", Icon: UserRoundPlus, click: (role: string) => {
				const nr = PrivilageOrder[privIndex-1];
				if (!nr) {setActive(false); return;}
				ch.mutate({chatId, newRole: nr})
				setActive(false);
			}},
		{name: "Demote", Icon: UserRoundMinus, click: (role: string) => {
				const i = PrivilageOrder.findIndex(v => v === role);
				const nr = PrivilageOrder[privIndex+1];
				if (!nr) return;
				ch.mutate({chatId, newRole: nr})
				setActive(false);
			}},
		{name: "Throw out", Icon: UserRoundX, click: () => {
				t.mutate(chatId);
				setActive(false);
			}},
	]

	const PrivilageIcons: Record<string, React.ElementType> = {
		"OWNER": UserStar,
		"ADMIN": UserShield,
		"USER": User
	};

	console.log("MEMBER PRIV: ", member.privilage)

	return (
		<>
			<div className="bg-white rounded-xl md:hover:bg-gray-200">
				<div className="flex flex-row p-2 relative">
					<img src={member.picture} className="rounded-full aspect-square h-15 bg-gray-100" />
					<div className="mb-auto ml-2 overflow-hidden">
						<h2 className="truncate">{member.display_name}</h2>
						<p className="truncate text-gray-500">@{member.username}</p>
					</div>
					<button
						ref={refs.setReference}
						{...getReferenceProps()}
						className="ml-auto w-fit h-fit cursor-pointer">
						···
					</button>
					{Object.entries(PrivilageIcons).map(([name, Sign]) => name === member.privilage && (
						<Sign className="absolute bottom-1 right-1"></Sign>
					))}
				</div>
			</div>
			{isMounted && (
				<div
					ref={refs.setFloating}
					style={floatingStyles}
					{...getFloatingProps()}
				>
					<div
						style={styles}
						className="w-50 bg-white border border-gray-700 rounded-lg h-fit w-fit p-1">
						{options.map(({name, Icon, click}, i) =>
							{
								let disabled = false;
								if ((name === "Promote" || name === "Demote") && mePrivIndex !== 1) {
									disabled = true;
								}
								if (name === "Throw out" && mePrivIndex >= privIndex) {
									disabled = true;
								}
								return (
									<button disabled={disabled} className={`w-full h-10 flex justify-end gap-2 p-2 ${!disabled ? "hover:bg-gray-200 cursor-pointer" : "text-gray-500 cursor-default"}`}
										onClick={() => {click(member.privilage)}}
									>
										<p className="truncate my-auto font-bold">{name}</p>
										<Icon className="size-auto"></Icon>
									</button>)
							}
						)}
					</div>
				</div>
			)}
		</>
	)
}

export function Chat({selectedChat, chatId, className} : {selectedChat: ChatBody, chatId: string, className?: string}) {
	console.log("render");
	const navigate = useNavigate();
	const messages = useMessageStorage(chatId);

	const [fastScrollVisible, setFastScrollVisible] = useState(false);

	const sendMessage = useMutationSendMessage();
	const [inputValue, setInputValue] = useState("");

	const [emojisActive, setEmojisActive] = useState<boolean>(false);
	const {refs, floatingStyles, context} = useFloating({
		open: emojisActive,
		onOpenChange: setEmojisActive,
		placement: "top-start",
		whileElementsMounted: autoUpdate,
		middleware: [
			offset(8),
			flip(),
			shift({padding: 8})
		]
	});

	const click = useClick(context);
	const dismiss = useDismiss(context);


	const {getReferenceProps, getFloatingProps} = useInteractions([click, dismiss]);

	const {isMounted, status} = useTransitionStatus(context, {
			duration: {open: 50, close: 50},
		});

	const inputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		inputRef.current?.focus();
		const observer = new IntersectionObserver((entries) => {
			setFastScrollVisible(!entries[0].isIntersecting);
		})

		if (inputRef.current) observer.observe(inputRef.current);

		return () => observer.disconnect();
	}, [scrollY])

	const initScroll = useRef(false);

	const [attachments, setAttachments] = useState<{name: string, file: Blob}[]>([]);

	useEffect(() => {
		//if (!initScroll.current) { }
		console.log("SCROLLOejiavmwthweljainm is")
		inputRef.current?.scrollIntoView({ behavior: "instant" }); setFastScrollVisible(false); initScroll.current = false;
	}, [messages, attachments]);

	useEffect(() => {
		const onKeyDownDown = (e: KeyboardEvent) => {
			if ((e.target as HTMLElement).closest('input')) return;
			inputRef.current?.focus();
		}
		document.addEventListener("keydown", onKeyDownDown);
		return () => document.removeEventListener("keydown", onKeyDownDown);
	}, [])

	const emojiSectionsSymbols = [
		{"smileys": <FaceSlightlySmiling />},
		{"people": <Leaf />},
		{"nature": <Soup />},
		{"food": <Activity />},
		{"travel": <TrainHighSpeed />},
		{"activities": <Motorbike />},
		{"objects": <LampDesk />},
		{"symbols": <Asterisk />},
		{"flags": <Flag />}
	]

	const emojiDivRef = useRef<HTMLDivElement>(null);

	const {data: userData} = useQueryAuth();
	const {data: meData} = useQueryMe();

	const deleteMessage = useMutationDeleteMessage();
	const [confirmDeleteMessage, setConfirmDeleteMessage] = useState<boolean>(false);
	const [editingMessageId, setEditingMessageId] = useState<string>("");
	const [editingValue, setEditingValue] = useState<string>("");
	const updateMessage = useMutationPatchMessage();

	return (
		<div className={`flex flex-1 flex-col font-bold relative ${className} max-h-dvh overflow-y-scroll`}>
			<ChatHeader selectedChat={selectedChat} />
			<div className="flex flex-col flex-1 relative">
				<div className="flex flex-col">
					{messages && messages.length > 0 ?
						messages.map((c, i) => (
							<ChatMessage message={c} user={meData} /> //possible crash point
						))
						: (
							<h2 className="mx-auto my-auto text-4xl text-balance text-center">No chat messages!</h2>
						)}
				</div>
				{fastScrollVisible && (
					<button className={`
					z-50 left-1/2 -translate-x-1/2 bottom-5
					w-fit bg-blue-500 sticky mb-5 animate-jiggle-y rounded-full cursor-pointer`}
							onClick={() => {inputRef.current?.scrollIntoView({behavior: "smooth", block: "end"});}}
					>
						<ChevronDown className="size-10 lg:size-15 text-white" />
					</button>
				)}
			</div>
			<div className="flex flex-col h-fit bg-white border border-gray-700 m-5 rounded-xl shadow-xl p-1">
				{attachments.length > 0 && (<div className="flex flex-wrap gap-2">
					{attachments.map((attachment, i) => (
						<div className="flex flex-col w-50 h-50 bg-gray-100 rounded-lg relative p-2">
							<button className="ml-auto mb-auto absolute top-1 right-1 cursor-pointer"
									onClick={() => {
										setAttachments(v => v.filter(x => x.name !== attachment.name));
									}}
							>
								<X/>
							</button>
							<File className="size-auto" />
							<p className="text-nowrap truncate mt-auto">{attachment.name}</p>
						</div>
					))}
				</div>)}
				<div className="flex flex-row flex-1">
					<UploadMenu setAttachments={setAttachments} />
					<input className="flex flex-1 min-w-0 outline-none"
						   ref={inputRef}
						   value={inputValue}
						   onChange={(e) => setInputValue(e.currentTarget.value)}
						   onKeyDown={(e) => {
						if (e.key === "Enter") {
							if (e.currentTarget.value.length > 0)
							{
								sendMessage.mutate({
									message: e.currentTarget.value,
									chatId: chatId
								});
								setInputValue("");
							}
						}
					}} />
					<button className="my-auto cursor-pointer group transition-all duration-75 hover:bg-gray-200 rounded-lg p-1" onClick={() => {if (inputValue.length > 0)  {sendMessage.mutate({message: inputValue, chatId: chatId}); setInputValue("");}}}>
						<SendHorizonal className="lg:size-10 size-8" />
					</button>
					<button ref={refs.setReference} {...getReferenceProps()} className="my-auto cursor-pointer group duration-75 hover:bg-gray-200 rounded-lg p-1" onClick={() => setEmojisActive(v => !v)}>
						<FaceSlightlySmilingPlus className="lg:size-10 size-8 group-hover:animate-wiggly" />
					</button>
				</div>
				{isMounted && (
					<div ref={refs.setFloating} {...getFloatingProps()} style={floatingStyles} className="w-[75%] h-[50%] z-51">
						<div data-status={status} className={`flex w-full h-full flex-col bg-white rounded-2xl
							origin-bottom transition duration-0
							data-[status=open]:duration-200 data-[status=close]:duration-200
    						data-[status=initial]:opacity-0 data-[status=initial]:scale-95
    						data-[status=close]:opacity-0 data-[status=close]:scale-95"
						`}
							 onBlur={(e) => {if (!e.currentTarget.contains(e.relatedTarget)) setEmojisActive(false);}}
						>
							<div className={`grid grid-cols-3 gap-1
								*:rounded-xl *:p-2 *:text-[clamp(0.8em,2xl,1em)]
								*:bg-gray-100 m-2
								`}>
								<button className={`text-[clamp(0.8em,4vw,1em)] truncate cursor-pointer`}>Emojis</button>
								<button className={`text-[clamp(0.8em,4vw,1em)] truncate cursor-pointer`}>Gifs</button>
								<button className={`text-[clamp(0.8em,4vw,1em)] truncate cursor-pointer`}>Stickers</button>
							</div>
							<div className="flex flex-row w-full h-full mx-auto my-auto p-2 min-h-0">
								<div className="flex flex-col p-1 overflow-y-scroll">
									{emojiSectionsSymbols.map((v, i) => (
										<button
											onClick={() => {
												if (!emojiDivRef.current) return;
												const target = emojiDivRef.current.querySelector<HTMLElement>(`[data-section=${Object.entries(v).map(([name, _]) => name)}]`);
												if (!target) return;
												target.scrollIntoView({behavior: "smooth", block: "start"});
											}}
											className="p-1 shrink-0 cursor-pointer hover:outline-1 rounded-lg hover:outline-gray-500 hover:bg-gray-200">{Object.entries(v).map(([name, Node]) => (
											Node
										))}</button>
									))}
								</div>
								<div ref={emojiDivRef} className="flex flex-1 min-w-0  flex-row flex-wrap justify-between bg-gray-100 rounded-lg overflow-y-scroll">
									{Object.entries(EmojisJSON).map(([section, list]) => {
										return (
											<div key={section} className="flex flex-col">
												<div className="bg-gray-200 sticky top-0">
													<div className="flex flex-row font-bold text-center text-3xl mx-auto w-fit">
														<div className={`self-center`}>
															{emojiSectionsSymbols.map((v, i) => Object.entries(v).map(([name, Node]) => {if (name === section) return Node;}))}
														</div>
														<h2 data-section={section} className="lowercase first-letter:uppercase">{section}</h2>
													</div>
												</div>
												<div className="flex flex-row flex-wrap justify-between m-1">
													{Object.entries(list).map(([value, emoji]) => (
														<button className="text-4xl hover:outline-1 hover:outline-gray-300 rounded-lg hover:bg-gray-200"
														onClick={() => setInputValue(v => v + emoji)}
														>
															{emoji}
														</button>
													))}
												</div>
											</div>
										)
									})}
								</div>
							</div>
						</div>
					</div>
				)}
			</div>
		</div>
	)
}

function ChatHeader({selectedChat} : {selectedChat: ChatBody}) {
	const navigate = useNavigate();
	const [open, setOpen] = useState(false);
	const {refs, context} = useFloating({
		open: open,
		onOpenChange: setOpen,
	});
	const click = useClick(context);
	const dismiss = useDismiss(context);
	const {getReferenceProps, getFloatingProps} = useInteractions([click, dismiss]);
	const {isMounted, status} = useTransitionStatus(context, {
		duration: 50,
	});

	const [chatName, setChatName] = useState<string>(selectedChat.name);

	const [editImage, setEditImage] = useState(false);

	const pchat = useMutationPatchChat();
	const presigned = useMutationChatPicture();
	const cloudflare = useMutationImageCloudflare();

	const imageHook = async (image: Blob | null) => {
		if (!image) return;
		const url = await presigned.mutateAsync({length: image.size, chatId: selectedChat.id});
		cloudflare.mutate({presigned: url, file: image});
	}

	const saveSettings = () => {
		if (chatName !== selectedChat.name) {
			pchat.mutate({id: Number(selectedChat.id), name: chatName});
		}
		setOpen(false);
	}

	return !editImage ? (
		<div className="flex flex-row border-y border-y-white  sticky top-0 bg-gray-100 z-50 p-1 justify-between">
			<button className="cursor-pointer bg-white group transition-all duration-150 px-2 rounded-r-full lg:hidden" onClick={() => {navigate("/chats");}}>
				<ChevronLeft className="size-10 group-hover:-translate-x-1" />
			</button>
			<div className="flex flex-row gap-2 my-auto hover:bg-white cursor-pointer p-1 rounded-lg"
			     {...getReferenceProps()}
				ref={refs.setReference}
			>
				<img src={selectedChat.picture} className="lg:h-10" draggable={false}/>
				<h1 className={"mx-auto min-w-0 truncate text-3xl lg:p-1 my-auto"}>{selectedChat.name}</h1>
			</div>
			{isMounted && (
				<FloatingOverlay className="bg-black/70">
					<div {...getFloatingProps()} ref={refs.setFloating}>
						<div className={`
						border border-gray-400 bg-white rounded-lg duration-75 p-1 *:mx-auto p-5
						absolute left-1/2 top-1/2 -translate-1/2
						w-[100vw] max-w-[400px]
						${status === "unmounted" && "opacity-0 scale-90"}
						${status === "initial" && " opacity-50 scale-90"}
						${status === "open" && "opacity-100 scale-100"}
						${status === "close" && " opacity-50 scale-90"}
						`}>
							<h2 className="lg:text-2xl">Edit group</h2>
							<img src={selectedChat.picture} className={`h-30 border rounded-full aspect-square m-5 hover:opacity-50 transition-all duration-200 hover:cursor-pointer`}
								 onClick={() => setEditImage(true)}
							/>
							<label>Chat name</label>
							<input className="bg-gray-200 rounded-lg p-1 w-full" value={chatName} onChange={(e) => setChatName(e.currentTarget.value)}></input>
							<div className={`w-full *:p-1 mt-5 flex flex-row gap-1 *:flex-1 *:rounded-lg *:cursor-pointer *:transition-all *:duration-200 *:hover:opacity-70`}>
								<button className="bg-green-500 font-bold text-white" onClick={() => saveSettings()}>Submit</button>
								<button className="bg-red-500 font-bold text-white " onClick={() => setOpen(false)}>Discard</button>
							</div>
						</div>
					</div>
				</FloatingOverlay>
			)}
			<button className="cursor-pointer bg-white transition-all duration-150 rounded-l-full px-2 lg:hidden" onClick={() => {navigate("/chats?chatId=6&showMembers=true")}}>
				<UsersRound className="size-10 my-auto mx-auto" />
			</button>
		</div>
	) : (
		<ProfileChanger setHook={imageHook} setOpen={setEditImage} />
		)
}

function UploadMenu({setAttachments} : {setAttachments: React.Dispatch<React.SetStateAction<{name: string, file: Blob}[]>>}) {
	const [open, setOpen] = useState<boolean>(false);
	const {refs, floatingStyles, context} = useFloating({
		placement: "top-start",
		onOpenChange: setOpen,
		open: open,
		middleware: [
			flip(),
			offset(16)
		],
		transform: true
	});
	const click = useClick(context);
	const dismiss = useDismiss(context);
	const {getReferenceProps, getFloatingProps} = useInteractions([click, dismiss]);
	const {isMounted} = useTransitionStyles(context, {
		duration: 50,
		initial: ({side}) => ({
			opacity: 0,
			transform: side === 'top' || side === 'bottom'
				? 'scaleY(0.5)'
				: 'scaleX(0.5)'
		})

	});
	const {status} = useTransitionStatus(context, {
		duration: 50,
	})

	const uploadFile = () => {
		console.log("uploadImage");
		const input = document.createElement("input");
		input.type = "file";
		input.size = 1;
		input.onchange = (e) => {
			if (!input.files) return;
			const f = input.files[0];
			setAttachments(v => [...v, {name: f.name, file: f}]);
			input.remove();
		}
		input.oncancel = () => {
			input.remove();
		}
		input.click();
	}

	const buttonOptions: {name: string, Icon: React.ElementType, clicked: () => void}[] = [
		{name: "Upload image", Icon: File, clicked: uploadFile}
	]

	return (
		<>
			<button {...getReferenceProps()} ref={refs.setReference} className="my-auto cursor-pointer hover:bg-gray-200 rounded-lg p-1" >
				<Plus className="lg:size-10 size-8"/>
			</button>
			{isMounted && (
				<div {...getFloatingProps()} data-status={status} style={floatingStyles} ref={refs.setFloating}>
					<div className={`
					bg-white border w-fit h-fit rounded-lg p-1
					${status === "initial" && "opacity-0 scale-0"}
					${status === "open" && "opacity-100 scale-100 duration-200"}
					${status === "close" && "opacity-0 scale-0 duration-200"}
					`}>
						{buttonOptions.map(({name, Icon, clicked}) => (
							<button className="bg-white w-full flex flex-row group *:transition-all *:duration-200 hover:bg-gray-200 cursor-pointer pr-5"
								onClick={() => {setOpen(false); clicked();}}
							>
								<Icon className="p-1 fill-gray-500 lg:size-10 text-white group-hover:fill-black "></Icon>
								<p className="lg:text-2xl text-left my-auto text-gray-500 group-hover:text-black">{name}</p>
							</button>
						))}
					</div>
				</div>
			)}
		</>
	)
}


type Message = {
	id: string
	chat_id: string
	user_id: string
	username: string
	msg: string
	created_at: string
	picture: string
	display_name: string
}

function ChatMessage({message, user} : {message: Message, user: MeData | undefined}) {
	const [isEditing, setEditing] = useState(false);
	const [editingContent, setEditingContent] = useState(message.msg);

	const updateMessage = useMutationPatchMessage();
	const [confirmDeleteMessage, setConfirmDeleteMessage] = useState(false);
	const deleteMessage = useMutationDeleteMessage();

	const [actionsActive, setActionsActive] = useState(false);
	const { refs, floatingStyles, context } = useFloating({
		placement: "bottom-end",
		open: actionsActive,
		onOpenChange: setActionsActive,
		middleware: [
			offset(8),
			flip(),
			shift({padding: 8})
		],
		whileElementsMounted: autoUpdate
	});
	const click = useClick(context);
	const dismiss = useDismiss(context);
	const {getReferenceProps, getFloatingProps} = useInteractions([click, dismiss]);
	const { styles, isMounted } = useTransitionStyles(context, {
		duration: {open: 150, close: 50},
		initial: {opacity: '0', scale: 'scale(0.95)'},
		common: ({side}) => ({
			transformOrigin: {top: 'bottom', bottom: 'top', left: 'right', right: 'left'}[side]
		})
	});

	const UpdateMessage = () => updateMessage.mutate({messageId: message.id, chatId: message.chat_id, message: editingContent});

	const [hovering, setHovering] = useState(false);

	return user ? (
		<>
		<div className="flex flex-row w-full hover:bg-gray-100 group" onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)}>
			<div className="flex flex-row gap-2 w-[90%] mx-auto max-w-full overflow-hidden my-4">
				<img src={message.picture} className="rounded-full aspect-square h-10" />
				<div className="flex flex-col gap-2 lg:text-2xl">
					<div className="flex flex-row flex-wrap">
						<p className="mb-auto truncate">{message.display_name}</p>
						<p className="mb-auto truncate font-normal lg:text-xl ml-1">{normalDate(message.created_at)}</p>
					</div>
					<p className="break-all">{message.msg}</p>
					{isEditing && (
						<div className="flex flex-col" onBlur={(e) => {
							if (!e.currentTarget.contains(e.relatedTarget)) setEditing(false);
						}}>
							<input className={`flex z-50 outline-none border hover:bg-white transition-all rounded-lg`} autoFocus value={editingContent} onChange={(e) => setEditingContent(e.currentTarget.value)}
							       onKeyDown={(e) => {if (e.key === "Enter") { setEditing(false); UpdateMessage() }}}
							/>
							<p className="text-gray-500">click elsewhere to stop</p>
							<div className="flex flex-row">
								<button className="bg-black text-xl rounded-lg px-1 text-white cursor-pointer transition-all hover:bg-green-300"
								        onClick={() => { setEditing(false); UpdateMessage() }}
								>Confirm</button>
							</div>
						</div>
					)}
				</div>
				{message.user_id === user.id && hovering && (
					<button ref={refs.setReference} {...getReferenceProps()} className="ml-auto mb-auto cursor-pointer">
						···
					</button>
				)}
			</div>
		</div>
		{isMounted && (
			<div ref={refs.setFloating} style={floatingStyles} {...getFloatingProps()}>
				<div style={styles} className="flex flex-col flex-1 bg-white border border-gray-400 rounded-xl *:rounded-xl *:p-1 *:cursor-pointer">
					<button className={`w-full hover:bg-gray-100 transition-all duration-75`}
					        onClick={() => {setActionsActive(false); setConfirmDeleteMessage(true)}}
					>
						<div className="mr-auto flex flex-row p-2 gap-2">
							<Trash className="" />
							<p>Delete message</p>
						</div>
					</button>
					<button className={`w-full hover:bg-gray-100 transition-all duration-75`}
					        onClick={() => {setActionsActive(false); setEditing(true)}}
					>
						<div className="mr-auto flex flex-row p-2 gap-2">
							<Pencil className="" />
							<p>Edit message</p>
						</div>
					</button>
				</div>
			</div>
		)}
	{confirmDeleteMessage && (
		<Confirm
			data={{
				title: "Are you sure you want to delete this message? This action cannot be undone",
				onAccept: () => {deleteMessage.mutate({chatId: message.chat_id, messageId: message.id})},
				onReject: () => {},
				setActive: setConfirmDeleteMessage,
			}}
		/>)}
	</>
	) : (<>Loading</>)
}

export function LoadingChat({loading, length, children} : {loading: boolean, length: number, children?: React.ReactNode}) {
	return loading ? (
		Array.from({length: length}).map((_, i) => (
			<div className="bg-gradient-to-r from-gray-200 via-digital-100 to-gray-200 h-[10vh] rounded-2xl [background-size:200%_100%] animate-shimmer">
			</div>
			))
	) : (
		children
	)
}

function normalDate(date: string) {
	return date.split('.')[0].replace(/-/g, ".").replace(/T/, " ");
}

function AddMemberDiv({chatId, chatMembers, setOpen} : {chatId: string | null, chatMembers: ChatMembersData | undefined, setOpen: React.Dispatch<React.SetStateAction<boolean>>}) {
	const [addToChatIds, setAddToChatIds] = useState<string[]>([]);
	const addToChat = useMutationAddMembers();
	const {data: userFriends} = useQueryFriends();

	return chatId ? (
		<div className="absolute left-0 bottom-0 bg-black/70 w-[100vw] h-[100vh] z-100">
			<div className="shadow-lg fixed left-[50%] top-[50%] translate-[-50%] flex flex-col border border-black rounded-xl bg-white w-[80%] max-w-[600px] aspect-2/3 overflow-hidden" onBlur={() => setOpen(false)}>
				<X width="40" height="40" className="absolute top-2 right-2 cursor-pointer transition-all duration-150 hover:rotate-10" onClick={() => {setOpen(false)}}/>
				<p className="text-2xl border-b w-[80%] text-center mx-auto p-2 lg:text-4xl lg:p-6	">Add members</p>
				<div className="w-[80%] flex-1 overflow-y-scroll mx-auto text-left pt-5 overflow-x-hidden lg:*:text-3xl">
					{userFriends && userFriends.friends.map(f => {
						if (chatMembers && chatMembers.members.find(m => m.username === f.other_username)) {
							return (<div className="flex flex-row w-full">{f.other_username}<Check className="ml-auto text-black lg:size-10 hover:rotate-10 transition-all duration-150" /></div>)
						}
						if (addToChatIds.find(i => i === f.other_id)) {
							return (
								<div className="flex flex-row w-full">
									{f.other_username}
									<X className="ml-auto cursor-pointer text-black hover:text-gray-500 lg:size-10 hover:rotate-10 transition-all duration-150"
									   onClick={() => {
										   setAddToChatIds(old => old.splice(old.indexOf(f.other_id), 1))
									   }}
									/>
								</div>
							)
						}
						return <div className="flex flex-row w-full h-auto items">
							{f.other_username}
							<Plus className="ml-auto cursor-pointer text-black hover:text-gray-500 lg:size-10 hover:rotate-10 transition-all duration-150"
								  onClick={() => {
									  setAddToChatIds(old => [...old, f.other_id])
								  }}
							/>
						</div>
					})}
				</div>
				<button className={`mt-auto ${addToChatIds.length > 0 ? "bg-black cursor-pointer text-white" : "bg-gray-300"} w-[98%] rounded-lg text-2xl mx-auto mb-1 transition-colors`}
					onClick={() => {
						if (addToChatIds.length === 0) {
							return;
						}
						addToChat.mutate({chatId, targetIds: addToChatIds});
					}}
				>
					<p className="m-auto lg:text-4xl">Confirm</p>
				</button>
			</div>
		</div>
	) : (
		<>
		</>
	)
}