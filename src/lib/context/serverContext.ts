import { getContext, hasContext, setContext } from 'svelte';
import type InstantSearch from 'instantsearch.js/es/lib/InstantSearch';

export const SERVER_CONTEXT_KEY = Symbol.for('svelte-instantsearch:serverContext');
const STACK_KEY = Symbol.for('svelte-instantsearch:serverContextStack');
export const SEARCH_REF_KEY = Symbol.for('svelte-instantsearch:searchRef');
const COLLECTING_KEY = Symbol.for('svelte-instantsearch:collecting');

export type InstantSearchServerContextValue = {
	notifyServer: (search: InstantSearch) => void;
	serverUrl: URL;
	/** Filled by InstantSearch during getServerState render */
	search?: InstantSearch;
};

type SearchRefBag = { current: InstantSearch | undefined };

type GlobalWithKeys = typeof globalThis & {
	[STACK_KEY]?: InstantSearchServerContextValue[];
	[SEARCH_REF_KEY]?: SearchRefBag[];
	[COLLECTING_KEY]?: number;
};

function getSearchRefStack(): SearchRefBag[] {
	const g = globalThis as GlobalWithKeys;
	if (!Array.isArray(g[SEARCH_REF_KEY])) {
		g[SEARCH_REF_KEY] = [];
	}
	return g[SEARCH_REF_KEY]!;
}

/** Push a new collection slot for this getServerState() call. */
export function beginServerSearchCollection() {
	const g = globalThis as GlobalWithKeys;
	g[COLLECTING_KEY] = (g[COLLECTING_KEY] ?? 0) + 1;
	getSearchRefStack().push({ current: undefined });
}

export function isCollectingServerSearch(): boolean {
	return ((globalThis as GlobalWithKeys)[COLLECTING_KEY] ?? 0) > 0;
}

/**
 * Register the InstantSearch instance for getServerState().
 * Uses a globalThis stack (Symbol.for) so Vite SSR module duplicates share it.
 */
export function registerServerSearch(search: InstantSearch) {
	const top = getSearchRefStack().at(-1);
	if (top) {
		top.current = search;
	}
}

/** Pop the current collection slot and return its search instance. */
export function takeServerSearch(): InstantSearch | undefined {
	const g = globalThis as GlobalWithKeys;
	if ((g[COLLECTING_KEY] ?? 0) > 0) {
		g[COLLECTING_KEY]! -= 1;
	}
	const search = getSearchRefStack().pop()?.current;

	// Clear context fallbacks used when setContext fails under Kit `load` render().
	delete (g as Record<symbol, unknown>)[Symbol.for('svelte-instantsearch:instantSearchFallback')];
	delete (g as Record<symbol, unknown>)[Symbol.for('svelte-instantsearch:indexFallback')];
	delete (g as Record<symbol, unknown>)[Symbol.for('svelte-instantsearch:ssrFallback')];

	return search;
}

function getStack(): InstantSearchServerContextValue[] {
	const g = globalThis as GlobalWithKeys;
	return (g[STACK_KEY] ??= []);
}

export function pushServerContext(value: InstantSearchServerContextValue) {
	getStack().push(value);
}

export function popServerContext() {
	getStack().pop();
}

export function setServerContext(value: InstantSearchServerContextValue) {
	setContext(SERVER_CONTEXT_KEY, value);
}

export function getServerContext(): InstantSearchServerContextValue | undefined {
	const fromStack = getStack().at(-1);
	if (fromStack) return fromStack;

	try {
		if (hasContext(SERVER_CONTEXT_KEY)) {
			return getContext<InstantSearchServerContextValue>(SERVER_CONTEXT_KEY);
		}
	} catch {
		// Outside a component tree
	}

	return undefined;
}
