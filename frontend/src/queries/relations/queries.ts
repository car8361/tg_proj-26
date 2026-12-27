import {useQuery} from "@tanstack/react-query";
import {statusWithMessage} from "../utils.ts";
import type {RelationsData} from "./types.ts";

export const useQueryRelations = () => useQuery<RelationsData>({
	queryKey: ["relations"],
	queryFn: async () => {
		const res = await fetch("/api/relations/", {
			method: "GET",
			credentials: "include",
		});
		if (!res.ok) {
			throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
		}
		return res.json();
	},
})
