import { QueryListItem } from '@query-it/client/component/queries/QueryListItem';
import type { QueryResponseDto } from '@query-it/shared/schemas/query.schema';
import { Loader2, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

export interface QueryListProps {
	queries: readonly QueryResponseDto[];
	isLoading: boolean;
	error: Error | null;
}

interface QueryListBodyProps {
	queries: readonly QueryResponseDto[];
	hasAnyQueries: boolean;
	isLoading: boolean;
	error: Error | null;
}

function QueryListBody({ queries, hasAnyQueries, isLoading, error }: QueryListBodyProps) {
	if (isLoading) {
		return (
			<div className="flex items-center gap-2 p-4 text-xs text-ink-muted">
				<Loader2 className="h-3.5 w-3.5 animate-spin" />
				<span>Loading queries...</span>
			</div>
		);
	}

	if (error) {
		return (
			<div
				role="alert"
				className="m-3 rounded border border-danger-line bg-danger-subtle p-3 text-xs text-danger-ink"
			>
				{error.message}
			</div>
		);
	}

	if (!hasAnyQueries) {
		return <p className="p-4 text-xs text-ink-muted">No saved queries available.</p>;
	}

	if (queries.length === 0) {
		return <p className="p-4 text-xs text-ink-muted">No matching queries found.</p>;
	}

	return (
		<ul className="divide-y divide-line">
			{queries.map((query) => (
				<QueryListItem key={query.id} query={query} />
			))}
		</ul>
	);
}

/**
 * Filterable sidebar listing saved SPARQL queries.
 */
export function QueryList({ queries, isLoading, error }: QueryListProps) {
	const [searchTerm, setSearchTerm] = useState('');

	const filteredQueries = useMemo(() => {
		const term = searchTerm.trim().toLowerCase();
		if (!term) {
			return queries;
		}
		return queries.filter(
			(q) =>
				q.name.toLowerCase().includes(term) ||
				(q.description?.toLowerCase().includes(term) ?? false)
		);
	}, [queries, searchTerm]);

	return (
		<section className="rounded border border-line bg-surface">
			<div className="border-b border-line p-3">
				<label className="flex items-center gap-2 rounded border border-line-strong bg-surface-subtle px-2.5 py-1.5 focus-within:border-accent focus-within:bg-surface">
					<Search className="size-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
					<input
						type="search"
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						placeholder="Filter queries..."
						aria-label="Filter queries"
						className="w-full bg-transparent text-xs text-ink placeholder:text-ink-muted focus:outline-none"
					/>
				</label>
			</div>

			<QueryListBody
				queries={filteredQueries}
				hasAnyQueries={queries.length > 0}
				isLoading={isLoading}
				error={error}
			/>
		</section>
	);
}
