import { getContext, setContext } from 'svelte';
import type InstantSearch from 'instantsearch.js/es/lib/InstantSearch';

const key = Symbol('InstantSearch');

export function setInstantSearchContext(search: InstantSearch) {
	setContext(key, search);
}

export function getInstantSearchContext(): InstantSearch {
	const search = getContext<InstantSearch | undefined>(key);
	if (!search) {
		throw new Error(
			'InstantSearch context is missing. Wrap widgets in <InstantSearch> or <InstantSearchKit>.'
		);
	}
	return search;
}
