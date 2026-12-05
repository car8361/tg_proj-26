import { ThrottlerGuard } from "@nestjs/throttler";
import { Request } from "express";
import {ExecutionContext, Injectable} from "@nestjs/common";

@Injectable()
export class UserIdThrottlerGuard extends ThrottlerGuard {
	async getTracker(req: Request): Promise<string> {
		const userId = req.session?.userId;
		return userId ? `user:${userId}` : `ip:${req.ip}`;
	}

	protected async shouldSkip(ctx: ExecutionContext) {
		if (ctx.getType() !== "http") {
			return true;
		}
		return super.shouldSkip(ctx);
	}
}