import type { Server as HttpServer } from 'node:http';
import type { Controller } from '@query-it/server/controllers/Controller';
import { errorHandler } from '@query-it/server/middleware/errorHandler';
import cookieParser from 'cookie-parser';
import express, { type Express } from 'express';

/**
 * Configures and manages the Express HTTP server lifecycle, global middleware,
 * controller routing, and centralized error handling.
 */
export class App {
	private readonly expressApp: Express;
	private httpServer: HttpServer | null = null;

	public constructor(
		private readonly host: string,
		private readonly port: number,
		controllers: readonly Controller[]
	) {
		this.expressApp = express();
		this.configureMiddleware();
		this.configureRoutes(controllers);
		this.configureErrorHandling();
	}

	private configureMiddleware(): void {
		this.expressApp.disable('x-powered-by');
		this.expressApp.use(express.json());
		this.expressApp.use(cookieParser());
	}

	private configureRoutes(controllers: readonly Controller[]): void {
		for (const controller of controllers) {
			this.expressApp.use(controller.path, controller.router);
		}
	}

	private configureErrorHandling(): void {
		this.expressApp.use(errorHandler);
	}

	/**
	 * Starts listening for incoming HTTP connections on the configured host and port.
	 */
	public start(): void {
		this.httpServer = this.expressApp.listen(this.port, this.host, () => {
			console.log(`Server listening on http://${this.host}:${this.port}`);
		});
	}

	/**
	 * Gracefully stops the HTTP server, closing idle keep-alive connections
	 * while allowing in-flight requests to complete.
	 */
	public stop(): Promise<void> {
		return new Promise((resolve, reject) => {
			if (!this.httpServer) {
				resolve();
				return;
			}
			const server = this.httpServer;
			this.httpServer = null;
			server.close((err) => (err ? reject(err) : resolve()));
			server.closeIdleConnections();
		});
	}
}
