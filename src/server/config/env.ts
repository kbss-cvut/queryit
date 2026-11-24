import * as z from 'zod';

const envSchema = z.object({
	HOST: z.string().trim().min(1).default('0.0.0.0'),
	PORT: z.coerce.number().int().min(1).max(65535).default(3000),
	DB_PATH: z.string().trim().min(1).default('./data/query-it.db'),
	SPARQL_ENDPOINT: z.url(),
	SPARQL_AUTH_HEADER: z
		.string()
		.trim()
		.transform((val) => val || undefined)
		.optional(),
	QUERY_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
	QUERY_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(20),
	LOGIN_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
	LOGIN_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(10),
	NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
	JWT_SECRET: z.string().min(32),
	JWT_EXPIRES_IN_SECONDS: z.coerce.number().int().positive().default(86_400),
	DEFAULT_ADMIN_USERNAME: z
		.string()
		.trim()
		.transform((val) => val || undefined)
		.optional(),
	DEFAULT_ADMIN_PASSWORD: z
		.string()
		.transform((val) => val || undefined)
		.optional(),
});

export type EnvConfig = z.infer<typeof envSchema>;

function loadEnv(): EnvConfig {
	const result = envSchema.safeParse(process.env);
	if (!result.success) {
		const errors = z.flattenError(result.error).fieldErrors;
		throw new Error(`Invalid environment configuration:\n${JSON.stringify(errors, null, 2)}`);
	}
	return result.data;
}

/**
 * Validated runtime environment configuration loaded from `process.env`.
 * Throws at startup if required variables are missing or malformed.
 */
export const env: EnvConfig = loadEnv();
