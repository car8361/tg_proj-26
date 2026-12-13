import {useMutation} from "@tanstack/react-query";
import {AlertEnum, getTanstackAlerts} from "../../utils/Alert.ts";


export const useMutationImageCloudflare = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async ({presigned, file} : {presigned: string, file: Blob}) => {
			const res = await fetch(presigned, {
				method: 'PUT',
				headers: {"Content-Type": "image/png"},
				body: file
			});
			if (!res.ok) {
				console.log(res);
				return Alert("Something went wrong", AlertEnum.ERROR, "Please try again in a moment.")
			}
			Alert("Success", AlertEnum.INFO, "Your new profile picture will appear soon");
		}
	})
};