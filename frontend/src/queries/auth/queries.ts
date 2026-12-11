import {useQuery} from "@tanstack/react-query";
import {type AuthData} from "./types.ts";
import {KnownErrorAlerts, statusWithMessage} from "../utils.ts";


export const useQueryAuth = () => {
	return useQuery<AuthData | undefined>({
		queryKey: ["auth"],
		queryFn: async () => {
			console.log("Fetching auth");
			const res = await fetch("/api/auth/me");
			console.log(`AUTH RES STATUS: ${res.status}`)
			return res.json();
		},
	})
}


