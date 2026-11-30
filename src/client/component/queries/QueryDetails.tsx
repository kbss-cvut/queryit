import type { QueryResponseDto } from '@query-it/shared/schemas/query.schema';
import { useTranslation } from 'react-i18next';

export interface QueryDetailsProps {
	query: QueryResponseDto;
}

/**
 * Displays a saved query's label and full description.
 */
export function QueryDetails({ query }: QueryDetailsProps) {
	const { t } = useTranslation();
	return (
		<section className="rounded border border-line bg-surface p-4">
			<h1 className="text-base font-semibold text-ink">{query.name}</h1>
			{query.description ? (
				<p className="mt-1 whitespace-pre-line text-sm text-ink-secondary">{query.description}</p>
			) : (
				<p className="mt-1 text-xs italic text-ink-muted">{t('queries.detail.noDescription')}</p>
			)}
		</section>
	);
}
