import { getContext, hasContext, setContext } from 'svelte';
import type InstantSearch from 'instantsearch.js/es/lib/InstantSearch';

const key = Symbol.for('svelte-instantsearch:instantSearch');
const FALLBACK_KEY = Symbol.for('svelte-instantsearch:instantSearchFallback');

type GlobalWithFallback = typeof globalThis & {
	[FALLBACK_KEY]?: InstantSearch;
};

export function setInstantSearchContext(search: InstantSearch) {
	try {
		setContext(key, search);
	} catch {
		// `setContext` throws when `render()` runs inside a SvelteKit `load` function.
		(globalThis as GlobalWithFallback)[FALLBACK_KEY] = search;
	}
}

export function getInstantSearchContext(): InstantSearch {
	try {
		if (hasContext(key)) {
			const search = getContext<InstantSearch | undefined>(key);
			if (search) return search;
		}
	} catch {
		// Outside a component tree / broken SSR context
	}

	const fallback = (globalThis as GlobalWithFallback)[FALLBACK_KEY];
	if (fallback) return fallback;

	throw new Error(
		'InstantSearch context is missing. Wrap widgets in <InstantSearch> or <InstantSearchKit>.'
	);
}
