import { browser } from '$app/environment';
import { replaceState } from '$app/navigation';
import { page } from '$app/state';
import historyRouter from 'instantsearch.js/es/lib/routers/history';
import { singleIndex } from 'instantsearch.js/es/lib/stateMappings';
import type { RouterProps } from 'instantsearch.js/es/middlewares';
import type { BrowserHistoryArgs } from 'instantsearch.js/es/lib/routers/history';
import type { StateMapping, UiState } from 'instantsearch.js';
import { parse, stringify } from 'qs';

import type { InstantSearchServerContextValue } from './context/serverContext.js';

export type InstantSearchKitRouting<TUiState extends UiState = UiState, TRouteState = TUiState> = {
	router?: Partial<BrowserHistoryArgs<TRouteState>>;
	stateMapping?: StateMapping<TUiState, TRouteState>;
};

type CreateRouterArgs = {
	indexName: string;
	serverContext?: InstantSearchServerContextValue;
	routing?: boolean | InstantSearchKitRouting;
};

/**
 * Builds InstantSearch routing wired to SvelteKit navigation.
 * Mirrors react-instantsearch-nextjs history router integration.
 */
export function createSvelteKitRouting({
	indexName,
	serverContext,
	routing
}: CreateRouterArgs): RouterProps | undefined {
	if (!routing) return undefined;

	const userRouter = typeof routing === 'object' ? routing.router : undefined;
	const stateMapping =
		(typeof routing === 'object' && routing.stateMapping) ||
		(singleIndex(indexName) as unknown as StateMapping);

	if (!browser) {
		return {
			router: historyRouter({
				getLocation() {
					if (serverContext) {
						return new URL(serverContext.serverUrl) as unknown as Location;
					}
					// Normal Kit SSR after getServerState — use the request URL.
					return new URL(page.url) as unknown as Location;
				},
				...userRouter
			}),
			stateMapping
		};
	}

	let removePopstateListener: (() => void) | undefined;

	return {
		router: {
			read() {
				const url = new URL(window.location.href);
				return parse(url.search.slice(1)) as unknown as UiState;
			},
			write(routeState: UiState) {
				const url = new URL(window.location.href);
				url.search = stringify(routeState, { encode: true });
				replaceState(url.toString(), {
					algoliaState: routeState
				});
			},
			createURL(routeState: UiState) {
				const url = new URL(window.location.href);
				url.search = stringify(routeState, { encode: true });
				return url.toString();
			},
			onUpdate(callback: (routeState: UiState) => void) {
				const popstateHandler = (event: PopStateEvent) => {
					if (event.state?.algoliaState) {
						callback(event.state.algoliaState);
					}
				};
				window.addEventListener('popstate', popstateHandler);
				removePopstateListener = () => {
					window.removeEventListener('popstate', popstateHandler);
				};
				return removePopstateListener;
			},
			dispose() {
				removePopstateListener?.();
			},
			...userRouter
		} as RouterProps['router'],
		stateMapping
	};
}
