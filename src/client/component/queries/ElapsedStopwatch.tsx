import { DEFAULT_LANGUAGE } from '@queryit/client/i18n';
import { formatElapsedMs } from '@queryit/client/utils/format';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface ElapsedStopwatchProps {
	startedAt: number;
}

/**
 * Self-contained ticking stopwatch isolating 100ms updates to a single text node.
 */
export function ElapsedStopwatch({ startedAt }: ElapsedStopwatchProps) {
	const { i18n } = useTranslation();
	const [elapsedMs, setElapsedMs] = useState(() => performance.now() - startedAt);

	useEffect(() => {
		const id = window.setInterval(() => {
			setElapsedMs(performance.now() - startedAt);
		}, 100);
		return () => window.clearInterval(id);
	}, [startedAt]);

	const locale = i18n.resolvedLanguage ?? DEFAULT_LANGUAGE;

	return (
		<span aria-live="off" className="text-xs tabular-nums text-ink-muted">
			{formatElapsedMs(elapsedMs, locale)}
		</span>
	);
}
