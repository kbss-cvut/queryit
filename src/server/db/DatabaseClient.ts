import fs from 'node:fs';
import path from 'node:path';
import * as schema from '@query-it/server/db/schema';
import Database, { type Database as SqliteDriver } from 'better-sqlite3';
import { type BetterSQLite3Database, drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';

export type AppDatabase = BetterSQLite3Database<typeof schema>;

export class DatabaseClient {
	private driver: SqliteDriver | null = null;
	private db: AppDatabase | null = null;

	constructor(private readonly dbPath: string) {}

	public connect(): void {
		if (this.driver) {
			return;
		}

		if (this.dbPath !== ':memory:') {
			const dir = path.dirname(path.resolve(this.dbPath));
			if (!fs.existsSync(dir)) {
				fs.mkdirSync(dir, { recursive: true });
			}
		}

		this.driver = new Database(this.dbPath);

		this.driver.pragma('journal_mode = WAL');
		this.driver.pragma('foreign_keys = ON');
		this.driver.pragma('busy_timeout = 5000');

		this.db = drizzle({ client: this.driver, schema });
	}

	public runMigrations(migrationsFolder = './drizzle'): void {
		const resolvedPath = path.resolve(migrationsFolder);
		if (!fs.existsSync(resolvedPath)) {
			return;
		}
		const db = this.getInstance();
		migrate(db, { migrationsFolder: resolvedPath });
	}

	public getInstance(): AppDatabase {
		if (!this.db) {
			throw new Error('DatabaseClient is not connected. Call connect() first.');
		}
		return this.db;
	}

	public close(): void {
		if (this.driver) {
			this.driver.close();
			this.driver = null;
			this.db = null;
		}
	}
}
