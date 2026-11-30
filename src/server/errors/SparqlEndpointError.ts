import { AppError } from '@queryit/server/errors/AppError';

export class SparqlEndpointError extends AppError {
	public constructor(message = 'Failed to execute query against SPARQL endpoint') {
		super(502, 'SPARQL_ENDPOINT_ERROR', message);
	}
}
