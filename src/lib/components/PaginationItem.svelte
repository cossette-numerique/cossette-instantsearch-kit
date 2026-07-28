<script lang="ts">
  import type { Snippet } from "svelte";

  import { cx } from "../utils/index.js";

  type Props = {
    isDisabled: boolean;
    itemClass: string;
    anchorClass?: string;
    ariaLabel: string;
    href: string;
    onClick: () => void;
    children?: Snippet;
  };

  let {
    isDisabled,
    itemClass,
    anchorClass = "",
    ariaLabel,
    href,
    onClick,
    children,
  }: Props = $props();
</script>

<li class={cx("ais-Pagination-item", isDisabled && "ais-Pagination-item--disabled", itemClass)}>
  {#if isDisabled}
    <span class={cx("ais-Pagination-link", anchorClass)}>{@render children?.()}</span>
  {:else}
    <a
      class={cx("ais-Pagination-link", anchorClass)}
      aria-label={ariaLabel}
      onclick={(event) => {
        event.preventDefault();
        onClick();
      }}
      {href}>{@render children?.()}</a
    >
  {/if}
</li>
