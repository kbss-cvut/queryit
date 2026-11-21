import type { SparqlJsonResults } from '@query-it/shared/schemas/execution.schema';

/**
 * Contract for communicating with an external SPARQL triplestore.
 */
export interface SparqlClient {
	/**
	 * Executes a SPARQL query against the configured repository.
	 *
	 * @param sparqlQuery - Raw SPARQL query string to execute.
	 * @param executionId - Optional client-generated UUID used to track and cancel the in-flight request.
	 * @returns Parsed SPARQL Query Results JSON payload.
	 * @throws {ServerBusyError} If the maximum number of concurrent queries is already running.
	 * @throws {QueryCancelledError} If the execution is aborted via {@link cancelExecution} or exceeds the timeout.
	 * @throws {SparqlEndpointError} If the endpoint is unreachable, returns a non-2xx status, or returns an unsupported payload.
	 */
	executeQuery(sparqlQuery: string, executionId?: string): Promise<SparqlJsonResults>;

	/**
	 * Attempts to abort an in-flight query execution associated with the given ID.
	 *
	 * @param executionId - UUID passed to {@link executeQuery} when the query was started.
	 * @returns `true` if a matching active execution was found and aborted; `false` if no active execution exists for that ID.
	 */
	cancelExecution(executionId: string): boolean;
}
