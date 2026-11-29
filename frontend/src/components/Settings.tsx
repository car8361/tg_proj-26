import {useQueryMe} from "../queries/me/queries.ts";
import NavigationPanel from "./AppNavigationPanel.tsx";
import {ChevronLeft} from "lucide-react";
import React from "react";
import {useNavigate} from "react-router";

export function Settings() {
	const navigate = useNavigate();
	const {data: meData} = useQueryMe();

	return (
		<div className="flex flex-1 flex-col min-h-dvh w-full">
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