import { AppError } from '@query-it/server/errors/AppError';
import * as z from 'zod';

export class ValidationError extends AppError {
	public constructor(
		details?: Record<string, string[] | undefined>,
		message = 'Request validation failed'
	) {
		super(400, 'VALIDATION_ERROR', message, details);
	}

	public static fromZodError(err: z.ZodError): ValidationError {
		return new ValidationError(z.flattenError(err).fieldErrors);
	}
}
