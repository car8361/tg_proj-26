import {useNavigate, useSearchParams} from "react-router";
import {useEffect, useRef} from "react";
import {CircleUserRound, type LucideIcon, MessagesCircle, UsersRound} from "lucide-react";
import SettingsRoute from "./Settings.tsx";
import Friends from "./Friends.tsx";
import Chats from "./ChatsProvider.tsx";

export const routesData = [
	{name: "settings", icon: CircleUserRound},
	{name: "friends", icon: UsersRound},
	{name: "chats", icon: MessagesCircle}
]

function NavigationPanel({ className, activePage, setActivePage }:{ activePage?: string, setActivePage?: React.Dispatch<React.SetStateAction<string>>, className?: string }) {
	const navigate = useNavigate();
	const stickyActive = useRef(false);
	const lastScroll = useRef(0);
	const [searchParams, setSearchParams] = useSearchParams();
	const navigationParam = searchParams.get("navigation");

	useEffect(() => {
		const onScroll = () => {
			const sy = window.scrollY;
			const diff = lastScroll.current - sy;
			if (Math.abs(diff) < 5) {
				lastScroll.current = sy;
				return;
			}
			if (sy < lastScroll.current) {
				lastScroll.current = sy;
				stickyActive.current = true;
			} else {
				lastScroll.current = sy;
				stickyActive.current = false;
			}
		}
		document.addEventListener("scroll", onScroll, {passive: true})
		return () => document.removeEventListener("scroll", onScroll)
	}, [])

	return (
		<nav className={`
					flex 
					bg-digital-600
					h-[6dvh]
					min-h-[50px]
					items-center
					justify-center
					gap-6
					sticky bottom-0
					z-50
					transition-all duration-200
					transform-transform ${stickyActive ? "translate-y-0" : "translate-y-full"}
					${className}
				`}>
			{routesData.map((v, i) => (
				<button onClick={() => { {setActivePage && setActivePage(routesData[i].name)}; navigate(`/${routesData[i].name}`)}}
				>
					<NavComp Icon={v.icon} name={routesData[i].name} activeName={activePage} />
				</button>))}
		</nav>
	)
}

function NavComp(
	{Icon, name, activeName}
	:
	{Icon: LucideIcon, name: string, activeName?: string}
) {
	const cn = `lg:size-10 cursor-pointer transition-all hover:-translate-y-1 duration-150 shrink-0`;
	return (
		<Icon className={`${cn} ${activeName === name ? "text-white/80 -translate-y-1" : "text-white"}`} />
	)
}

export default NavigationPanel;