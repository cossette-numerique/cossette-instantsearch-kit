<script lang="ts">
	import type { SearchClient } from 'instantsearch.js';
	import type { InstantSearchOptions } from 'instantsearch.js';
	import InstantSearchClass from 'instantsearch.js/es/lib/InstantSearch';
	import { onDestroy, onMount, untrack, type Snippet } from 'svelte';
	import { browser } from '$app/environment';
	import { page } from '$app/state';

	import { setInstantSearchContext } from './context/instantSearchContext.js';
	import { setIndexContext } from './context/indexContext.js';
	import {
		getServerContext,
		isCollectingServerSearch,
		registerServerSearch
	} from './context/serverContext.js';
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
	const collectingServerState = Boolean(serverContext) || isCollectingServerSearch();

	function resolveInitialResults(instanceIndexName: string) {
		if (ssrContext?.initialResults) {
			return ssrContext.initialResults;
		}

		if (!collectingServerState) {
			try {
				const data = page.data as Record<string, unknown>;
				if (data?.initialResults) {
					return data.initialResults as NonNullable<InstantSearchClass['_initialResults']>;
				}
				if (data && Object.keys(data).includes(instanceIndexName)) {
					return data as NonNullable<InstantSearchClass['_initialResults']>;
				}
			} catch {
				// Outside Kit page rendering
			}
		}

		return undefined;
	}

	const search = untrack(() =>
		new InstantSearchClass({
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
		})
	);

	const initialResults = untrack(() => resolveInitialResults(indexName));
	// On the server (and when hydrating), inject initial results so InstantSearch
	// does not schedule a search that getServerState will not use.
	if (collectingServerState || initialResults) {
		search._initialResults = initialResults || {};
		search._manuallyResetScheduleSearch = true;
	}

	// Register before setContext — under Kit `load`, setContext may throw.
	if (collectingServerState) {
		serverContext?.notifyServer(search);
		registerServerSearch(search);
	}

	setInstantSearchContext(search);
	setIndexContext(search.mainIndex);

	untrack(() => {
		if ('addAlgoliaAgent' in searchClient && typeof searchClient.addAlgoliaAgent === 'function') {
			searchClient.addAlgoliaAgent('svelte-instantsearch', version);
			if (collectingServerState) {
				searchClient.addAlgoliaAgent('svelte-instantsearch-server', version);
			}
		}
	});

	// Start so mainHelper exists before waitForResults (called after render).
	search.start();

	// Avoid lifecycle APIs during getServerState() — `render()` inside Kit `load`
	// is not a full component lifecycle and `onMount`/`onDestroy` can throw.
	if (browser && !collectingServerState) {
		onMount(() => {
			search._resetScheduleSearch?.();
		});
	}

	onDestroyClientSide(() => {
		search.dispose();
	});

	// Normal Kit SSR (not getServerState): Svelte runs `onDestroy` once the server
	// render ends. Without this the instance outlives the request — it runs a real
	// search and renders widgets outside the request context.
	if (!browser && !collectingServerState) {
		onDestroy(() => search.dispose());
	}
</script>

{#if search.started}
	{@render children?.()}
{/if}
