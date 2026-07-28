import { onDestroy } from 'svelte';
import { getServerContext } from '../context/serverContext.js';

export function onDestroyClientSide(callback: () => void) {
	const serverContext = getServerContext();
	if (!serverContext) {
		onDestroy(callback);
	}
}
