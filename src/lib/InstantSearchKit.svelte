<script lang="ts">
	import type { SearchClient } from 'instantsearch.js';
	import type { InstantSearchOptions } from 'instantsearch.js';
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';

	import InstantSearch from './InstantSearch.svelte';
	import InstantSearchSSRProvider from './InstantSearchSSRProvider.svelte';
	import { getServerContext, isCollectingServerSearch } from './context/serverContext.js';
	import type { InstantSearchKitRouting } from './createSvelteKitRouter.js';
	import type { InstantSearchServerState } from './types.js';

	/**
	 * Drop-in InstantSearch root for SvelteKit with SSR hydration + Kit routing.
	 * Equivalent of InstantSearchNext from react-instantsearch-nextjs.
	 *
	 * Pair with `getServerState` in `+page.server.ts` (or pass `serverState` directly).
	 */
	type Props = Omit<InstantSearchOptions, 'searchFunction' | 'insightsClient' | 'routing'> & {
		indexName: string;
		searchClient: SearchClient;
		routing?: boolean | InstantSearchKitRouting;
		/** Explicit SSR payload; defaults to `page.data` from getServerState */
		serverState?: InstantSearchServerState;
		children?: Snippet;
	};

	let {
		indexName,
		searchClient,
		routing = true,
		serverState,
		stalledSearchDelay,
		onStateChange,
		initialUiState,
		insights,
		numberLocale,
		future,
		children
	}: Props = $props();

	// During getServerState(), `$app/state` page.data is unavailable (throws).
	const collectingServerState =
		Boolean(getServerContext()) || isCollectingServerSearch();

	function readPageServerState(): Partial<InstantSearchServerState> | undefined {
		try {
			return page.data as Partial<InstantSearchServerState>;
		} catch {
			// Outside Kit page rendering (e.g. getServerState via svelte/server render).
			return undefined;
		}
	}

	const resolvedServerState = $derived.by(() => {
		if (serverState) return serverState;
		if (collectingServerState) return undefined;
		return readPageServerState();
	});
</script>

<InstantSearchSSRProvider initialResults={resolvedServerState?.initialResults}>
	<InstantSearch
		{indexName}
		{searchClient}
		{routing}
		{stalledSearchDelay}
		{onStateChange}
		{initialUiState}
		{insights}
		{numberLocale}
		{future}
	>
		{@render children?.()}
	</InstantSearch>
</InstantSearchSSRProvider>
