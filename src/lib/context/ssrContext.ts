import { getContext, hasContext, setContext } from 'svelte';
import type { InitialResults } from 'instantsearch.js';

const key = Symbol.for('svelte-instantsearch:ssr');
const FALLBACK_KEY = Symbol.for('svelte-instantsearch:ssrFallback');

export type InstantSearchSSRContextValue = {
	initialResults?: InitialResults;
};

type GlobalWithFallback = typeof globalThis & {
	[FALLBACK_KEY]?: InstantSearchSSRContextValue;
};

export function setSSRContext(value: InstantSearchSSRContextValue) {
	try {
		setContext(key, value);
	} catch {
		(globalThis as GlobalWithFallback)[FALLBACK_KEY] = value;
	}
}

export function getSSRContext(): InstantSearchSSRContextValue | undefined {
	try {
		if (hasContext(key)) {
			return getContext<InstantSearchSSRContextValue | undefined>(key);
		}
	} catch {
		// Outside a component tree / broken SSR context
	}

	return (globalThis as GlobalWithFallback)[FALLBACK_KEY];
}
