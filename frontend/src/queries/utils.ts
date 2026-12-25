import {type alertStructure} from "../Alert.tsx";
import {AlertEnum} from "../utils/Alert.ts";

export const statusWithMessage: Record<number, string> = {
	400: "Bad Request",
	401: "Unauthorized",
	403: "Forbidden",
	404: "Not Found",
	409: "Conflict",
	413: "Payload size exceeded",
	429: "Rate limit exceeded",
	500: "Internal Server Error",
	502: "Bad Gateway"
}

export enum PrivilageEnum {
	OWNER = "OWNER",
	ADMIN = "ADMIN",
	USER = "USER"
}

export const PrivilageOrder = ["OWNER", "ADMIN", "USER"];

export enum ChatEnum {
	GROUP = "GROUP",
	DIRECT = "DIRECT"
}

export enum Relation {
	FRIEND = "FRIEND",
	INVITE_INGOING = "INVITE_INGOING",
	INVITE_OUTGOING = "INVITE_OUTGOING",
}

export const KnownErrors: Record<number, string> = {
	502: "Bad Gateway",
	500: "Internal Server Error",
	429: "Rate limit exceeded",
	413: "Payload too large",
	409: "Conflict",
	404: "Not found",
	403: "Forbidden",
	401: "Unauthorized",
	400: "Bad request"
}

export const KnownErrorAlerts: Record<number, alertStructure> = {
	502: {header: "Bad gateway", type: AlertEnum.ERROR, description: "A server error has occured, please retry in a bit"},
	500: {header: "Internal server error", type: AlertEnum.ERROR, description: "A server error has occured, please retry in a bit"},
	429: {header: "Rate limit exceeded", type: AlertEnum.ERROR, description: "You are making too many requests, retry in a bit"},
	413: {header: "Payload too large", type: AlertEnum.ERROR, description: "The maximum size of a field was exceeded"},
	409: {header: "Conflict", type: AlertEnum.ERROR, description: "Invalid data"},
	404: {header: "Not found", type: AlertEnum.ERROR, description: "Target not found"},
	403: {header: "Forbidden", type: AlertEnum.ERROR, description: "You are forbidden"},
	401: {header: "Unauthorized", type: AlertEnum.ERROR, description: "You are unauthorized"},
	400: {header: "Bad request", type: AlertEnum.ERROR, description: "An error occured"}
}

//Not working - invalid hook call
/*export const executeKnownErrors = (errorCode: number) => {
	console.log("executeKnownErrors", errorCode)
	const {setAlerts} = useAlert();
	if (KnownErrorExecutables[errorCode]) {
		return setAlerts(v => [{
			header: KnownErrorExecutables[errorCode].header,
			description: KnownErrorExecutables[errorCode].description,
			type: KnownErrorExecutables[errorCode].type
		}, ...v])
	}
}*/