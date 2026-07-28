import { getContext, setContext } from 'svelte';
import type { IndexWidget } from 'instantsearch.js/es/widgets/index/index';

const key = Symbol('InstantSearchIndex');

export function setIndexContext(index: IndexWidget) {
	setContext(key, index);
}

export function getIndexContext(): IndexWidget {
	const index = getContext<IndexWidget | undefined>(key);
	if (!index) {
		throw new Error(
			'Index context is missing. Wrap widgets in <InstantSearch>, <InstantSearchKit>, or <Index>.'
		);
	}
	return index;
}
