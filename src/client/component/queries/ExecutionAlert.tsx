import { translateError } from '@queryit/client/i18n/translateError';
import { useTranslation } from 'react-i18next';

export interface ExecutionAlertProps {
	error: Error | null;
	wasCancelled: boolean;
}

/**
 * Renders either a cancellation warning or a localized execution error banner.
 */
export function ExecutionAlert({ error, wasCancelled }: ExecutionAlertProps) {
	const { t } = useTranslation();

	if (wasCancelled) {
		return (
			<div
				role="status"
				className="rounded border border-warning-line bg-warning-subtle p-3 text-xs text-warning-ink"
			>
				{t('errors.QUERY_CANCELLED')}
			</div>
		);
	}

	if (error) {
		return (
			<div
				role="alert"
				className="rounded border border-danger-line bg-danger-subtle p-3 text-xs text-danger-ink"
			>
				{translateError(error, t)}
			</div>
		);
	}

	return null;
}
