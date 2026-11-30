import { AppError } from '@queryit/server/errors/AppError';

export class NotFoundError extends AppError {
	public constructor(message = 'Resource not found') {
		super(404, 'NOT_FOUND', message);
	}
}
