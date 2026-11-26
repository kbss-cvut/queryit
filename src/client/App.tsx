import { BrowserRouter, Route, Routes } from 'react-router';

/**
 * Root client application component.
 */
export function App() {
	return (
		<BrowserRouter>
			<Routes>
				<Route path="/" element={<main className="p-4">query-it</main>} />
			</Routes>
		</BrowserRouter>
	);
}
