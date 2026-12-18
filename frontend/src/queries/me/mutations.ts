import {AlertEnum, getTanstackAlerts} from "../../utils/Alert.ts";
import {useMutation} from "@tanstack/react-query";
import {KnownErrorAlerts} from "../utils.ts";

export const useMutationUserPicture = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async ({length} : {length: number}) => {
			const nestRes = await fetch("/api/me/picture", {
				method: "PATCH",
				credentials: "include",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({length})
			});
			console.log("NEST REQ: ", nestRes);
			if (!nestRes.ok) {
				const v = KnownErrorAlerts[nestRes.status];
				if (v) {
					return Alert(v.header, v.type, v.description);
				}
				return Alert("Upload error", AlertEnum.ERROR, "Unknown error occured");
			}

			const data = await nestRes.json();
			console.log("NEST DATA ", data);
			if (!data?.url) {
				return Alert("Upload error", AlertEnum.ERROR, "Unknown error occured");
			}
			return data.url;
		},
	})
}