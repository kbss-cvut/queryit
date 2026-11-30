import { ApiError } from '@query-it/client/api/client';
import type { TFunction } from 'i18next';

/**
 * Resolves an {@link ApiError} or generic {@link Error} into a localized message.
 */
export function translateError(error: Error, t: TFunction): string {
	if (error instanceof ApiError) {
		return t(`errors.${error.code}`);
	}
	return t('errors.UNKNOWN');
}
