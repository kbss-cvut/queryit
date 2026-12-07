import { SparqlEditor } from '@queryit/client/component/queries/SparqlEditor';
import { useTranslation } from 'react-i18next';

export interface QuerySparqlSectionProps {
	value: string;
	readOnly?: boolean;
	onChange?: (value: string) => void;
}

/**
 * Page section displaying a query's SPARQL definition in either read-only or editable mode.
 */
export function QuerySparqlSection({ value, readOnly = false, onChange }: QuerySparqlSectionProps) {
	const { t } = useTranslation();

	return (
		<section className="rounded border border-line bg-surface">
			<div className="flex items-center justify-between border-b border-line bg-surface-subtle px-4 py-2">
				<h2 className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
					{t('queries.detail.sparqlTitle')}
				</h2>
				{readOnly && <span className="text-xs text-ink-muted">{t('queries.detail.readOnly')}</span>}
			</div>

			<SparqlEditor value={value} readOnly={readOnly} onChange={onChange} />
		</section>
	);
}
