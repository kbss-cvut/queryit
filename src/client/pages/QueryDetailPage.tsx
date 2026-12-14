import { ExecutionAlert } from '@queryit/client/component/queries/ExecutionAlert';
import { ExecutionSummary } from '@queryit/client/component/queries/ExecutionSummary';
import { QueryDetails } from '@queryit/client/component/queries/QueryDetails';
import { QuerySparqlSection } from '@queryit/client/component/queries/QuerySparqlSection';
import { translateError } from '@queryit/client/i18n/translateError';
import { useExecuteQuery } from '@queryit/client/query/hooks/useExecuteQuery';
import { useSavedQuery } from '@queryit/client/query/hooks/useSavedQuery';
import type { QueryResponseDto } from '@queryit/shared/schemas/query.schema';
import { ArrowLeft, Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';

function QueryRunner({ query }: { query: QueryResponseDto }) {
	const { results, error, isRunning, wasCancelled, startedAt, durationMs, run, cancel } =
		useExecuteQuery();

	return (
		<>
			<QueryDetails
				query={query}
				isRunning={isRunning}
				startedAt={startedAt}
				durationMs={durationMs}
				onRun={() => run(query.id)}
				onCancel={cancel}
			/>
			<ExecutionAlert error={error} wasCancelled={wasCancelled} />
			<QuerySparqlSection value={query.sparqlQuery} readOnly />
			{results && <ExecutionSummary results={results} />}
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

	let content: ReactNode;
	if (isLoading) {
		content = (
			<div className="flex items-center gap-2 rounded border border-line bg-surface p-6 text-xs text-ink-muted">
				<Loader2 className="size-4 animate-spin" aria-hidden="true" />
				<span>{t('queries.detail.loading')}</span>
			</div>
		);
	} else if (error) {
		content = (
			<div
				role="alert"
				className="rounded border border-danger-line bg-danger-subtle p-4 text-xs text-danger-ink"
			>
				{translateError(error, t)}
			</div>
		);
	} else if (!query) {
		content = (
			<div className="rounded border border-line bg-surface p-6 text-sm text-ink-muted">
				{t('queries.detail.notFound')}
			</div>
		);
	} else {
		content = <QueryRunner key={query.id} query={query} />;
	}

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

			{content}
		</main>
	);
}
