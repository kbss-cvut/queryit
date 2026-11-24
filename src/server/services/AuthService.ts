import { randomBytes } from 'node:crypto';
import type { User } from '@query-it/server/db/schema';
import { ConflictError } from '@query-it/server/errors/ConflictError';
import { UnauthorizedError } from '@query-it/server/errors/UnauthorizedError';
import type { UserRepository } from '@query-it/server/repositories/UserRepository';
import {
	type CreateUserDto,
	createUserSchema,
	type LoginDto,
	type UserResponseDto,
} from '@query-it/shared/schemas/auth.schema';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import * as z from 'zod';

const authTokenPayloadSchema = z.object({
	sub: z.uuid(),
	username: z.string().min(1),
});

export interface AuthenticatedUser {
	id: string;
	username: string;
}

export interface LoginResult {
	token: string;
	user: UserResponseDto;
}

/**
 * Handles password hashing, credential verification, JWT issuance/validation,
 * and first-boot default user seeding.
 */
export class AuthService {
	private dummyHashPromise: Promise<string> | null = null;

	public constructor(
		private readonly userRepository: UserRepository,
		private readonly jwtSecret: string,
		private readonly jwtExpiresInSeconds: number
	) {}

	/**
	 * Verifies username and password credentials and issues a signed JWT.
	 *
	 * @throws {UnauthorizedError} If the user does not exist or the password does not match.
	 */
	public async login(dto: LoginDto): Promise<LoginResult> {
		const user = this.userRepository.findByUsername(dto.username);
		const hashToCheck = user ? user.passwordHash : await this.getDummyHash();
		const passwordMatches = await argon2.verify(hashToCheck, dto.password);

		if (!user || !passwordMatches) {
			throw new UnauthorizedError('Invalid username or password');
		}

		const token = jwt.sign({ username: user.username }, this.jwtSecret, {
			algorithm: 'HS256',
			subject: user.id,
			expiresIn: this.jwtExpiresInSeconds,
		});

		return {
			token,
			user: this.toDto(user),
		};
	}

	/**
	 * Verifies a JWT string and returns the authenticated user claims.
	 *
	 * @throws {UnauthorizedError} If the token is invalid, expired, or malformed.
	 */
	public verifyToken(token: string): AuthenticatedUser {
		try {
			const decoded: unknown = jwt.verify(token, this.jwtSecret, {
				algorithms: ['HS256'],
			});
			const parsed = authTokenPayloadSchema.safeParse(decoded);
			if (!parsed.success) {
				throw new UnauthorizedError('Invalid authentication token');
			}
			return {
				id: parsed.data.sub,
				username: parsed.data.username,
			};
		} catch (err: unknown) {
			if (err instanceof UnauthorizedError) {
				throw err;
			}
			throw new UnauthorizedError('Invalid or expired authentication token');
		}
	}

	/**
	 * Hashes a plaintext password with Argon2id and creates a new power-user account.
	 *
	 * @throws {ConflictError} If the username is already taken.
	 */
	public async createUser(dto: CreateUserDto): Promise<UserResponseDto> {
		if (this.userRepository.findByUsername(dto.username)) {
			throw new ConflictError(`Username "${dto.username}" is already taken`);
		}

		const passwordHash = await argon2.hash(dto.password);
		const created = this.userRepository.create({
			username: dto.username,
			passwordHash,
		});
		return this.toDto(created);
	}

	/**
	 * Seeds a default power user from environment credentials when the `users` table is empty.
	 */
	public async seedDefaultUserIfEmpty(username?: string, password?: string): Promise<void> {
		if (this.userRepository.count() > 0) {
			return;
		}

		if (!username || !password) {
			console.warn(
				'No users exist in the database and DEFAULT_ADMIN_USERNAME / DEFAULT_ADMIN_PASSWORD are not set.'
			);
			return;
		}

		const dto = createUserSchema.parse({ username, password });
		const created = await this.createUser(dto);
		console.log(`Seeded default user "${created.username}" (${created.id})`);
	}

	/**
	 * Lazily generates and caches a random Argon2id hash so login attempts for
	 * non-existent usernames spend the same verification time as valid ones.
	 */
	private getDummyHash(): Promise<string> {
		if (!this.dummyHashPromise) {
			this.dummyHashPromise = argon2.hash(randomBytes(32).toString('hex'));
		}
		return this.dummyHashPromise;
	}

	private toDto(entity: User): UserResponseDto {
		return {
			id: entity.id,
			username: entity.username,
			createdAt: entity.createdAt,
		};
	}
}
