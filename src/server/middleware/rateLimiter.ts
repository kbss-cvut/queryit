import { TooManyRequestsError } from '@query-it/server/errors/TooManyRequestsError';
import type { RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';

export interface RateLimiterOptions {
	/** Time window in milliseconds before hit counts reset. */
	windowMs: number;
	/** Maximum number of requests allowed per IP within `windowMs`. */
	limit: number;
	/** Policy identifier exposed in the `RateLimit-Policy` header. */
	identifier: string;
	/** Error message returned when the limit is exceeded. */
	message: string;
}

/**
 * Creates an IP-based rate-limiting middleware configured with IETF draft-8
 * headers that forwards limit violations to the global error handler.
 */
export function createRateLimiter(options: RateLimiterOptions): RequestHandler {
	return rateLimit({
		windowMs: options.windowMs,
		limit: options.limit,
		identifier: options.identifier,
		standardHeaders: 'draft-8',
		legacyHeaders: false,
		handler: (_req, _res, next) => {
			next(new TooManyRequestsError(options.message));
		},
	});
}
