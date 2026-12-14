import type { SparqlJsonResults } from '@queryit/shared/schemas/execution.schema';
import { useTranslation } from 'react-i18next';

export interface ExecutionSummaryProps {
	results: SparqlJsonResults;
}

/**
 * Temporary summary of SPARQL execution results.
 *
 * FIXME: Replace with proper tanstack query table component once available.
 */
export function ExecutionSummary({ results }: ExecutionSummaryProps) {
	const { t } = useTranslation();

	if ('boolean' in results) {
		return (
			<section className="rounded border border-line bg-surface p-4 text-xs text-ink-secondary">
				<span className="font-semibold text-ink">{t('queries.execution.askResult')}:</span>{' '}
				<code className="font-mono text-ink">{String(results.boolean)}</code>
			</section>
		);
	}

	const rowCount = results.results.bindings.length;
	const columnCount = results.head.vars.length;

	return (
		<section className="rounded border border-line bg-surface p-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<h2 className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
					{t('queries.execution.resultsTitle')}
				</h2>
				<span className="text-xs text-ink-muted">
					{t('queries.execution.rowCount', { count: rowCount })} ·{' '}
					{t('queries.execution.columnCount', { count: columnCount })}
				</span>
			</div>

			{columnCount > 0 && (
				<div className="mt-2 flex flex-wrap gap-1.5">
					{results.head.vars.map((variable) => (
						<code
							key={variable}
							className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-xs text-ink-secondary"
						>
							?{variable}
						</code>
					))}
				</div>
			)}
		</section>
	);
}
