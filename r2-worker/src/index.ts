/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */
import z from 'zod';
import {filetypemime} from "magic-bytes.js";

export const R2EventSchema = z.object({
	account: z.string(),
	action: z.enum(['PutObject', 'CopyObject', 'CompleteMultipartUpload', 'DeleteObject', 'LifecycleDeletion']),
	bucket: z.string(),
	object: z.object({
		key: z.string(),
		size: z.number().optional(),
		eTag: z.string().optional(),
	}),
	eventTime: z.string(),
	copySource: z
		.object({ bucket: z.string(), object: z.string() })
		.optional(),
});

export type R2EventType = z.infer<typeof R2EventSchema>;

const allowedImagesTypes = new Set(["image/png", "image/jpeg"]);

export default {
	async queue(batch, env, ctx) {
		for (const message of batch.messages) {
			const parsed = R2EventSchema.safeParse(message.body)
			if (!parsed.success) {
				console.log("Parsing body failed")
				return message.ack();
			}
			const body = parsed.data;
			const object = body.object;
			const key = object.key;
			const value = key.split('/').pop();
			if (!value) {
				console.log("Missing path value")
				return message.ack();
			}
			const spl = value.split(':');
			const t = spl[0];
			const id = spl[1];
			if (!t || !id) {
				console.log("Missing type or id");
				return message.ack();
			}
			const file = await env.BUCKET.get(key);
			if (!file) {
				console.log("Missing file");
				return message.ack();
			}
			const buffer = await file.arrayBuffer();
			const mb = new Uint8Array(buffer);
			const ft = filetypemime(mb);
			if (!ft.map(v => allowedImagesTypes.has(v))) {
				console.log("Invalid file type (magic bytes)");
				return message.ack()
			}
			fetch("https://dnck.dev/api/objects", {
				method: "PUT",
				headers: {"Authorization": String(env.CLOUDFLARE_WORKER_SECRET)},
				body: JSON.stringify({type: t, id: id}),
			})
		})
	}
} satisfies ExportedHandler<Env>;
