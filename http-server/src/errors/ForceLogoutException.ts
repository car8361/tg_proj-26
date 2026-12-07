export class ForceLogoutException extends Error {
	constructor (public readonly httpCode: number, public readonly httpMessage: string) {
		super(httpMessage);
	}
}