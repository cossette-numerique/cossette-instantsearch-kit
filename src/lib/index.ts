export { default as version } from './version.js';

export { default as connect } from './connect.js';
export { default as InstantSearch } from './InstantSearch.svelte';
export { default as InstantSearchSSRProvider } from './InstantSearchSSRProvider.svelte';
export { default as InstantSearchKit } from './InstantSearchKit.svelte';
export { default as ServerStateRoot } from './ServerStateRoot.svelte';

export { getServerState, getServerContext, setServerContext } from './getServerState.js';
export type { InstantSearchServerContextValue } from './getServerState.js';
export type { InstantSearchServerState } from './types.js';
export type { InstantSearchKitRouting } from './createSvelteKitRouter.js';
export { createSvelteKitRouting } from './createSvelteKitRouter.js';

export {
	getInstantSearchContext,
	setInstantSearchContext
} from './context/instantSearchContext.js';
export { getIndexContext, setIndexContext } from './context/indexContext.js';

export * from './widgets/index.js';
