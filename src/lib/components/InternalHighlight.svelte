<script module lang="ts">
  export type HighlightClassNames = {
    /**
     * Class names to apply to the root element
     */
    root: string;
    /**
     * Class names to apply to the highlighted parts
     */
    highlighted: string;
    /**
     * Class names to apply to the non-highlighted parts
     */
    nonHighlighted: string;
    /**
     * Class names to apply to the separator between highlighted parts
     */
    separator: string;
  };
</script>

<script lang="ts">
  import type { HitHighlightResult, HitSnippetResult } from "instantsearch.js";
  import { getHighlightedParts, getPropertyByPath, unescape } from "instantsearch.js/es/lib/utils";

  import { cx } from "../utils/index.js";

  type HighlightPart = { isHighlighted: boolean; value: string };

  type Props = {
    classes: HighlightClassNames;
    attribute: string;
    result: HitHighlightResult | HitSnippetResult | undefined;
    highlightedTagName?: keyof HTMLElementTagNameMap;
    nonHighlightedTagName?: keyof HTMLElementTagNameMap;
    separator?: string;
  };

  let {
    classes,
    attribute,
    result,
    highlightedTagName = "mark",
    nonHighlightedTagName = "span",
    separator = "",
  }: Props = $props();

  let parts = $derived.by(() => {
    const property = getPropertyByPath(result, attribute) || [];
    const properties = Array.isArray(property) ? property : [property];

    return properties.map((singleValue) => getHighlightedParts(unescape(singleValue.value || "")));
  });
</script>

<span class={classes.root}>
  {#each parts as part, partIndex}
    {@const isLastPart = partIndex === parts.length - 1}

    {#each part as { isHighlighted, value }}
      {@const tagName = isHighlighted ? highlightedTagName : nonHighlightedTagName}

      <svelte:element
        this={tagName}
        class={cx(isHighlighted && classes.highlighted, !isHighlighted && classes.nonHighlighted)}
        >{value}</svelte:element
      >
    {/each}

    {#if !isLastPart}
      <span class={classes.separator}>
        {separator}
      </span>
    {/if}
  {/each}
</span>
