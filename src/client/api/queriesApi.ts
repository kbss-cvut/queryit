import { apiRequest } from '@queryit/client/api/client';
import type { QueryResponseDto } from '@queryit/shared/schemas/query.schema';

/**
 * REST client functions for `/api/queries`.
 */
export const queriesApi = {
	getAll(signal?: AbortSignal): Promise<QueryResponseDto[]> {
		return apiRequest<QueryResponseDto[]>('/api/queries', { signal });
	},

	getById(id: string, signal?: AbortSignal): Promise<QueryResponseDto> {
		return apiRequest<QueryResponseDto>(`/api/queries/${id}`, { signal });
	},
};
