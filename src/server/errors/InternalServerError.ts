import { AppError } from '@queryit/server/errors/AppError';

export class InternalServerError extends AppError {
	public constructor(message = 'Internal server error') {
		super(500, 'INTERNAL_ERROR', message);
	}
}
