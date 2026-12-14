import { ApiError } from '@queryit/client/api/client';
import { queriesApi } from '@queryit/client/api/queriesApi';
import type { SparqlJsonResults } from '@queryit/shared/schemas/execution.schema';
import { useMutation } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';

interface ActiveExecution {
	executionId: string;
	abortController: AbortController;
}

interface ExecuteMutationVariables {
	queryId: string;
	executionId: string;
	abortController: AbortController;
	startedAt: number;
}

export interface ExecutionState {
	results: SparqlJsonResults | null;
	error: Error | null;
	isRunning: boolean;
	wasCancelled: boolean;
	startedAt: number | null;
	durationMs: number | null;
	run: (queryId: string) => void;
	cancel: () => void;
}

/**
 * Manages single-query SPARQL execution, execution timing, and cooperative
 * client + server cancellation via TanStack Query `useMutation`.
 */
export function useExecuteQuery(): ExecutionState {
	const activeRef = useRef<ActiveExecution | null>(null);
	const [durationMs, setDurationMs] = useState<number | null>(null);

	const {
		mutate,
		data,
		error: mutationError,
		isPending,
		isSuccess,
		variables,
	} = useMutation<SparqlJsonResults, Error, ExecuteMutationVariables>({
		mutationFn: async ({ queryId, executionId, abortController }) => {
			try {
				return await queriesApi.execute(queryId, executionId, abortController.signal);
			} catch (err: unknown) {
				if (abortController.signal.aborted) {
					throw new ApiError(499, 'QUERY_CANCELLED', 'Query execution was cancelled');
				}
				throw err;
			}
		},
		onSettled: (_data, _error, { executionId, startedAt }) => {
			if (activeRef.current?.executionId === executionId) {
				activeRef.current = null;
			}
			setDurationMs(performance.now() - startedAt);
		},
	});

	const run = useCallback(
		(queryId: string) => {
			if (activeRef.current || isPending) {
				return;
			}

			const executionId = crypto.randomUUID();
			const abortController = new AbortController();

			activeRef.current = { executionId, abortController };
			setDurationMs(null);
			mutate({ queryId, executionId, abortController, startedAt: performance.now() });
		},
		[isPending, mutate]
	);

	const cancel = useCallback(() => {
		const active = activeRef.current;
		if (!active) {
			return;
		}
		activeRef.current = null;
		active.abortController.abort();
		void queriesApi.cancelExecution(active.executionId).catch(() => {});
	}, []);

	useEffect(() => {
		return () => {
			cancel();
		};
	}, [cancel]);

	const wasCancelled =
		mutationError instanceof ApiError && mutationError.code === 'QUERY_CANCELLED';
	const error = mutationError && !wasCancelled ? mutationError : null;

	return {
		results: isSuccess ? data : null,
		error,
		isRunning: isPending,
		wasCancelled,
		startedAt: isPending ? (variables?.startedAt ?? null) : null,
		durationMs,
		run,
		cancel,
	};
}
