import * as z from 'zod';

export const queryIdParamSchema = z.object({
	id: z.uuid(),
});

export const createQuerySchema = z.object({
	name: z.string().trim().min(1).max(200),
	description: z.string().trim().max(2000).nullable().optional(),
	sparqlQuery: z.string().trim().min(1),
});

export const updateQuerySchema = createQuerySchema
	.partial()
	.refine((data) => Object.keys(data).length > 0, {
		message: 'At least one field must be provided for update',
	});

export type CreateQueryDto = z.infer<typeof createQuerySchema>;
export type UpdateQueryDto = z.infer<typeof updateQuerySchema>;

export interface QueryResponseDto {
	id: string;
	name: string;
	description: string | null;
	sparqlQuery: string;
	authorId: string | null;
	createdAt: string;
	updatedAt: string;
}
