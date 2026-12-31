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
import {env} from "cloudflare:workers";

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

async function deleteObjects(body: any) {
	const keys = body.keys;
	if (!keys || !Array.isArray(keys)) return Response.json({success: false}, {status: 400, statusText: "Invalid input"});
	keys.forEach(key => {
		env.BUCKET.delete(key);
	})
	return Response.json({success: true}, {status: 204, statusText: "OK"})
}

export default {
	async fetch(request, env, ctx) {
		const authHeader = request.headers.get("Authorization");
		if (authHeader !== env.CLOUDFLARE_WORKER_SECRET) return Response.json({success: false}, {status: 403, statusText: "Invalid authentication"});
		const url = new URL(request.url);
		if (url.pathname === "/objects" && request.method === "DELETE") return await deleteObjects(request.body);
		return Response.json({ success: false }, {status: 404, statusText: "Not Found"});
	},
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
			if (t === "cid" || t === "uid") {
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
				const uuid = crypto.randomUUID();
				const destination = prefixDestinationRecord[t] + uuid;
				const transformed = await (await env.IMAGES.input(new Blob([buffer]).stream()).transform({
					width: 512,
					height: 512,
					fit: "cover"
				}).output({format: "image/png"})).response().arrayBuffer();
				await env.BUCKET.put(destination, transformed);
				await env.BUCKET.delete(key);

				const res = await fetch(`https://${env.DESTINATION_DOMAIN}/api/objects/`, {
					method: "PATCH",
					headers: {"Authorization": String(env.CLOUDFLARE_WORKER_SECRET), "Content-Type": "application/json"},
					body: JSON.stringify({destination: String(destination), metadata: value}),
				})
				console.log(res.statusText);
				const data = await res.json() as {path?: string};
				if (data?.path) {
					await env.BUCKET.delete(data.path);
				}
				return message.ack();
			}
			if (t === "cfl") {
				const file = await env.BUCKET.get(key);
				const fbuffer = await file?.arrayBuffer();
				if (!fbuffer) {
					const res = await fetch(`https://${env.DESTINATION_DOMAIN}/api/objects/file`, {
						method: "PATCH",
						headers: {"Authorization": String(env.CLOUDFLARE_WORKER_SECRET), "Content-Type": "application/json"},
						body: JSON.stringify({destination: "", metadata: value, success: false}),
					})
					console.log(res);
					console.log(res.statusText);
					return message.ack();
				}
				const uid = crypto.randomUUID();
				const newKey = `files/${uid}`;
				await env.BUCKET.put(newKey, new Blob([fbuffer]).stream());
				await env.BUCKET.delete(key);
				const res = await fetch(`https://${env.DESTINATION_DOMAIN}/api/objects/file`, {
					method: "PATCH",
					headers: {"Authorization": String(env.CLOUDFLARE_WORKER_SECRET), "Content-Type": "application/json"},
					body: JSON.stringify({destination: newKey, metadata: value, success: true}),
				})
				console.log(res);
				console.log(res.statusText);
				return message.ack();
			}
		}
	}
} satisfies ExportedHandler<Env>;
