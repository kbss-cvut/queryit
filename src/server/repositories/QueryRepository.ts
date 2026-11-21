import type { AppDatabase, DatabaseClient } from '@query-it/server/db/DatabaseClient';
import { type NewSavedQuery, type SavedQuery, savedQueries } from '@query-it/server/db/schema';
import { asc, eq } from 'drizzle-orm';

export class QueryRepository {
	public constructor(private readonly dbClient: DatabaseClient) {}

	private get db(): AppDatabase {
		return this.dbClient.getInstance();
	}

	public findAll(): SavedQuery[] {
		return this.db.select().from(savedQueries).orderBy(asc(savedQueries.name)).all();
	}

	public findById(id: string): SavedQuery | undefined {
		return this.db.select().from(savedQueries).where(eq(savedQueries.id, id)).get();
	}

	public create(data: NewSavedQuery): SavedQuery {
		return this.db.insert(savedQueries).values(data).returning().get();
	}

	public update(
		id: string,
		data: Partial<Pick<NewSavedQuery, 'name' | 'description' | 'sparqlQuery'>>
	): SavedQuery | undefined {
		return this.db.update(savedQueries).set(data).where(eq(savedQueries.id, id)).returning().get();
	}

	public delete(id: string): boolean {
		const result = this.db.delete(savedQueries).where(eq(savedQueries.id, id)).run();
		return result.changes > 0;
	}
}
