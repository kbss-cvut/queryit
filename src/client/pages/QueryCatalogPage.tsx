import { QueryList } from '@query-it/client/component/queries/QueryList';
import { useSavedQueries } from '@query-it/client/query/hooks/useSavedQueries';

/**
 * Public catalog page listing all saved SPARQL queries.
 */
export function QueryCatalogPage() {
	const { data: queries = [], isLoading, error } = useSavedQueries();

	return (
		<main className="mx-auto w-full max-w-4xl p-4">
			<h1 className="mb-3 text-base font-semibold text-ink">Saved Queries</h1>
			<QueryList queries={queries} isLoading={isLoading} error={error} />
		</main>
	);
}
