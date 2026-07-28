<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		header: string;
		children?: Snippet;
	};

	let { header, children }: Props = $props();
</script>

<div class="ais-Panel">
	{#if header}
		<div class="ais-Panel-header">{header}</div>
	{/if}
	<div class="ais-Panel-body">
		{@render children?.()}
	</div>
</div>
