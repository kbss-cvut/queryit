import { App } from '@query-it/server/App';
import { HttpSparqlClient } from '@query-it/server/clients/HttpSparqlClient';
import type { EnvConfig } from '@query-it/server/config/env';
import { QueryController } from '@query-it/server/controllers/QueryController';
import { DatabaseClient } from '@query-it/server/db/DatabaseClient';
import { createRateLimiter } from '@query-it/server/middleware/rateLimiter';
import { QueryRepository } from '@query-it/server/repositories/QueryRepository';
import { QueryService } from '@query-it/server/services/QueryService';

export function createApp(config: EnvConfig): App {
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

	return new App(config.HOST, config.PORT, dbClient, [queryController]);
}
