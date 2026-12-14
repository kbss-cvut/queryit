import { apiRequest } from '@queryit/client/api/client';
import type { ExecuteQueryDto, SparqlJsonResults } from '@queryit/shared/schemas/execution.schema';
import type { QueryResponseDto } from '@queryit/shared/schemas/query.schema';

/**
 * REST client functions for `/api/queries`.
 */
export const queriesApi = {
	/**
	 * Fetches all saved SPARQL queries.
	 *
	 * @param signal Optional abort signal to cancel the HTTP request.
	 */
	getAll(signal?: AbortSignal): Promise<QueryResponseDto[]> {
		return apiRequest<QueryResponseDto[]>('/api/queries', { signal });
	},

	/**
	 * Fetches a single saved SPARQL query by its UUID.
	 *
	 * @param id Saved query UUID.
	 * @param signal Optional abort signal to cancel the HTTP request.
	 */
	getById(id: string, signal?: AbortSignal): Promise<QueryResponseDto> {
		return apiRequest<QueryResponseDto>(`/api/queries/${encodeURIComponent(id)}`, { signal });
	},

	/**
	 * Executes a saved SPARQL query against its configured triplestore.
	 *
	 * @param queryId Saved query UUID to execute.
	 * @param executionId Client-generated UUID used to correlate cooperative cancellation via {@link cancelExecution}.
	 * @param signal Optional abort signal to abort the client-side HTTP request.
	 * @returns SPARQL JSON results.
	 */
	execute(queryId: string, executionId: string, signal?: AbortSignal): Promise<SparqlJsonResults> {
		const body: ExecuteQueryDto = { executionId };
		return apiRequest<SparqlJsonResults>(`/api/queries/${encodeURIComponent(queryId)}/execute`, {
			method: 'POST',
			body,
			signal,
		});
	},

	/**
	 * Requests cooperative server-side cancellation for an in-flight query execution.
	 *
	 * @param executionId Execution UUID previously sent to {@link execute}.
	 * @returns Object indicating whether a matching active execution was found and aborted.
	 */
	cancelExecution(executionId: string): Promise<{ cancelled: boolean }> {
		return apiRequest<{ cancelled: boolean }>(
			`/api/queries/executions/${encodeURIComponent(executionId)}/cancel`,
			{ method: 'POST' }
		);
	},
};
