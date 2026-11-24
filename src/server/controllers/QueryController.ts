import type { Controller } from '@query-it/server/controllers/Controller';
import { getAuthenticatedUser } from '@query-it/server/middleware/requireAuth';
import type { QueryService } from '@query-it/server/services/QueryService';
import {
	executeQuerySchema,
	executionIdParamSchema,
	type SparqlJsonResults,
} from '@query-it/shared/schemas/execution.schema';
import {
	createQuerySchema,
	type QueryResponseDto,
	queryIdParamSchema,
	updateQuerySchema,
} from '@query-it/shared/schemas/query.schema';
import { type Request, type RequestHandler, type Response, Router } from 'express';

/** Route-level middleware dependencies for {@link QueryController}. */
export interface QueryControllerMiddleware {
	executionLimiter: RequestHandler;
	requireAuth: RequestHandler;
}

/**
 * REST controller managing the catalog of saved SPARQL queries.
 *
 * Mounted at `/api/queries`. Provides public read and execution endpoints,
 * as well as authenticated write endpoints for creating, updating, and
 * deleting saved queries.
 */
export class QueryController implements Controller {
	public readonly path = '/api/queries';
	public readonly router = Router();

	/**
	 * @param queryService - Business logic service for saved SPARQL queries.
	 * @param middleware - Execution rate-limiting and authentication middleware.
	 */
	public constructor(
		private readonly queryService: QueryService,
		private readonly middleware: QueryControllerMiddleware
	) {
		this.initializeRoutes();
	}

	/**
	 * Registers HTTP verb and relative path mappings on the underlying Express router.
	 */
	private initializeRoutes(): void {
		this.router.get('/', this.getAll);
		this.router.get('/:id', this.getById);
		this.router.post('/', this.middleware.requireAuth, this.create);
		this.router.post('/:id/execute', this.middleware.executionLimiter, this.execute);
		this.router.post('/executions/:executionId/cancel', this.cancelExecution);
		this.router.patch('/:id', this.middleware.requireAuth, this.update);
		this.router.delete('/:id', this.middleware.requireAuth, this.delete);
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
	 * @param req - Express request object containing `CreateQueryDto` in `req.body`.
	 * @param res - Express response object returning `201 Created` with the created `QueryResponseDto`.
	 * @throws {ZodError} If the request body fails schema validation (`400 Bad Request`).
	 * @throws {UnauthorizedError} If the request is not authenticated (`401 Unauthorized`).
	 */
	private create = (req: Request, res: Response<QueryResponseDto>): void => {
		const dto = createQuerySchema.parse(req.body);
		const { id: authorId } = getAuthenticatedUser(req);
		const created = this.queryService.createQuery(dto, authorId);
		res.status(201).json(created);
	};

	/**
	 * `POST /api/queries/:id/execute`
	 *
	 * Executes a saved SPARQL query against the configured SPARQL endpoint
	 * and returns the raw SPARQL JSON result set.
	 *
	 * @param req - Express request containing `:id` in `req.params` and an optional `{ executionId }` UUID in `req.body`.
	 * @param res - Express response returning `200 OK` with {@link SparqlJsonResults}.
	 * @throws {ZodError} If `:id` or `req.body` fails schema validation (`400 Bad Request`).
	 * @throws {NotFoundError} If no saved query exists with the given ID (`404 Not Found`).
	 * @throws {TooManyRequestsError} If the IP exceeds the execution rate limit (`429 Too Many Requests`).
	 * @throws {QueryCancelledError} If the execution is cancelled or times out (`499`).
	 * @throws {SparqlEndpointError} If the upstream SPARQL endpoint fails (`502 Bad Gateway`).
	 * @throws {ServerBusyError} If the concurrency limit is reached (`503 Service Unavailable`).
	 */
	private execute = async (req: Request, res: Response<SparqlJsonResults>): Promise<void> => {
		const { id } = queryIdParamSchema.parse(req.params);
		const { executionId } = executeQuerySchema.parse(req.body ?? {});
		const results = await this.queryService.executeQuery(id, executionId);
		res.json(results);
	};

	/**
	 * `POST /api/queries/executions/:executionId/cancel`
	 *
	 * Requests cancellation of an in-flight query execution by its client-supplied UUID.
	 *
	 * @param req - Express request containing `:executionId` in `req.params`.
	 * @param res - Express response returning `200 OK` with `{ cancelled: boolean }`.
	 * @throws {ZodError} If `:executionId` is not a valid UUID (`400 Bad Request`).
	 */
	private cancelExecution = (req: Request, res: Response<{ cancelled: boolean }>): void => {
		const { executionId } = executionIdParamSchema.parse(req.params);
		const cancelled = this.queryService.cancelExecution(executionId);
		res.json({ cancelled });
	};

	/**
	 * `PATCH /api/queries/:id`
	 *
	 * Updates an existing saved SPARQL query's metadata or query string.
	 *
	 * @param req - Express request object with `:id` in `req.params` and `UpdateQueryDto` in `req.body`.
	 * @param res - Express response object returning `200 OK` with the updated `QueryResponseDto`.
	 * @throws {ZodError} If `:id` or the request body fails validation (`400 Bad Request`).
	 * @throws {UnauthorizedError} If the request is not authenticated (`401 Unauthorized`).
	 * @throws {NotFoundError} If no query exists with the given ID (`404 Not Found`).
	 */
	private update = (req: Request, res: Response<QueryResponseDto>): void => {
		const { id } = queryIdParamSchema.parse(req.params);
		const dto = updateQuerySchema.parse(req.body);
		const updated = this.queryService.updateQuery(id, dto);
		res.json(updated);
	};

	/**
	 * `DELETE /api/queries/:id`
	 *
	 * Permanently removes a saved SPARQL query by its UUID.
	 *
	 * @param req - Express request object containing the `:id` route parameter.
	 * @param res - Express response object returning `204 No Content`.
	 * @throws {ZodError} If `:id` is not a valid UUID (`400 Bad Request`).
	 * @throws {UnauthorizedError} If the request is not authenticated (`401 Unauthorized`).
	 * @throws {NotFoundError} If no query exists with the given ID (`404 Not Found`).
	 */
	private delete = (req: Request, res: Response<void>): void => {
		const { id } = queryIdParamSchema.parse(req.params);
		this.queryService.deleteQuery(id);
		res.status(204).send();
	};
}
