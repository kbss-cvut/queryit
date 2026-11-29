import * as z from 'zod';

/**
 * Application-level error codes.
 */
export const errorCodeSchema = z.enum([
	'VALIDATION_ERROR',
	'UNAUTHORIZED',
	'NOT_FOUND',
	'CONFLICT',
	'QUERY_CANCELLED',
	'SERVER_BUSY',
	'TOO_MANY_REQUESTS',
	'SPARQL_ENDPOINT_ERROR',
	'INTERNAL_ERROR',
]);

export type ErrorCode = z.infer<typeof errorCodeSchema>;

export const errorDetailsSchema = z.record(z.string(), z.array(z.string()).optional());

export type ErrorDetails = z.infer<typeof errorDetailsSchema>;

/**
 * Standard JSON payload returned by `/api/*` endpoints on error.
 */
export const apiErrorResponseSchema = z.object({
	code: errorCodeSchema,
	message: z.string(),
	details: errorDetailsSchema.optional(),
});

export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>;
