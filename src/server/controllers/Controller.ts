import type { Router } from 'express';

/**
 * Each controller encapsulates an Express {@link Router} instance and defines
 * the base URL path prefix under which its routes are mounted by {@link App}.
 */
export interface Controller {
	/**
	 * Base URL path prefix for all routes handled by this controller
	 * (e.g., `'/api/queries'`).
	 */
	readonly path: string;

	/**
	 * Express router instance containing all endpoint bindings relative to {@link path}.
	 */
	readonly router: Router;
}
