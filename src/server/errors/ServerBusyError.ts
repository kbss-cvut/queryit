import { AppError } from '@queryit/server/errors/AppError';

export class ServerBusyError extends AppError {
	public constructor(message = 'Repository is currently busy processing other queries') {
		super(503, 'SERVER_BUSY', message);
	}
}
