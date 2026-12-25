import z from "zod";
import {PrivilageEnum} from "../generated/prisma/enums.js";

const Id = z.union([z.string(), z.bigint()]).transform(String);

const privilage = z.enum(PrivilageEnum);

export const ChatMemberResZod = z.object({
	id: Id,
	username: z.string(),
	picture: z.string(),
	display_name: z.string(),
	privilage: privilage,
	chat_id: Id,
	user_id: Id,
})

export type ChatMemberRes = z.infer<typeof ChatMemberResZod>;