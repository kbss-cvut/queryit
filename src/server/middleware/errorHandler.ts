import { AppError } from '@queryit/server/errors/AppError';
import { InternalServerError } from '@queryit/server/errors/InternalServerError';
import { ValidationError } from '@queryit/server/errors/ValidationError';
import type { ErrorRequestHandler } from 'express';
import * as z from 'zod';

function normalizeError(err: unknown): AppError {
	if (err instanceof AppError) {
		return err;
	}
	if (err instanceof z.ZodError) {
		return ValidationError.fromZodError(err);
	}

	console.error('Unhandled error:', err);
	return new InternalServerError();
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
	const appError = normalizeError(err);
	res.status(appError.statusCode).json(appError);
};
