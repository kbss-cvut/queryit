export type ErrorCode =
	| 'VALIDATION_ERROR'
	| 'UNAUTHORIZED'
	| 'NOT_FOUND'
	| 'CONFLICT'
	| 'QUERY_CANCELLED'
	| 'SERVER_BUSY'
	| 'TOO_MANY_REQUESTS'
	| 'SPARQL_ENDPOINT_ERROR'
	| 'INTERNAL_ERROR';

export abstract class AppError extends Error {
	protected constructor(
		public readonly statusCode: number,
		public readonly code: ErrorCode,
		message: string,
		public readonly details?: Record<string, string[] | undefined>
	) {
		super(message);
		this.name = new.target.name;
		Object.setPrototypeOf(this, new.target.prototype);
	}

	public toJSON(): Record<string, unknown> {
		return {
			code: this.code,
			message: this.message,
			...(this.details && { details: this.details }),
		};
	}
}
