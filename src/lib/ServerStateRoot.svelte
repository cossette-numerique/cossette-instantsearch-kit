<script lang="ts">
	import type { Component } from 'svelte';

	import {
		setServerContext,
		type InstantSearchServerContextValue
	} from './context/serverContext.js';

	/**
	 * Wrapper used by getServerState so server context is set via setContext()
	 * on a real component (more reliable than render({ context }) alone under Vite SSR).
	 */
	type Props = {
		serverContext: InstantSearchServerContextValue;
		component: Component;
	};

	let { serverContext, component: SearchTree }: Props = $props();

	setServerContext(serverContext);
</script>

<SearchTree />
