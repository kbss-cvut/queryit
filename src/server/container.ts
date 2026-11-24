import { App } from '@query-it/server/App';
import { HttpSparqlClient } from '@query-it/server/clients/HttpSparqlClient';
import type { EnvConfig } from '@query-it/server/config/env';
import { AuthController } from '@query-it/server/controllers/AuthController';
import { QueryController } from '@query-it/server/controllers/QueryController';
import { DatabaseClient } from '@query-it/server/db/DatabaseClient';
import { createRateLimiter } from '@query-it/server/middleware/rateLimiter';
import { QueryRepository } from '@query-it/server/repositories/QueryRepository';
import { UserRepository } from '@query-it/server/repositories/UserRepository';
import { AuthService } from '@query-it/server/services/AuthService';
import { QueryService } from '@query-it/server/services/QueryService';

/**
 * Instantiated runtime dependencies exposed to the server entry point.
 */
export interface AppContainer {
	app: App;
	dbClient: DatabaseClient;
	authService: AuthService;
}

/**
 * Composition root that wires repositories, services, clients, middleware,
 * and controllers from validated environment configuration.
 */
export function createContainer(config: EnvConfig): AppContainer {
	const dbClient = new DatabaseClient(config.DB_PATH);
	const sparqlClient = new HttpSparqlClient({
		endpointUrl: config.SPARQL_ENDPOINT,
		authHeader: config.SPARQL_AUTH_HEADER,
	});

	const queryExecutionLimiter = createRateLimiter({
		windowMs: config.QUERY_RATE_LIMIT_WINDOW_MS,
		limit: config.QUERY_RATE_LIMIT_MAX,
		identifier: 'sparql-execution',
		message: 'Too many query executions from this IP, please try again later',
	});

	const queryRepository = new QueryRepository(dbClient);
	const queryService = new QueryService(queryRepository, sparqlClient);
	const queryController = new QueryController(queryService, queryExecutionLimiter);

	const userRepository = new UserRepository(dbClient);
	const authService = new AuthService(
		userRepository,
		config.JWT_SECRET,
		config.JWT_EXPIRES_IN_SECONDS
	);
	const authController = new AuthController(
		authService,
		config.JWT_EXPIRES_IN_SECONDS * 1000,
		config.NODE_ENV === 'production'
	);

	const app = new App(config.HOST, config.PORT, [queryController, authController]);

	return { app, dbClient, authService };
}
