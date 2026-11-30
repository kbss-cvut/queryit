import { AppError } from '@queryit/server/errors/AppError';

export class QueryCancelledError extends AppError {
	public constructor(message = 'Query execution was cancelled or timed out') {
		super(499, 'QUERY_CANCELLED', message);
	}
}
