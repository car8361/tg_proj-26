import {useQuery} from "@tanstack/react-query";
import {type AuthData} from "./types.ts";
import {statusWithMessage} from "../utils.ts";


export const useQueryAuth = () => useQuery<AuthData>({
		queryKey: ["auth"],
		queryFn: async () => {
			console.log("Fetching auth");
			const res = await fetch("/api/auth/me");
			console.log(`AUTH RES STATUS: ${res.status}`)
			if (!res.ok) {
				throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
			}
			return res.json();
		},
	})


