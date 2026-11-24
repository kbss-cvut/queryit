import { UnauthorizedError } from '@query-it/server/errors/UnauthorizedError';
import type { AuthService } from '@query-it/server/services/AuthService';
import type { UserResponseDto } from '@query-it/shared/schemas/auth.schema';
import type { Request, RequestHandler } from 'express';

const requestUsers = new WeakMap<Request, UserResponseDto>();

/**
 * Creates Express middleware that verifies the JWT stored in the configured
 * HttpOnly cookie and associates the live user record with the request.
 */
export function createRequireAuth(authService: AuthService, cookieName: string): RequestHandler {
	return (req, _res, next) => {
		const token: unknown = req.cookies?.[cookieName];
		if (typeof token !== 'string' || token.length === 0) {
			throw new UnauthorizedError('Authentication required');
		}

		requestUsers.set(req, authService.verifyToken(token));
		next();
	};
}

/**
 * Returns the authenticated user attached to the request by {@link createRequireAuth}.
 *
 * @throws {UnauthorizedError} If the handler was invoked without a verified user.
 */
export function getAuthenticatedUser(req: Request): UserResponseDto {
	const user = requestUsers.get(req);
	if (!user) {
		throw new UnauthorizedError('Authentication required');
	}
	return user;
}
