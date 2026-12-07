import { QueryDetails } from '@queryit/client/component/queries/QueryDetails';
import { QuerySparqlSection } from '@queryit/client/component/queries/QuerySparqlSection';
import { translateError } from '@queryit/client/i18n/translateError';
import { useSavedQuery } from '@queryit/client/query/hooks/useSavedQuery';
import type { QueryResponseDto } from '@queryit/shared/schemas/query.schema';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';

interface QueryDetailBodyProps {
	query: QueryResponseDto | undefined;
	isLoading: boolean;
	error: Error | null;
}

function QueryDetailBody({ query, isLoading, error }: QueryDetailBodyProps) {
	const { t } = useTranslation();

	if (isLoading) {
		return (
			<div className="flex items-center gap-2 rounded border border-line bg-surface p-6 text-xs text-ink-muted">
				<Loader2 className="size-4 animate-spin" aria-hidden="true" />
				<span>{t('queries.detail.loading')}</span>
			</div>
		);
	}

	if (error) {
		return (
			<div
				role="alert"
				className="rounded border border-danger-line bg-danger-subtle p-4 text-xs text-danger-ink"
			>
				{translateError(error, t)}
			</div>
		);
	}

	if (!query) {
		return (
			<div className="rounded border border-line bg-surface p-6 text-sm text-ink-muted">
				{t('queries.detail.notFound')}
			</div>
		);
	}

	return (
		<>
			<QueryDetails query={query} />
			<QuerySparqlSection value={query.sparqlQuery} readOnly />
		</>
	);
}

/**
 * Detail page for inspecting and running a single saved SPARQL query.
 */
export function QueryDetailPage() {
	const { t } = useTranslation();
	const { id } = useParams<{ id: string }>();
	const { data: query, isLoading, error } = useSavedQuery(id);

	return (
		<main className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-4">
			<div>
				<Link
					to="/"
					className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition hover:text-ink"
				>
					<ArrowLeft className="size-3.5" aria-hidden="true" />
					<span>{t('queries.detail.backToList')}</span>
				</Link>
			</div>

			<QueryDetailBody query={query} isLoading={isLoading} error={error} />
		</main>
	);
}
