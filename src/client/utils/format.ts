/**
 * Formats a duration in milliseconds as localized seconds with one decimal place
 * (e.g. `1.4s` in `en`, `1,4 s` in `cs`).
 */
export function formatElapsedMs(ms: number, locale: string): string {
	return new Intl.NumberFormat(locale, {
		style: 'unit',
		unit: 'second',
		unitDisplay: 'narrow',
		minimumFractionDigits: 1,
		maximumFractionDigits: 1,
	}).format(ms / 1000);
}
