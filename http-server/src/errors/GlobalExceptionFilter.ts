import {ArgumentsHost, Catch, ExceptionFilter} from "@nestjs/common";
import {ForceLogoutException} from "./ForceLogoutException.js";
import type {Request, Response} from "express";
import {BaseExceptionFilter} from "@nestjs/core";

@Catch()
export class GlobalExceptionFilter extends BaseExceptionFilter implements ExceptionFilter {
	async catch(exception: any, host: ArgumentsHost) {
		console.log("CATCH IS RUNNING", exception);
		const ctx = host.switchToHttp();
		const req: Request = ctx.getRequest();
		const res: Response = ctx.getResponse();
		console.log("PATH: ", req.path);
		console.log("METHOD: ", req.method);
		if (exception instanceof ForceLogoutException) {
			await new Promise<void>((resolve, reject) => req.session.destroy((err: any) => (err ? reject(err) : resolve())));
			res.clearCookie(process.env.SESSION_NAME!);
			return res.status(exception.httpCode).json({message: exception.httpMessage});
		}
		super.catch(exception, host);
	}
}