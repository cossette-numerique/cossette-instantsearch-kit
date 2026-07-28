import { getContext, setContext } from 'svelte';
import type { InitialResults } from 'instantsearch.js';

const key = Symbol('InstantSearchSSR');

export type InstantSearchSSRContextValue = {
	initialResults?: InitialResults;
};

export function setSSRContext(value: InstantSearchSSRContextValue) {
	setContext(key, value);
}

export function getSSRContext(): InstantSearchSSRContextValue | undefined {
	return getContext<InstantSearchSSRContextValue | undefined>(key);
}
