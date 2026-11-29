import { AppError } from '@query-it/server/errors/AppError';

export class UnauthorizedError extends AppError {
	public constructor(message = 'Authentication required') {
		super(401, 'UNAUTHORIZED', message);
	}
}
