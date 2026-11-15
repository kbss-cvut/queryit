import { AppError } from '@query-it/server/errors/AppError';

export class InternalServerError extends AppError {
	public constructor(message = 'Internal server error') {
		super(500, 'INTERNAL_ERROR', message);
	}
}
