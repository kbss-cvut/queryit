import { ElapsedStopwatch } from '@queryit/client/component/queries/ElapsedStopwatch';
import { DEFAULT_LANGUAGE } from '@queryit/client/i18n';
import { formatElapsedMs } from '@queryit/client/utils/format';
import type { QueryResponseDto } from '@queryit/shared/schemas/query.schema';
import { Play, Square } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface QueryDetailsProps {
	query: QueryResponseDto;
	isRunning: boolean;
	startedAt: number | null;
	durationMs: number | null;
	onRun: () => void;
	onCancel: () => void;
}

export function QueryDetails({
	query,
	isRunning,
	startedAt,
	durationMs,
	onRun,
	onCancel,
}: QueryDetailsProps) {
	const { t, i18n } = useTranslation();
	const locale = i18n.resolvedLanguage ?? DEFAULT_LANGUAGE;

	return (
		<section className="flex flex-wrap items-start justify-between gap-4 rounded border border-line bg-surface p-4">
			<div className="min-w-0 flex-1">
				<h1 className="text-base font-semibold text-ink">{query.name}</h1>
				{query.description ? (
					<p className="mt-1 whitespace-pre-line text-sm text-ink-secondary">{query.description}</p>
				) : (
					<p className="mt-1 text-xs italic text-ink-muted">{t('queries.detail.noDescription')}</p>
				)}
			</div>

			<div className="flex shrink-0 items-center gap-3">
				{isRunning && startedAt !== null && <ElapsedStopwatch startedAt={startedAt} />}
				{!isRunning && durationMs !== null && (
					<span className="text-xs tabular-nums text-ink-muted">
						{formatElapsedMs(durationMs, locale)}
					</span>
				)}

				{isRunning ? (
					<button
						type="button"
						onClick={onCancel}
						className="inline-flex items-center gap-1.5 rounded bg-danger px-3 py-1.5 text-xs font-medium text-white transition hover:bg-danger-hover"
					>
						<Square className="size-3 fill-current" aria-hidden="true" />
						<span>{t('queries.execution.cancel')}</span>
					</button>
				) : (
					<button
						type="button"
						onClick={onRun}
						className="inline-flex items-center gap-1.5 rounded bg-accent px-3 py-1.5 text-xs font-medium text-white transition hover:bg-accent-hover"
					>
						<Play className="size-3 fill-current" aria-hidden="true" />
						<span>{t('queries.execution.run')}</span>
					</button>
				)}
			</div>
		</section>
	);
}
