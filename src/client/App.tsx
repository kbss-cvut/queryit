import { QueryCatalogPage } from '@query-it/client/pages/QueryCatalogPage';
import { QueryDetailPage } from '@query-it/client/pages/QueryDetailPage';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

/**
 * Root client application component.
 */
export function App() {
	return (
		<BrowserRouter>
			<Routes>
				<Route path="/" element={<QueryCatalogPage />} />
				<Route path="/queries/:id" element={<QueryDetailPage />} />
				<Route path="*" element={<Navigate to="/" replace />} />
			</Routes>
		</BrowserRouter>
	);
}
