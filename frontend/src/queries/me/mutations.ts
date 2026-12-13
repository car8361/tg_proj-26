import {AlertEnum, getTanstackAlerts} from "../../utils/Alert.ts";
import {useMutation} from "@tanstack/react-query";
import {KnownErrorAlerts} from "../utils.ts";

export const useMutationPicture = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async () => {
			const nestRes = await fetch("/api/me/picture", {
				method: "POST",
				credentials: "include",
			});

			if (!nestRes.ok) {
				const v = KnownErrorAlerts[nestRes.status];
				if (v) {
					return Alert(v.header, v.type, v.description);
				}
				return Alert("Upload error", AlertEnum.ERROR, "Unknown error occured");
			}

			const data = await nestRes.json();
			if (!data?.url) {
				return Alert("Upload error", AlertEnum.ERROR, "Unknown error occured");
			}
			return data.url;
		},
	})
}