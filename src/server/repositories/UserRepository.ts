import type { AppDatabase, DatabaseClient } from '@query-it/server/db/DatabaseClient';
import { type NewUser, type User, users } from '@query-it/server/db/schema';
import { count, eq } from 'drizzle-orm';

/**
 * Data-access layer for user accounts stored in database.
 */
export class UserRepository {
	public constructor(private readonly dbClient: DatabaseClient) {}

	private get db(): AppDatabase {
		return this.dbClient.getInstance();
	}

	/**
	 * Returns the total number of registered users.
	 */
	public count(): number {
		const row = this.db.select({ value: count() }).from(users).get();
		return row?.value ?? 0;
	}

	/**
	 * Finds a user by UUID primary key.
	 */
	public findById(id: string): User | undefined {
		return this.db.select().from(users).where(eq(users.id, id)).get();
	}

	/**
	 * Finds a user by exact username.
	 */
	public findByUsername(username: string): User | undefined {
		return this.db.select().from(users).where(eq(users.username, username)).get();
	}

	/**
	 * Inserts a new user record and returns the persisted row.
	 */
	public create(data: NewUser): User {
		return this.db.insert(users).values(data).returning().get();
	}
}
