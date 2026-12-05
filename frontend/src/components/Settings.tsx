import {useQueryMe} from "../queries/me/queries.ts";
import NavigationPanel from "./AppNavigationPanel.tsx";
import {ChevronLeft, Search, User} from "lucide-react";
import React from "react";
import {useNavigate} from "react-router";

export function Settings() {
	const navigate = useNavigate();
	const {data: meData} = useQueryMe();

	return (
		<div className="flex flex-1 flex-row min-h-dvh w-full">
			<div className="hidden lg:flex w-50 flex-col bg-gray-100">
				<div className="flex w-full flex-row items-start p-1">
					<div className="flex flex-row w-full flex-1 bg-gray-50 border border-gray-200 rounded-xl">
						<input placeholder="search" className={`
							outline-none px-2 text-2xl min-w-0
						`}></input>
						<button className="flex flex-1 cursor-pointer p-1">
							<Search className="min-w-0 shrink-0 lg:size-8" />
						</button>
					</div>
				</div>
				<div className="p-1">
					<button className={`
					flex flex-row bg-white  w-full border-gray-200
					rounded-xl text-2xl cursor-pointer transition-all duration-150 hover:bg-gray-50
					p-1
					`}>
						<User className="shrink-0 lg:size-8" />
						<h2 className="px-2 py-auto">Account</h2>
					</button>
				</div>
			</div>
			<div className="flex md:hidden h-10 bg-gray-100">
				<button className="cursor-pointer bg-white group transition-all duration-150 px-2 rounded-r-full lg:hidden" onClick={() => {navigate("/chats");}}>
					<ChevronLeft className="size-10 group-hover:-translate-x-1" />
				</button>
			</div>
			<div className="flex flex-row w-[90%] mx-auto mt-5 gap-5 h-25">
				<img src={meData?.picture} className="aspect-square rounded-full h-full" />
				<div className="flex flex-col overflow-hidden my-auto">
					<h1 className="font-bold text-3xl truncate">{meData?.display_name}</h1>
					<h2 className="text-2xl truncate">@{meData?.username}</h2>
				</div>
			</div>
		</div>
	)
}

export default Settings;