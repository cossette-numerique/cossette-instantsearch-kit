import { getInitialResults, waitForResults } from 'instantsearch.js/es/lib/server';
import { render } from 'svelte/server';

import {
	beginServerSearchCollection,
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
 *
 * `props` are passed to the component for this server pass. Pass the same
 * values the page gives it, or the server results will not match the client render.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getServerState(
	component: any,
	serverUrl: URL,
	props: Record<string, unknown> = {}
): Promise<InstantSearchServerState> {
	const serverContext: InstantSearchServerContextValue = {
		notifyServer: registerServerSearch,
		serverUrl
	};

	beginServerSearchCollection();
	pushServerContext(serverContext);
	try {
		// Svelte 5 `render()` is lazy: the tree only executes when `.body` is read.
		void render(ServerStateRoot, {
			props: {
				component,
				props
			}
		}).body;
	} catch (error) {
		takeServerSearch();
		throw error;
	} finally {
		popServerContext();
	}

	// Capture immediately after render — before any await — so concurrent
	// getServerState calls cannot steal this slot from the global stack.
	const search = takeServerSearch();
	if (!search) {
		throw new Error(
			"Unable to retrieve InstantSearch's server state in `getServerState()`. Did you mount <InstantSearch> or <InstantSearchKit>? Pass a regular component (not +page.svelte) to getServerState."
		);
	}

	// Wait a macrotask so InstantSearch finishes scheduling (mirrors react-instantsearch).
	await new Promise<void>((resolve) => {
		setTimeout(resolve, 0);
	});

	try {
		const requestParamsList = await waitForResults(search);
		const initialResults = getInitialResults(search.mainIndex, requestParamsList);
		search.dispose();
		return { initialResults };
	} catch (error) {
		search.dispose();
		throw error;
	}
}
