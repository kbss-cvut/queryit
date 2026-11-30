import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), '');
	const serverPort = env.PORT || '3000';

	return {
		plugins: [react(), tailwindcss()],
		resolve: {
			alias: {
				'@queryit/client': path.resolve(import.meta.dirname, 'src/client'),
				'@queryit/shared': path.resolve(import.meta.dirname, 'src/shared'),
			},
		},
		server: {
			port: 5173,
			proxy: {
				'/api': {
					target: `http://localhost:${serverPort}`,
					changeOrigin: true,
				},
			},
		},
		build: {
			outDir: 'dist/client',
			emptyOutDir: true,
		},
	};
});
