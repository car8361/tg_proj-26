import Header from "./components/AppComponents/Header.tsx";
import VerifyOverlay from "./components/VerifyOverlay.tsx";
import {Route, Routes} from "react-router";
import RedirectHome from "./routes/RedirectHome.tsx";
import Login from "./routes/Login.tsx";
import Register from "./routes/Register.tsx";
import Home from "./routes/Home.tsx";
import NotFound from "./routes/NotFound.tsx";
import Footer from "./components/AppComponents/Footer.tsx";
import {useQueryAuth} from "./queries/auth/queries.ts";
import ChatMenuWrapper from "./routes/App/ChatMenuWrapper.tsx";
import {ChatsInjector, FriendsInjector, SettingsInjector} from "./routes/App/RouteInjectors.tsx";
import SocketProvider from "./SocketProvider.tsx";
import Alert from "./Alert.tsx";

function App() {
	const { data } = useQueryAuth();
	console.log("Types data: ", data);
	const url = window.location.pathname;
	const showVerifyOverlay = data && data?.userId && data.verified === false;
	return (
		<div>
			<SocketProvider>
				<Alert>
					<div className="flex flex-col min-h-dvh w-full">
						{ showVerifyOverlay && <VerifyOverlay /> }
						{!url.includes("friends") && !url.includes("chats") && !url.includes("settings") && (
							<Header />
						)}
						<main className="flex flex-1 flex-col min-h-0 min-w-0 w-full">
							<Routes>
								<Route path="" element={<RedirectHome/>}/>
								<Route path="login" element={<Login/>}/>
								<Route path="register" element={<Register/>}/>
								<Route path="home" element={<Home/>}/>
								<Route path="friends" element={<ChatMenuWrapper><FriendsInjector/></ChatMenuWrapper>}/>
								<Route path="chats" element={<ChatMenuWrapper><ChatsInjector/></ChatMenuWrapper>}/>
								<Route path="settings" element={<ChatMenuWrapper><SettingsInjector/></ChatMenuWrapper>}/>
								<Route path="*" element={<NotFound />}/>
							</Routes>
						</main>
					</div>
					<Footer />
				</Alert>
			</SocketProvider>
		</div>
	);
}

export default App;