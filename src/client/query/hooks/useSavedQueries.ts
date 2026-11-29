import { queriesApi } from '@query-it/client/api/queriesApi';
import { queryKeys } from '@query-it/client/query/queryKeys';
import { useQuery } from '@tanstack/react-query';

/**
 * Fetches and caches the catalog of saved SPARQL queries.
 */
export function useSavedQueries() {
	return useQuery({
		queryKey: queryKeys.queries.list(),
		queryFn: ({ signal }) => queriesApi.getAll(signal),
	});
}
