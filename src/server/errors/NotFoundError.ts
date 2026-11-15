import { AppError } from '@query-it/server/errors/AppError';

export class NotFoundError extends AppError {
	constructor(message = 'Resource not found') {
		super(404, 'NOT_FOUND', message);
	}
}
