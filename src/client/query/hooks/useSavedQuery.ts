import { queriesApi } from '@query-it/client/api/queriesApi';
import { queryKeys } from '@query-it/client/query/queryKeys';
import { useQuery } from '@tanstack/react-query';

/**
 * Fetches and caches a single saved SPARQL query by its UUID.
 */
export function useSavedQuery(id: string | undefined) {
	return useQuery({
		queryKey: queryKeys.queries.detail(id ?? ''),
		queryFn: ({ signal }) => {
			if (!id) {
				throw new Error('Query ID is required');
			}
			return queriesApi.getById(id, signal);
		},
		enabled: Boolean(id),
	});
}
