import {
	apiErrorResponseSchema,
	type ErrorCode,
	type ErrorDetails,
} from '@queryit/shared/schemas/error.schema';

export type ClientErrorCode = ErrorCode | 'HTTP_ERROR' | 'NETWORK_ERROR';

/**
 * Normalized HTTP error thrown when a backend `/api/*` request fails.
 */
export class ApiError extends Error {
	public constructor(
		public readonly status: number,
		public readonly code: ClientErrorCode,
		message: string,
		public readonly details?: ErrorDetails
	) {
		super(message);
		this.name = 'ApiError';
	}
}

export interface ApiRequestOptions {
	method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
	body?: unknown;
	signal?: AbortSignal;
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
	const isJson = response.headers.get('content-type')?.includes('application/json') ?? false;

	if (isJson) {
		try {
			const raw: unknown = await response.json();
			const parsed = apiErrorResponseSchema.safeParse(raw);
			if (parsed.success) {
				return new ApiError(
					response.status,
					parsed.data.code,
					parsed.data.message,
					parsed.data.details
				);
			}
		} catch {
			// Fall through to generic HTTP error if JSON body is empty or malformed
		}
	}

	return new ApiError(
		response.status,
		'HTTP_ERROR',
		`Request failed with status ${response.status}`
	);
}

/**
 * Issues a JSON request against the backend API using same-origin cookies
 * and throws {@link ApiError} on non-2xx responses.
 */
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
	const headers: Record<string, string> = {
		Accept: 'application/json',
	};

	let serializedBody: string | undefined;
	if (options.body !== undefined) {
		headers['Content-Type'] = 'application/json';
		serializedBody = JSON.stringify(options.body);
	}

	let response: Response;
	try {
		response = await fetch(path, {
			method: options.method ?? 'GET',
			headers,
			body: serializedBody,
			signal: options.signal,
			credentials: 'same-origin',
		});
	} catch (err: unknown) {
		if (options.signal?.aborted) {
			throw err;
		}
		throw new ApiError(0, 'NETWORK_ERROR', 'Failed to reach the server');
	}

	if (!response.ok) {
		throw await parseErrorResponse(response);
	}

	if (response.status === 204) {
		return undefined as T;
	}

	return (await response.json()) as T;
}
