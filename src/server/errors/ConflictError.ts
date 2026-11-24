import { AppError } from '@query-it/server/errors/AppError';

export class ConflictError extends AppError {
	public constructor(message = 'Resource already exists') {
		super(409, 'CONFLICT', message);
	}
}
