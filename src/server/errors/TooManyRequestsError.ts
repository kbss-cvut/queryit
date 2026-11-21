import { AppError } from '@query-it/server/errors/AppError';

export class TooManyRequestsError extends AppError {
	public constructor(message = 'Too many requests, please try again later') {
		super(429, 'TOO_MANY_REQUESTS', message);
	}
}
