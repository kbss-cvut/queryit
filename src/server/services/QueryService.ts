import type { SparqlClient } from '@query-it/server/clients/SparqlClient';
import type { SavedQuery } from '@query-it/server/db/schema';
import { NotFoundError } from '@query-it/server/errors/NotFoundError';
import type { QueryRepository } from '@query-it/server/repositories/QueryRepository';
import type { SparqlJsonResults } from '@query-it/shared/schemas/execution.schema';
import type {
	CreateQueryDto,
	QueryResponseDto,
	UpdateQueryDto,
} from '@query-it/shared/schemas/query.schema';

export class QueryService {
	public constructor(
		private readonly queryRepository: QueryRepository,
		private readonly sparqlClient: SparqlClient
	) {}

	public getAllQueries(): QueryResponseDto[] {
		return this.queryRepository.findAll().map((query) => this.toDto(query));
	}

	public getQueryById(id: string): QueryResponseDto {
		const query = this.queryRepository.findById(id);
		if (!query) {
			throw new NotFoundError(`Query with ID ${id} was not found`);
		}
		return this.toDto(query);
	}

	public createQuery(dto: CreateQueryDto, authorId?: string): QueryResponseDto {
		return this.toDto(
			this.queryRepository.create({
				name: dto.name,
				description: dto.description ?? null,
				sparqlQuery: dto.sparqlQuery,
				authorId: authorId ?? null,
			})
		);
	}

	public updateQuery(id: string, dto: UpdateQueryDto): QueryResponseDto {
		const updated = this.queryRepository.update(id, dto);
		if (!updated) {
			throw new NotFoundError(`Query with ID ${id} was not found`);
		}
		return this.toDto(updated);
	}

	public deleteQuery(id: string): void {
		const deleted = this.queryRepository.delete(id);
		if (!deleted) {
			throw new NotFoundError(`Query with ID ${id} was not found`);
		}
	}

	public async executeQuery(id: string, executionId?: string): Promise<SparqlJsonResults> {
		const query = this.queryRepository.findById(id);
		if (!query) {
			throw new NotFoundError(`Query with ID ${id} was not found`);
		}

		return this.sparqlClient.executeQuery(query.sparqlQuery, executionId);
	}

	public cancelExecution(executionId: string): boolean {
		return this.sparqlClient.cancelExecution(executionId);
	}

	private toDto(entity: SavedQuery): QueryResponseDto {
		return {
			id: entity.id,
			name: entity.name,
			description: entity.description,
			sparqlQuery: entity.sparqlQuery,
			authorId: entity.authorId,
			createdAt: entity.createdAt,
			updatedAt: entity.updatedAt,
		};
	}
}
