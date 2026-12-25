import z from "zod";

export const AuthDataZod = z.object({
	userId: z.string(),
	verified: z.boolean(),
	username: z.string()
})

export type AuthData = z.infer<typeof AuthDataZod>;

export const UserDataZod = z.object({
	user_id: z.string(),
	picture: z.string(),
	display_name: z.string(),
	username: z.string(),
})

export type UserData = z.infer<typeof UserDataZod>;

export const LoginBodyZod = z.object({
	identifier: z.string(),
	password: z.string()
})

export type LoginBody = z.infer<typeof LoginBodyZod>;

export const RegisterBodyZod = z.object({
	username: z.string(),
	email: z.string(),
	password: z.string(),
	confirmPassword: z.string(),
	captchaToken: z.string()
})

export type RegisterBody = z.infer<typeof RegisterBodyZod>;

export const RegisterParsingZod = z.object({
	username: z.string().min(3, "Username too short").max(128, "Username too long"),
	email: z.string().min(3, "Email too short").max(128, "Email too long"),
	password: z.string().min(3, "Password too short").max(128, "Password too long"),
	confirmPassword: z.string().min(1),
}).refine((v) => {
	if (!(v.confirmPassword === v.password)) {
		console.log("Passwords don't match");
		return false;
	}
	return true;
}, { message: "Passwords don't match", path: ["confirmPassword"] })
