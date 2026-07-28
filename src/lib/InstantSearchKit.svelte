<script lang="ts">
	import type { SearchClient } from 'instantsearch.js';
	import type { InstantSearchOptions } from 'instantsearch.js';
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';

	import InstantSearch from './InstantSearch.svelte';
	import InstantSearchSSRProvider from './InstantSearchSSRProvider.svelte';
	import { getServerContext } from './context/serverContext.js';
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

	// During getServerState(), avoid reading `$app/state` (not available in that render).
	const collectingServerState = Boolean(getServerContext());
	const resolvedServerState = $derived.by(() => {
		if (serverState) return serverState;
		if (collectingServerState) return undefined;
		return page.data as Partial<InstantSearchServerState>;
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
