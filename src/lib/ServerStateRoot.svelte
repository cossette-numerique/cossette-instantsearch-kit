<script lang="ts">
	import type { Component } from 'svelte';

	/**
	 * Thin wrapper used by getServerState. Server context is provided via the
	 * globalThis stack (beginServerSearchCollection / pushServerContext) — not
	 * setContext — because `render()` from `svelte/server` inside `load` is not
	 * always a full Svelte component lifecycle for context APIs.
	 */
	type Props = {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		props?: Record<string, unknown>;
	};

	let { component: SearchTree, props = {} }: Props = $props();
</script>

<SearchTree {...props} />
