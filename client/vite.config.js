import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const apiPort = process.env.PORT || 5000;

export default defineConfig({
	plugins: [react()],
	server: {
		port: 3000,
		proxy: {
			"/api": `http://localhost:${apiPort}`,
			"/auth": `http://localhost:${apiPort}`
		}
	},
	build: {
		outDir: "build"
	}
});
