import {useMutation} from "@tanstack/react-query";
import {AlertEnum, getTanstackAlerts} from "../../utils/Alert.ts";


export const useMutationImageCloudflare = () => {
	return useMutation({
		mutationFn: async ({presigned, file} : {presigned: string, file: Blob}) => {
			const res = await fetch(presigned, {
				method: 'PUT',
				headers: {"Content-Type": "image/png"},
				body: file
			});
			if (!res.ok) {
				console.log(res);
			}
		}
	})
};