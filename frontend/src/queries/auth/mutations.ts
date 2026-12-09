import {AlertEnum, getTanstackAlerts} from "../../utils/Alert.ts";
import {useMutation} from "@tanstack/react-query";
import {KnownErrorAlerts, statusWithMessage} from "../utils.ts";
import {queryClient} from "../../queryClient.ts";
import {useNavigate} from "react-router";
import type {LoginBody, RegisterBody} from "./types.ts";

export const useMutationLogout = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async () => {
			const res = await fetch("/api/auth/logout", {
				method: "POST",
				credentials: "include",
				headers: {"Content-Type": "application/json"},
			});
			if (!res.ok) {
				throw new Error(statusWithMessage[res.status] ?? "Failed to fetch data");
			}
			return res;
		},
		onSuccess: (res) => {
			Alert("Loggout successful", AlertEnum.INFO, "You logged out of your account successfuly.")
			queryClient.invalidateQueries({queryKey: ["auth"]})
		}
	})
}
export const useMutationResendCode = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async () => {
			const res = await fetch("/api/auth/resend", {
				method: "POST",
				credentials: "include",
			})
			if (!res.ok) {
				const v = KnownErrorAlerts[res.status];
				if (v) {
					Alert(
						v.header,
						v.type,
						v.description
					)
				}
			}
		},
		onSuccess: (res) => {
			Alert("Code reset", AlertEnum.INFO, "Check your e-mail, if you're not receiving the code make sure to check spam aswell.")
		}
	})
}
export const useMutationCode = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async (code: string) => {
			const res = await fetch("/api/auth/verify", {
				method: "PATCH",
				credentials: "include",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({code})
			})
			if (!res.ok) {
				switch (res.status) {
					case 409:
						Alert("Code expired", AlertEnum.ERROR, "Please re-login");
						break;
					case 403:
						Alert("Too many attempts", AlertEnum.ERROR, "You've made too many attempts, the code is now invalid. Please try logging in again.")
						break;
					case 401:
						Alert("Invalid code", AlertEnum.ERROR, "You've entered an invalid code.")
						break;
				}
				if (res.status === 401) Alert("Too many attempts", AlertEnum.ERROR, "You've made too many attempts, the code is now invalid. Please try logging in again.")
				if (res.status === 409 || res.status === 403) {
					await queryClient.invalidateQueries({queryKey: ["auth"]});
				}
			}
			return res;
		},
		onSettled: async (res) => {
			await queryClient.invalidateQueries({queryKey: ["auth"]});
		}
	})
}
export const useMutationDeleteAccount = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async () => {
			const res = await fetch("/api/auth", {
				method: "DELETE",
				credentials: "include",
			})
			if (!res.ok) {
				const v = KnownErrorAlerts[res.status];
				if (v) {
					Alert(v.header, v.type, v.description);
				}
			}
			return res;
		},
		onSuccess: (res) => {
			Alert("Deletion successful", AlertEnum.INFO, "Your account has been successfully deleted");
			queryClient.invalidateQueries({queryKey: ["auth"]});
			location.reload();
		}
	})
}
export const useMutationLogin = () => {
	const Alert = getTanstackAlerts();
	const navigate = useNavigate();
	return useMutation({
		mutationFn: async (Data: LoginBody) => {
			const res = await fetch("/api/auth/login", {
				method: "POST",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify(Data),
				credentials: "include",
			})
			if (!res.ok) {
				const v = KnownErrorAlerts[res.status];
				if (v) {
					Alert(
						v.header,
						v.type,
						v.description
					)
				}
			}
			return res;
		},
		onSuccess: (res) => {
			const status = Number(res?.status);
			if (status >= 200 && status <= 299) {
				queryClient.invalidateQueries({queryKey: ["auth"]})
				Alert("Login", AlertEnum.INFO, "Login succeeded")
				navigate("/")
			}
		}
	})
}
export const useMutationRegister = () => {
	const Alert = getTanstackAlerts();
	return useMutation({
		mutationFn: async (Data: RegisterBody) => {
			const res = await fetch("/api/auth/register", {
				method: "POST",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify(Data),
				credentials: "include",
			});
			if (!res.ok) {
				const v = KnownErrorAlerts[res.status];
				if (res.status === 400) Alert("Registration error", AlertEnum.ERROR, "Invalid data");
				if (res.status === 409) Alert("Registration error", AlertEnum.ERROR, "Username or e-mail already taken");
				if (v) {
					Alert(
						v.header,
						v.type,
						v.description
					)
				}
			}
			return res;
		},
		onSuccess: async (res) => {
			Alert("Registration successful", AlertEnum.INFO, "Registeration succeeded, you can proceed by logging in now")
			await queryClient.invalidateQueries({queryKey: ["auth"]});
			location.reload();
		}
	})
}