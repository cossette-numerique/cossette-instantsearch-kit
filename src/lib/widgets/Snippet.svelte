<script lang="ts">
  import type { BaseHit, Hit } from "instantsearch.js";
  import InternalHighlight, {
    type HighlightClassNames,
  } from "../components/InternalHighlight.svelte";

  import { cx } from "../utils/index.js";

  type Props = {
    classes?: Partial<HighlightClassNames>;
    attribute: string;
    hit: Hit<BaseHit>;
    highlightedTagName?: keyof HTMLElementTagNameMap;
    nonHighlightedTagName?: keyof HTMLElementTagNameMap;
    separator?: string;
  };

  let {
    classes = {},
    attribute,
    hit,
    highlightedTagName = "mark",
    nonHighlightedTagName = "span",
    separator = "",
  }: Props = $props();
</script>

<InternalHighlight
  {attribute}
  {highlightedTagName}
  {nonHighlightedTagName}
  {separator}
  classes={{
    root: cx("ais-Snippet", classes.root),
    highlighted: cx("ais-Snippet-highlighted", classes.highlighted),
    nonHighlighted: cx("ais-Snippet-nonHighlighted", classes.nonHighlighted),
    separator: cx("ais-Snippet-separator", classes.separator),
  }}
  result={hit._snippetResult}
/>
