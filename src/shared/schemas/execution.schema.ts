import * as z from 'zod';

export const executeQuerySchema = z.object({
	executionId: z.uuid().optional(),
});

export const executionIdParamSchema = z.object({
	executionId: z.uuid(),
});

export type ExecuteQueryDto = z.infer<typeof executeQuerySchema>;

export const sparqlBindingValueSchema = z.object({
	type: z.enum(['uri', 'literal', 'bnode']),
	value: z.string(),
	'xml:lang': z.string().optional(),
	datatype: z.string().optional(),
});

export const sparqlSelectResultsSchema = z.object({
	head: z.object({
		vars: z.array(z.string()),
	}),
	results: z.object({
		bindings: z.array(z.record(z.string(), sparqlBindingValueSchema.optional())),
	}),
});

export const sparqlAskResultsSchema = z.object({
	head: z.record(z.string(), z.unknown()),
	boolean: z.boolean(),
});

export const sparqlJsonResultsSchema = z.union([sparqlSelectResultsSchema, sparqlAskResultsSchema]);

export type SparqlBindingValue = z.infer<typeof sparqlBindingValueSchema>;
export type SparqlSelectResults = z.infer<typeof sparqlSelectResultsSchema>;
export type SparqlAskResults = z.infer<typeof sparqlAskResultsSchema>;
export type SparqlJsonResults = z.infer<typeof sparqlJsonResultsSchema>;
