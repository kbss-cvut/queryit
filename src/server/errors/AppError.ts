import type {
	ApiErrorResponse,
	ErrorCode,
	ErrorDetails,
} from '@query-it/shared/schemas/error.schema';

export abstract class AppError extends Error {
	protected constructor(
		public readonly statusCode: number,
		public readonly code: ErrorCode,
		message: string,
		public readonly details?: ErrorDetails
	) {
		super(message);
		this.name = new.target.name;
		Object.setPrototypeOf(this, new.target.prototype);
	}

	public toJSON(): ApiErrorResponse {
		return {
			code: this.code,
			message: this.message,
			...(this.details && { details: this.details }),
		};
	}
}
