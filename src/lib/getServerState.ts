import { getInitialResults, waitForResults } from 'instantsearch.js/es/lib/server';
import { render } from 'svelte/server';

import {
	popServerContext,
	pushServerContext,
	registerServerSearch,
	takeServerSearch,
	type InstantSearchServerContextValue
} from './context/serverContext.js';
import ServerStateRoot from './ServerStateRoot.svelte';
import type { InstantSearchServerState } from './types.js';

export type { InstantSearchServerContextValue } from './context/serverContext.js';
export { getServerContext, setServerContext } from './context/serverContext.js';

/**
 * Renders a Svelte component on the server, waits for InstantSearch
 * results, and returns serializable initial results for hydration.
 *
 * Pass a regular component (e.g. `Search.svelte`), not `+page.svelte`.
 *
 * @example
 * ```ts
 * // +page.server.ts
 * import { getServerState } from 'cossette-instantsearch-kit';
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
		render(ServerStateRoot, {
			props: {
				serverContext,
				component
			}
		});
	} finally {
		popServerContext();
	}

	// Wait a macrotask so child widgets finish mounting and schedule their search.
	await new Promise((resolve) => setTimeout(resolve, 0));

	const search = takeServerSearch();

	if (!search) {
		throw new Error(
			"Unable to retrieve InstantSearch's server state in `getServerState()`. Did you mount <InstantSearch> or <InstantSearchKit>? Pass a regular component (not +page.svelte) to getServerState."
		);
	}

	await waitForResults(search);
	const initialResults = getInitialResults(search.mainIndex);
	search.dispose();

	return { initialResults };
}
