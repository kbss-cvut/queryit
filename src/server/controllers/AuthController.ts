import type { Controller } from '@query-it/server/controllers/Controller';
import type { AuthService } from '@query-it/server/services/AuthService';
import { loginSchema, type UserResponseDto } from '@query-it/shared/schemas/auth.schema';
import { type CookieOptions, type Request, type Response, Router } from 'express';

export const AUTH_COOKIE_NAME = 'query_it_token';

/**
 * REST controller managing user authentication sessions via HttpOnly JWT cookies.
 *
 * Mounted at `/api/auth`.
 */
export class AuthController implements Controller {
	public readonly path = '/api/auth';
	public readonly router = Router();
	private readonly baseCookieOptions: CookieOptions;

	public constructor(
		private readonly authService: AuthService,
		private readonly cookieMaxAgeMs: number,
		isProduction: boolean
	) {
		this.baseCookieOptions = {
			httpOnly: true,
			secure: isProduction,
			sameSite: 'lax',
			path: '/api',
		};
		this.initializeRoutes();
	}

	private initializeRoutes(): void {
		this.router.post('/login', this.login);
		this.router.post('/logout', this.logout);
	}

	/**
	 * `POST /api/auth/login`
	 *
	 * Authenticates a power user, sets an HttpOnly JWT session cookie,
	 * and returns the user's public profile.
	 */
	private login = async (req: Request, res: Response<UserResponseDto>): Promise<void> => {
		const dto = loginSchema.parse(req.body);
		const { token, user } = await this.authService.login(dto);

		res.cookie(AUTH_COOKIE_NAME, token, {
			...this.baseCookieOptions,
			maxAge: this.cookieMaxAgeMs,
		});
		res.json(user);
	};

	/**
	 * `POST /api/auth/logout`
	 *
	 * Clears the HttpOnly authentication cookie.
	 */
	private logout = (_req: Request, res: Response<void>): void => {
		res.clearCookie(AUTH_COOKIE_NAME, this.baseCookieOptions);
		res.status(204).send();
	};
}
