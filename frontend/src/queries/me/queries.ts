import {useMutation, useQuery} from "@tanstack/react-query"
import {KnownErrorAlerts, statusWithMessage} from "../utils.ts";
import type {MeData} from "./types.ts";
import {AlertEnum, getTanstackAlerts} from "../../utils/Alert.ts";

export const useQueryMe = () => useQuery<MeData>({
		queryKey: ["me"],
		queryFn: async (): Promise<MeData> => {
			console.log("FETCHING /ME");
			const res = await fetch("/api/me", {
				method: "GET",
				credentials: "include",
			});
			return res.json();
		}
	})

export const useMutationDisplayName = () => useMutation({
	mutationFn: async ({display_name, description} : {display_name: string, description: string}) => {
		const res = await fetch("/api/me/", {
			method: "PATCH",
			credentials: "include",
			headers: {"Content-Type": "application/json"},
			body: JSON.stringify({display_name, description}),
		})
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
	},
})