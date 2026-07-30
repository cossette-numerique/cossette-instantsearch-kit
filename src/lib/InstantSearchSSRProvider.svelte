<script lang="ts">
	import type { InitialResults } from 'instantsearch.js';
	import { untrack, type Snippet } from "svelte";

	import { setSSRContext } from './context/ssrContext.js';

	type Props = {
		initialResults?: InitialResults;
		children?: Snippet;
	};

	let { initialResults, children }: Props = $props();

	untrack(() => setSSRContext({ initialResults }));
</script>

{@render children?.()}
