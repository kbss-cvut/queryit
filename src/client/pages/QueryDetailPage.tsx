import { QueryDetails } from '@query-it/client/component/queries/QueryDetails';
import { useSavedQuery } from '@query-it/client/query/hooks/useSavedQuery';
import type { QueryResponseDto } from '@query-it/shared/schemas/query.schema';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Link, useParams } from 'react-router';

interface QueryDetailBodyProps {
	query: QueryResponseDto | undefined;
	isLoading: boolean;
	error: Error | null;
}

function QueryDetailBody({ query, isLoading, error }: QueryDetailBodyProps) {
	if (isLoading) {
		return (
			<div className="flex items-center gap-2 rounded border border-line bg-surface p-6 text-xs text-ink-muted">
				<Loader2 className="h-4 w-4 animate-spin" />
				<span>Loading query...</span>
			</div>
		);
	}

	if (error) {
		return (
			<div
				role="alert"
				className="rounded border border-danger-line bg-danger-subtle p-4 text-xs text-danger-ink"
			>
				{error.message}
			</div>
		);
	}

	if (!query) {
		return (
			<div className="rounded border border-line bg-surface p-6 text-sm text-ink-muted">
				Query not found.
			</div>
		);
	}

	return <QueryDetails query={query} />;
}

/**
 * Detail page for inspecting and running a single saved SPARQL query.
 */
export function QueryDetailPage() {
	const { id } = useParams<{ id: string }>();
	const { data: query, isLoading, error } = useSavedQuery(id);

	return (
		<main className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-4">
			<div>
				<Link
					to="/"
					className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition hover:text-ink"
				>
					<ArrowLeft className="h-3.5 w-3.5" />
					<span>Back to queries</span>
				</Link>
			</div>

			<QueryDetailBody query={query} isLoading={isLoading} error={error} />
		</main>
	);
}
