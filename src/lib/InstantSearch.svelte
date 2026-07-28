<script lang="ts">
	import type { SearchClient } from 'instantsearch.js';
	import type { InstantSearchOptions } from 'instantsearch.js';
	import InstantSearchClass from 'instantsearch.js/es/lib/InstantSearch';
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';

	import { setInstantSearchContext } from './context/instantSearchContext.js';
	import { setIndexContext } from './context/indexContext.js';
	import { getServerContext, registerServerSearch } from './context/serverContext.js';
	import { getSSRContext } from './context/ssrContext.js';
	import {
		createSvelteKitRouting,
		type InstantSearchKitRouting
	} from './createSvelteKitRouter.js';
	import { onDestroyClientSide } from './utils/onDestroyClientSide.js';
	import version from './version.js';

	type Props = Omit<InstantSearchOptions, 'searchFunction' | 'insightsClient' | 'routing'> & {
		indexName: string;
		searchClient: SearchClient;
		routing?: boolean | InstantSearchKitRouting;
		children?: Snippet;
	};

	let {
		indexName,
		searchClient,
		stalledSearchDelay,
		onStateChange,
		routing,
		initialUiState,
		insights,
		numberLocale,
		future,
		children
	}: Props = $props();

	const serverContext = getServerContext();
	const ssrContext = getSSRContext();

	function resolveInitialResults(instanceIndexName: string) {
		if (ssrContext?.initialResults) {
			return ssrContext.initialResults;
		}

		if (!serverContext && page.data) {
			const data = page.data as Record<string, unknown>;
			if (data.initialResults) {
				return data.initialResults as NonNullable<InstantSearchClass['_initialResults']>;
			}
			if (Object.keys(data).includes(instanceIndexName)) {
				return data as NonNullable<InstantSearchClass['_initialResults']>;
			}
		}

		return undefined;
	}

	const search = new InstantSearchClass({
		indexName,
		searchClient,
		stalledSearchDelay,
		onStateChange,
		initialUiState,
		insights,
		numberLocale,
		future,
		routing: createSvelteKitRouting({
			indexName,
			serverContext,
			routing
		})
	});

	const initialResults = resolveInitialResults(indexName);
	if (initialResults) {
		search._initialResults = initialResults;
	}

	setInstantSearchContext(search);
	setIndexContext(search.mainIndex);

	if ('addAlgoliaAgent' in searchClient && typeof searchClient.addAlgoliaAgent === 'function') {
		searchClient.addAlgoliaAgent('svelte-instantsearch', version);
		if (serverContext) {
			searchClient.addAlgoliaAgent('svelte-instantsearch-server', version);
		}
	}

	// Register before start() so getServerState can observe the instance even if routing throws.
	if (serverContext) {
		serverContext.notifyServer(search);
		registerServerSearch(search);
	}

	search.start();

	onDestroyClientSide(() => {
		search.dispose();
	});
</script>

{#if search.started}
	{@render children?.()}
{/if}
