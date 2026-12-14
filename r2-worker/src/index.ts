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

const prefixDestinationRecord: Record<string, string> = {
	"uid": "pfp/",
	"cid": "grouppicture/",
	"mid": ""
}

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
			const destination = prefixDestinationRecord[t] + id;
			console.log(file.key, file.size, file.httpMetadata?.contentType)
			const transformed = await (await env.IMAGES.input(new Blob([buffer]).stream()).transform({
				width: 512,
				height: 512,
				fit: "cover"
			}).output({format: "image/png"})).response().arrayBuffer();
			const f = await env.BUCKET.get(destination);
			if (f) await env.BUCKET.delete(destination);
			await env.BUCKET.put(destination, transformed);
			await env.BUCKET.delete(key);
			console.log(`About to fetch: ${`https://${env.DESTINATION_DOMAIN}/api/objects/`},\n method: PATCH,\n Authorization token: ${String(env.CLOUDFLARE_WORKER_SECRET)},\n with key in the body being: {key: ${destination}\n, destination: ${destination}`)
			await fetch(`https://${env.DESTINATION_DOMAIN}/api/objects/`, {
				method: "PATCH",
				headers: {"Authorization": String(env.CLOUDFLARE_WORKER_SECRET), "Content-Type": "application/json"},
				body: JSON.stringify({key: String(destination)}),
			}).then(res => {console.log(res.status); console.log(res.statusText);res.json()}).then(data => {
				console.log(data);
			})
		}
	}
} satisfies ExportedHandler<Env>;
