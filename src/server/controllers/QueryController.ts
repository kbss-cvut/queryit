import type { Controller } from '@query-it/server/controllers/Controller';
import type { QueryService } from '@query-it/server/services/QueryService';
import {
	createQuerySchema,
	type QueryResponseDto,
	queryIdParamSchema,
	updateQuerySchema,
} from '@query-it/shared/schemas/query.schema';
import { type Request, type Response, Router } from 'express';

/**
 * REST controller managing the catalog of saved SPARQL queries.
 *
 * Mounted at `/api/queries`. Provides public read endpoints for listing and
 * inspecting queries, as well as write endpoints for creating, updating,
 * and deleting saved queries.
 */
export class QueryController implements Controller {
	public readonly path = '/api/queries';
	public readonly router = Router();

	/**
	 * @param queryService - Business logic service for saved SPARQL queries.
	 */
	public constructor(private readonly queryService: QueryService) {
		this.initializeRoutes();
	}

	/**
	 * Registers HTTP verb and relative path mappings on the underlying Express router.
	 */
	private initializeRoutes(): void {
		this.router.get('/', this.getAll);
		this.router.get('/:id', this.getById);
		this.router.post('/', this.create);
		this.router.patch('/:id', this.update);
		this.router.delete('/:id', this.delete);
	}

	/**
	 * `GET /api/queries`
	 *
	 * Retrieves all saved SPARQL queries ordered alphabetically by name.
	 *
	 * @param _req - Express request object (unused).
	 * @param res - Express response object returning `200 OK` with `QueryResponseDto[]`.
	 */
	private getAll = (_req: Request, res: Response<QueryResponseDto[]>): void => {
		const queries = this.queryService.getAllQueries();
		res.json(queries);
	};

	/**
	 * `GET /api/queries/:id`
	 *
	 * Retrieves a single saved SPARQL query by its UUID.
	 *
	 * @param req - Express request object containing the `:id` route parameter.
	 * @param res - Express response object returning `200 OK` with `QueryResponseDto`.
	 * @throws {ZodError} If `:id` is not a valid UUID (`400 Bad Request`).
	 * @throws {NotFoundError} If no query exists with the given ID (`404 Not Found`).
	 */
	private getById = (req: Request, res: Response<QueryResponseDto>): void => {
		const { id } = queryIdParamSchema.parse(req.params);
		const query = this.queryService.getQueryById(id);
		res.json(query);
	};

	/**
	 * `POST /api/queries`
	 *
	 * Creates and persists a new SPARQL query definition.
	 *
	 * @param req - Express request object containing {@link CreateQueryDto} in `req.body`.
	 * @param res - Express response object returning `201 Created` with the created `QueryResponseDto`.
	 * @throws {ZodError} If the request body fails schema validation (`400 Bad Request`).
	 */
	private create = (req: Request, res: Response<QueryResponseDto>): void => {
		const dto = createQuerySchema.parse(req.body);
		const created = this.queryService.createQuery(dto);
		res.status(201).json(created);
	};

	/**
	 * `PATCH /api/queries/:id`
	 *
	 * Updates an existing saved SPARQL query's metadata or query string.
	 *
	 * @param req - Express request object with `:id` in `req.params` and {@link UpdateQueryDto} in `req.body`.
	 * @param res - Express response object returning `200 OK` with the updated `QueryResponseDto`.
	 * @throws {ZodError} If `:id` or the request body fails validation (`400 Bad Request`).
	 * @throws {NotFoundError} If no query exists with the given ID (`404 Not Found`).
	 */
	private update = (req: Request, res: Response<QueryResponseDto>): void => {
		const { id } = queryIdParamSchema.parse(req.params);
		const dto = updateQuerySchema.parse(req.body);
		const updated = this.queryService.updateQuery(id, dto);
		res.json(updated);
	};

	private delete = (req: Request, res: Response<void>): void => {
		const { id } = queryIdParamSchema.parse(req.params);
		this.queryService.deleteQuery(id);
		res.status(204).send();
	};
}
