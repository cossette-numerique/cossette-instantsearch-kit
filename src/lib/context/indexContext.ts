import { getContext, hasContext, setContext } from 'svelte';
import type { IndexWidget } from 'instantsearch.js/es/widgets/index/index';

const key = Symbol.for('svelte-instantsearch:index');
const FALLBACK_KEY = Symbol.for('svelte-instantsearch:indexFallback');

type GlobalWithFallback = typeof globalThis & {
	[FALLBACK_KEY]?: IndexWidget;
};

export function setIndexContext(index: IndexWidget) {
	try {
		setContext(key, index);
	} catch {
		(globalThis as GlobalWithFallback)[FALLBACK_KEY] = index;
	}
}

export function getIndexContext(): IndexWidget {
	try {
		if (hasContext(key)) {
			const index = getContext<IndexWidget | undefined>(key);
			if (index) return index;
		}
	} catch {
		// Outside a component tree / broken SSR context
	}

	const fallback = (globalThis as GlobalWithFallback)[FALLBACK_KEY];
	if (fallback) return fallback;

	throw new Error(
		'Index context is missing. Wrap widgets in <InstantSearch>, <InstantSearchKit>, or <Index>.'
	);
}
