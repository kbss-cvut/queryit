/**
 * Central registry of TanStack Query cache keys.
 */
export const queryKeys = {
	queries: {
		all: ['queries'] as const,
		list: () => [...queryKeys.queries.all, 'list'] as const,
	},
};
