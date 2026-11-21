import type { SparqlClient } from '@query-it/server/clients/SparqlClient';
import { QueryCancelledError } from '@query-it/server/errors/QueryCancelledError';
import { ServerBusyError } from '@query-it/server/errors/ServerBusyError';
import { SparqlEndpointError } from '@query-it/server/errors/SparqlEndpointError';
import {
	type SparqlJsonResults,
	sparqlJsonResultsSchema,
} from '@query-it/shared/schemas/execution.schema';

/**
 * Configuration options for {@link HttpSparqlClient}.
 */
export interface HttpSparqlClientOptions {
	/** Full HTTP(S) URL of the SPARQL query endpoint. */
	endpointUrl: string;
	/** Optional `Authorization` header value. */
	authHeader?: string;
	/** Maximum number of queries permitted to run concurrently. Defaults to `5`. */
	maxConcurrentQueries?: number;
	/** Maximum execution time in milliseconds before a query is aborted. Defaults to `30000`. */
	timeoutMs?: number;
}

export class HttpSparqlClient implements SparqlClient {
	private readonly activeExecutions = new Map<string, AbortController>();
	private readonly endpointUrl: string;
	private readonly authHeader?: string;
	private readonly maxConcurrentQueries: number;
	private readonly timeoutMs: number;
	private activeCount = 0;

	/**
	 * @param options - Endpoint connection details and execution safeguards.
	 */
	public constructor(options: HttpSparqlClientOptions) {
		this.endpointUrl = options.endpointUrl;
		this.authHeader = options.authHeader;
		this.maxConcurrentQueries = options.maxConcurrentQueries ?? 5;
		this.timeoutMs = options.timeoutMs ?? 30_000;
	}

	/**
	 * Sends a SPARQL query to the configured HTTP endpoint and parses the response.
	 *
	 * @param sparqlQuery - Raw SPARQL query string.
	 * @param executionId - Optional UUID registering the request for cancellation via {@link cancelExecution}.
	 * @returns Parsed SPARQL JSON result payload.
	 * @throws {ServerBusyError} When active executions have reached `maxConcurrentQueries`.
	 * @throws {QueryCancelledError} When aborted manually or after `timeoutMs` elapses.
	 * @throws {SparqlEndpointError} When the HTTP request fails, returns an error status, or yields an unsupported payload.
	 */
	public async executeQuery(sparqlQuery: string, executionId?: string): Promise<SparqlJsonResults> {
		if (this.activeCount >= this.maxConcurrentQueries) {
			throw new ServerBusyError();
		}

		const abortController = new AbortController();
		if (executionId) {
			this.activeExecutions.set(executionId, abortController);
		}

		this.activeCount++;

		const combinedSignal = AbortSignal.any([
			abortController.signal,
			AbortSignal.timeout(this.timeoutMs),
		]);

		try {
			const headers: Record<string, string> = {
				'Content-Type': 'application/x-www-form-urlencoded',
				Accept: 'application/sparql-results+json',
			};
			if (this.authHeader) {
				headers.Authorization = this.authHeader;
			}

			const response = await fetch(this.endpointUrl, {
				method: 'POST',
				headers,
				body: new URLSearchParams({ query: sparqlQuery }),
				signal: combinedSignal,
			});

			if (!response.ok) {
				const errorBody = await response.text();
				throw new SparqlEndpointError(
					`SPARQL endpoint returned HTTP ${response.status}: ${errorBody.slice(0, 300)}`
				);
			}

			const rawData: unknown = await response.json();
			const parsed = sparqlJsonResultsSchema.safeParse(rawData);
			if (!parsed.success) {
				throw new SparqlEndpointError('SPARQL endpoint returned an unsupported result format');
			}

			return parsed.data;
		} catch (err: unknown) {
			if (combinedSignal.aborted) {
				throw new QueryCancelledError();
			}
			if (err instanceof SparqlEndpointError) {
				throw err;
			}
			throw new SparqlEndpointError(
				err instanceof Error ? err.message : 'Unable to reach SPARQL endpoint'
			);
		} finally {
			this.activeCount--;
			if (executionId) {
				this.activeExecutions.delete(executionId);
			}
		}
	}

	/**
	 * Aborts the underlying `fetch` call for an active execution if still running.
	 *
	 * @param executionId - UUID of the running execution to cancel.
	 * @returns `true` if the execution was found and aborted; `false` otherwise.
	 */
	public cancelExecution(executionId: string): boolean {
		const controller = this.activeExecutions.get(executionId);
		if (!controller) {
			return false;
		}
		controller.abort();
		this.activeExecutions.delete(executionId);
		return true;
	}
}
