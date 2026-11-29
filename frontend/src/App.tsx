import Header from "./components/Header.tsx";
import VerifyOverlay from "./components/VerifyOverlay.tsx";
import {Route, Routes} from "react-router";
import RedirectHome from "./routes/RedirectHome.tsx";
import Login from "./routes/Login.tsx";
import Register from "./routes/Register.tsx";
import Home from "./routes/Home.tsx";
import Dashboard from "./routes/Dashboard.tsx";
import NotFound from "./routes/NotFound.tsx";
import Footer from "./components/Footer.tsx";
import Chats from "./components/ChatsProvider.tsx";
import Friends from "./components/Friends.tsx";
import {useQueryAuth} from "./queries/auth/queries.ts";
import AppPanel from "./components/AppPanel.tsx";
import Settings from "./components/Settings.tsx";

function App() {
	const { data } = useQueryAuth();
	console.log("Types data: ", data);
	const url = window.location.pathname;
	const showVerifyOverlay = data && data?.userId && data.verified === "false";
	return (
		<div>
			<div className="flex flex-col min-h-dvh w-full">
				{ showVerifyOverlay && <VerifyOverlay /> }
				{!url.includes("app") && !url.includes("chats") && !url.includes("settings") && (
					<Header />
				)}
				<main className="flex flex-1 flex-col min-h-0 min-w-0 w-full">
					<Routes>
						<Route path="" element={<RedirectHome/>}/>
						<Route path="login" element={<Login/>}/>
						<Route path="register" element={<Register/>}/>
						<Route path="home" element={<Home/>}/>
						<Route path="friends" element={<Friends />}/>
						<Route path="chats" element={<Chats />}/>
						<Route path="settings" element={<Settings/>}/>
						<Route path="*" element={<NotFound />}/>
					</Routes>
				</main>
			</div>
				<Footer />
		</div>
	);
}

export default App;