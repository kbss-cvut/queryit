import type { SavedQuery } from '@query-it/server/db/schema';
import { NotFoundError } from '@query-it/server/errors/NotFoundError';
import type { QueryRepository } from '@query-it/server/repositories/QueryRepository';
import type { CreateQueryDto, UpdateQueryDto } from '@query-it/shared/schemas/query.schema';

export class QueryService {
	public constructor(private readonly queryRepository: QueryRepository) {}

	public getAllQueries(): SavedQuery[] {
		return this.queryRepository.findAll();
	}

	public getQueryById(id: string): SavedQuery {
		const query = this.queryRepository.findById(id);
		if (!query) {
			throw new NotFoundError(`Query with ID ${id} was not found`);
		}
		return query;
	}

	public createQuery(dto: CreateQueryDto, authorId?: string): SavedQuery {
		return this.queryRepository.create({
			name: dto.name,
			description: dto.description ?? null,
			sparqlQuery: dto.sparqlQuery,
			authorId: authorId ?? null,
		});
	}

	public updateQuery(id: string, dto: UpdateQueryDto): SavedQuery {
		const updated = this.queryRepository.update(id, dto);
		if (!updated) {
			throw new NotFoundError(`Query with ID ${id} was not found`);
		}
		return updated;
	}

	public deleteQuery(id: string): void {
		const deleted = this.queryRepository.delete(id);
		if (!deleted) {
			throw new NotFoundError(`Query with ID ${id} was not found`);
		}
	}
}
