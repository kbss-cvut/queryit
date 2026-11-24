import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { env } from '@query-it/server/config/env';
import { DatabaseClient } from '@query-it/server/db/DatabaseClient';
import { UserRepository } from '@query-it/server/repositories/UserRepository';
import { AuthService } from '@query-it/server/services/AuthService';
import { createUserSchema } from '@query-it/shared/schemas/auth.schema';
import * as z from 'zod';

async function promptText(label: string): Promise<string> {
	const rl = createInterface({ input: process.stdin, output: process.stdout });
	try {
		return await rl.question(label);
	} finally {
		rl.close();
	}
}

/**
 * Prompts for sensitive input on stdin without echoing typed characters to stdout.
 */
async function promptSecret(label: string): Promise<string> {
	const output = new Writable({
		write(_chunk, _encoding, callback) {
			callback();
		},
	});

	const rl = createInterface({
		input: process.stdin,
		output,
		terminal: Boolean(process.stdin.isTTY),
	});

	try {
		process.stdout.write(label);
		const value = await rl.question('');
		process.stdout.write('\n');
		return value;
	} finally {
		rl.close();
	}
}

async function main(): Promise<void> {
	const usernameArg = process.argv[2];
	const username = usernameArg || (await promptText('Username: '));
	const password = await promptSecret('Password: ');
	const confirmPassword = await promptSecret('Confirm password: ');

	if (password !== confirmPassword) {
		console.error('Passwords do not match.');
		process.exit(1);
	}

	const dto = createUserSchema.parse({ username, password });

	const dbClient = new DatabaseClient(env.DB_PATH);
	dbClient.connect();

	try {
		dbClient.runMigrations();
		const userRepository = new UserRepository(dbClient);
		const authService = new AuthService(userRepository, env.JWT_SECRET, env.JWT_EXPIRES_IN_SECONDS);
		const user = await authService.createUser(dto);
		console.log(`Created user "${user.username}" (${user.id})`);
	} finally {
		dbClient.close();
	}
}

main().catch((err: unknown) => {
	if (err instanceof z.ZodError) {
		console.error('Invalid user input:', JSON.stringify(z.flattenError(err).fieldErrors, null, 2));
		process.exit(1);
	}
	console.error('Failed to create user:', err instanceof Error ? err.message : err);
	process.exit(1);
});
