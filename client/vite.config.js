import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const defaultRootDir = path.resolve(
	path.dirname(fileURLToPath(import.meta.url)),
	".."
);

export default defineConfig(({ mode }) => {
	const envDir = process.env.VITE_ROOT_ENV_DIR || defaultRootDir;
	const fileEnv = loadEnv(mode, envDir, "");
	const apiPort = process.env.PORT || fileEnv.PORT || 5000;
	const target = `http://localhost:${apiPort}`;

	return {
		plugins: [react(), tailwindcss()],
		server: {
			port: 3000,
			proxy: {
				"/api": {
					target,
					changeOrigin: true
				},
				"/auth": {
					target,
					changeOrigin: true
				}
			}
		},
		build: {
			outDir: "build"
		}
	};
});
