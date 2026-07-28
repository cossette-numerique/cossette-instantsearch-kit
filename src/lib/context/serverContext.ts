import { getContext, hasContext, setContext } from 'svelte';
import type InstantSearch from 'instantsearch.js/es/lib/InstantSearch';

export const SERVER_CONTEXT_KEY = Symbol.for('svelte-instantsearch:serverContext');
const STACK_KEY = Symbol.for('svelte-instantsearch:serverContextStack');

export type InstantSearchServerContextValue = {
	notifyServer: (search: InstantSearch) => void;
	serverUrl: URL;
};

export const SEARCH_REF_KEY = Symbol.for('svelte-instantsearch:searchRef');

type GlobalWithSearchRef = typeof globalThis & {
	[SEARCH_REF_KEY]?: { current: InstantSearch | undefined };
};

/** Direct registration used by InstantSearch during getServerState renders. */
export function registerServerSearch(search: InstantSearch) {
	const g = globalThis as GlobalWithSearchRef;
	if (!g[SEARCH_REF_KEY]) {
		g[SEARCH_REF_KEY] = { current: undefined };
	}
	g[SEARCH_REF_KEY]!.current = search;
}

export function takeServerSearch(): InstantSearch | undefined {
	const g = globalThis as GlobalWithSearchRef;
	const search = g[SEARCH_REF_KEY]?.current;
	delete g[SEARCH_REF_KEY];
	return search;
}

type GlobalWithStack = typeof globalThis & {
	[STACK_KEY]?: InstantSearchServerContextValue[];
};

function getStack(): InstantSearchServerContextValue[] {
	const g = globalThis as GlobalWithStack;
	return (g[STACK_KEY] ??= []);
}

/**
 * Sync stack used by getServerState(). Stored on globalThis so duplicate SSR
 * module instances (Vite) still share the same stack.
 */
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
