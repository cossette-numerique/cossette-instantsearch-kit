import { browser } from '$app/environment';
import { onDestroy } from 'svelte';
import { getServerContext, isCollectingServerSearch } from '../context/serverContext.js';

export function onDestroyClientSide(callback: () => void) {
	// Skip during SSR / getServerState collection — lifecycle APIs can throw when
	// `render()` runs inside a SvelteKit `load` function.
	if (!browser || getServerContext() || isCollectingServerSearch()) {
		return;
	}
	onDestroy(callback);
}
