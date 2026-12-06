import {type alertStructure, useAlert} from "../Alert.tsx";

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

export enum ChatType {
	GROUP = "GROUP",
	DIRECT = "DIRECT"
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

export const KnownErrorExecutables: Record<number, alertStructure> = {
	502: {header: "Bad gateway", type: "error", description: "A server error has occured, please retry in a bit"},
	500: {header: "Internal server error", type: "error", description: "A server error has occured, please retry in a bit"},
	429: {header: "Rate limit exceeded", type: "error", description: "You are making too many requests, retry in a bit"},
	413: {header: "Payload too large", type: "error", description: "The maximum size of a field was exceeded"},
	409: {header: "Conflict", type: "error", description: "Invalid data"},
	404: {header: "Not found", type: "error", description: "Target not found"},
	403: {header: "Forbidden", type: "error", description: "You are forbidden"},
	401: {header: "Unauthorized", type: "error", description: "You are unauthorized"},
	400: {header: "Bad request", type: "error", description: "An error occured"}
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