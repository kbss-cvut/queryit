import type { Controller } from '@query-it/server/controllers/Controller';
import { getAuthenticatedUser } from '@query-it/server/middleware/requireAuth';
import type { AuthService } from '@query-it/server/services/AuthService';
import { loginSchema, type UserResponseDto } from '@query-it/shared/schemas/auth.schema';
import {
	type CookieOptions,
	type Request,
	type RequestHandler,
	type Response,
	Router,
} from 'express';

export const AUTH_COOKIE_NAME = 'query_it_token';

/** Configuration and middleware dependencies for {@link AuthController}. */
export interface AuthControllerOptions {
	authService: AuthService;
	cookieMaxAgeMs: number;
	isProduction: boolean;
	requireAuth: RequestHandler;
	loginLimiter: RequestHandler;
}

/**
 * REST controller managing user authentication sessions via HttpOnly JWT cookies.
 *
 * Mounted at `/api/auth`.
 */
export class AuthController implements Controller {
	public readonly path = '/api/auth';
	public readonly router = Router();
	private readonly authService: AuthService;
	private readonly cookieMaxAgeMs: number;
	private readonly requireAuth: RequestHandler;
	private readonly loginLimiter: RequestHandler;
	private readonly baseCookieOptions: CookieOptions;

	public constructor(options: AuthControllerOptions) {
		this.authService = options.authService;
		this.cookieMaxAgeMs = options.cookieMaxAgeMs;
		this.requireAuth = options.requireAuth;
		this.loginLimiter = options.loginLimiter;
		this.baseCookieOptions = {
			httpOnly: true,
			secure: options.isProduction,
			sameSite: 'lax',
			path: '/api',
		};
		this.initializeRoutes();
	}

	private initializeRoutes(): void {
		this.router.post('/login', this.loginLimiter, this.login);
		this.router.post('/logout', this.logout);
		this.router.get('/me', this.requireAuth, this.me);
	}

	/**
	 * `POST /api/auth/login`
	 *
	 * Authenticates a power user, sets an HttpOnly JWT session cookie,
	 * and returns the user's public profile.
	 *
	 * @throws {ZodError} If the request body fails schema validation (`400 Bad Request`).
	 * @throws {UnauthorizedError} If the credentials are invalid (`401 Unauthorized`).
	 * @throws {TooManyRequestsError} If the IP exceeds the login rate limit (`429 Too Many Requests`).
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

	/**
	 * `GET /api/auth/me`
	 *
	 * Returns the currently authenticated user's profile.
	 *
	 * @throws {UnauthorizedError} If the request has no valid session cookie (`401 Unauthorized`).
	 */
	private me = (req: Request, res: Response<UserResponseDto>): void => {
		res.json(getAuthenticatedUser(req));
	};
}
