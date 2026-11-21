import type { Server as HttpServer } from 'node:http';
import type { Controller } from '@query-it/server/controllers/Controller';
import type { DatabaseClient } from '@query-it/server/db/DatabaseClient';
import { errorHandler } from '@query-it/server/middleware/errorHandler';
import express, { type Express } from 'express';

export class App {
	private readonly expressApp: Express;
	private httpServer: HttpServer | null = null;

	constructor(
		private readonly host: string,
		private readonly port: number,
		private readonly dbClient: DatabaseClient,
		controllers: readonly Controller[]
	) {
		this.expressApp = express();
		this.configureMiddleware();
		this.configureRoutes(controllers);
		this.configureErrorHandling();
	}

	private configureMiddleware(): void {
		this.expressApp.use(express.json());
	}

	private configureRoutes(controllers: readonly Controller[]): void {
		for (const controller of controllers) {
			this.expressApp.use(controller.path, controller.router);
		}
	}

	private configureErrorHandling(): void {
		this.expressApp.use(errorHandler);
	}

	public start(): void {
		this.dbClient.connect();
		this.dbClient.runMigrations();

		this.httpServer = this.expressApp.listen(this.port, this.host, () => {
			console.log(`Server listening on http://${this.host}:${this.port}`);
		});
	}

	public stop(): void {
		if (this.httpServer) {
			this.httpServer.close(() => {
				this.dbClient.close();
			});
			this.httpServer = null;
			return;
		}
		this.dbClient.close();
	}
}
