import type { QueryResponseDto } from '@query-it/shared/schemas/query.schema';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

export interface QueryListItemProps {
	query: QueryResponseDto;
}

/**
 * Clickable catalog entry linking to a saved SPARQL query's detail page.
 */
export function QueryListItem({ query }: QueryListItemProps) {
	return (
		<li>
			<Link
				to={`/queries/${query.id}`}
				className="flex items-center justify-between gap-4 px-4 py-3 transition hover:bg-surface-hover"
			>
				<div className="min-w-0 flex-1">
					<div className="truncate text-sm font-medium text-ink">{query.name}</div>
					{query.description && (
						<p className="mt-0.5 line-clamp-2 text-xs text-ink-muted">{query.description}</p>
					)}
				</div>
				<ChevronRight className="h-4 w-4 shrink-0 text-ink-muted" />
			</Link>
		</li>
	);
}
