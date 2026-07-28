<script lang="ts">
	import type { InitialResults } from 'instantsearch.js';
	import type { Snippet } from 'svelte';

	import { setSSRContext } from './context/ssrContext.js';

	type Props = {
		initialResults?: InitialResults;
		children?: Snippet;
	};

	let { initialResults, children }: Props = $props();

	setSSRContext({ initialResults });
</script>

{@render children?.()}
