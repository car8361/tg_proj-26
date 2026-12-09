import z from "zod"

export const MeDataZod = z.object({
	id: z.string(),
	username: z.string(),
	description: z.string(),
	picture: z.string(),
	display_name: z.string(),
})

export type MeData = z.infer<typeof MeDataZod>;