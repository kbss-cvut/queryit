import { env } from '@query-it/server/config/env';
import { createContainer } from '@query-it/server/container';

const { app, dbClient, authService } = createContainer(env);

async function bootstrap(): Promise<void> {
	dbClient.connect();
	dbClient.runMigrations();
	await authService.seedDefaultUserIfEmpty(env.DEFAULT_ADMIN_USERNAME, env.DEFAULT_ADMIN_PASSWORD);
	app.start();
}

let isShuttingDown = false;

async function shutdown(signal: string): Promise<void> {
	if (isShuttingDown) {
		return;
	}
	isShuttingDown = true;
	console.log(`Received ${signal}, shutting down...`);

	try {
		await app.stop();
		dbClient.close();
		process.exit(0);
	} catch (err: unknown) {
		console.error('Error during shutdown:', err);
		dbClient.close();
		process.exit(1);
	}
}

process.on('SIGINT', () => {
	void shutdown('SIGINT');
});
process.on('SIGTERM', () => {
	void shutdown('SIGTERM');
});

bootstrap().catch((err: unknown) => {
	console.error('Failed to start server:', err);
	dbClient.close();
	process.exit(1);
});
