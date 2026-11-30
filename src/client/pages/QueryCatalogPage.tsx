import { QueryList } from '@query-it/client/component/queries/QueryList';
import { useSavedQueries } from '@query-it/client/query/hooks/useSavedQueries';
import { useTranslation } from 'react-i18next';

/**
 * Public catalog page listing all saved SPARQL queries.
 */
export function QueryCatalogPage() {
	const { t } = useTranslation();
	const { data: queries = [], isLoading, error } = useSavedQueries();

	return (
		<main className="mx-auto w-full max-w-4xl p-4">
			<h1 className="mb-3 text-base font-semibold text-ink">{t('queries.catalog.title')}</h1>
			<QueryList queries={queries} isLoading={isLoading} error={error} />
		</main>
	);
}
