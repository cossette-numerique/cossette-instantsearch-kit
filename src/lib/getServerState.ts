import { getInitialResults, waitForResults } from 'instantsearch.js/es/lib/server';
import { render } from 'svelte/server';

import {
	SERVER_CONTEXT_KEY,
	popServerContext,
	pushServerContext,
	registerServerSearch,
	takeServerSearch,
	type InstantSearchServerContextValue
} from './context/serverContext.js';
import type { InstantSearchServerState } from './types.js';

export type { InstantSearchServerContextValue } from './context/serverContext.js';
export { getServerContext, setServerContext } from './context/serverContext.js';

/**
 * Renders a Svelte page/component on the server, waits for InstantSearch
 * results, and returns serializable initial results for hydration.
 *
 * Mirrors react-instantsearch-core `getServerState`.
 *
 * @example
 * ```ts
 * // +page.server.ts
 * import { getServerState } from 'svelte-instantsearch';
 * import Search from './Search.svelte';
 *
 * export const load = ({ url }) => getServerState(Search, url);
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getServerState(
	component: any,
	serverUrl: URL
): Promise<InstantSearchServerState> {
	// Clear any leftover ref from a previous failed render.
	takeServerSearch();

	const serverContext: InstantSearchServerContextValue = {
		notifyServer: registerServerSearch,
		serverUrl
	};

	pushServerContext(serverContext);
	try {
		render(component, {
			props: {},
			context: new Map([[SERVER_CONTEXT_KEY, serverContext]])
		});
	} finally {
		popServerContext();
	}

	// Wait a macrotask so child widgets finish mounting and schedule their search.
	await new Promise((resolve) => setTimeout(resolve, 0));

	const search = takeServerSearch();

	if (!search) {
		throw new Error(
			"Unable to retrieve InstantSearch's server state in `getServerState()`. Did you mount <InstantSearch> or <InstantSearchKit>?"
		);
	}

	await waitForResults(search);
	const initialResults = getInitialResults(search.mainIndex);
	search.dispose();

	return { initialResults };
}
