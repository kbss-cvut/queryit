import { App } from '@query-it/server/App';
import { HttpSparqlClient } from '@query-it/server/clients/HttpSparqlClient';
import type { EnvConfig } from '@query-it/server/config/env';
import { QueryController } from '@query-it/server/controllers/QueryController';
import { DatabaseClient } from '@query-it/server/db/DatabaseClient';
import { QueryRepository } from '@query-it/server/repositories/QueryRepository';
import { QueryService } from '@query-it/server/services/QueryService';

export function createApp(config: EnvConfig): App {
	const dbClient = new DatabaseClient(config.DB_PATH);
	const sparqlClient = new HttpSparqlClient({
		endpointUrl: config.SPARQL_ENDPOINT,
		authHeader: config.SPARQL_AUTH_HEADER,
	});

	const queryRepository = new QueryRepository(dbClient);
	const queryService = new QueryService(queryRepository, sparqlClient);
	const queryController = new QueryController(queryService);

	return new App(config.HOST, config.PORT, dbClient, [queryController]);
}
