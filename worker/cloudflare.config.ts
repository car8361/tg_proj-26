import { bindings, triggers, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "dev-worker",
		compatibilityDate: "2026-12-17",
		entrypoint,
		observability: {
			enabled: true,
			logs: { enabled: true },
			traces: { enabled: true, headSamplingRate: 0.05 },
			issues: { enabled: true },
		},
		triggers: [
			triggers.queue({
				name: "dev-queue"
			})
		],
		env: {
			BUCKET: bindings.r2({name: "dev-bucket"}),
			IMAGES: bindings.images(),
			CLOUDFLARE_WORKER_SECRET: bindings.secret(),
			DESTINATION_DOMAIN: bindings.secret()
		},
	},
});
