import { AppError } from '@queryit/server/errors/AppError';

export class UnauthorizedError extends AppError {
	public constructor(message = 'Authentication required') {
		super(401, 'UNAUTHORIZED', message);
	}
}
