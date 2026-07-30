<script lang="ts">
  import { untrack } from "svelte";
  import { connectCurrentRefinements } from "instantsearch.js/es/connectors";
  import type { CurrentRefinementsConnectorParams } from "instantsearch.js/es/connectors/current-refinements/connectCurrentRefinements";

  import connect from "../connect.js";
  import { cx } from "../utils/index.js";

  type CurrentRefinementsClassNames = {
    root: string;
    noRefinementRoot: string;
    list: string;
    noRefinementList: string;
    item: string;
    label: string;
    category: string;
    categoryLabel: string;
    delete: string;
  };

  type Props = CurrentRefinementsConnectorParams & {
    classes?: Partial<CurrentRefinementsClassNames>;
  };

  let {
    includedAttributes = undefined,
    excludedAttributes = undefined,
    transformItems = undefined,
    classes = {},
  }: Props = $props();

  const store = untrack(() => connect(
    connectCurrentRefinements,
    {
      includedAttributes,
      excludedAttributes,
      transformItems,
    },
    { $$widgetType: "svelte-instantsearch.currentRefinements" },
  ));
  let { items, refine, canRefine } = $derived($store);
</script>

<div
  class={cx(
    "ais-CurrentRefinements",
    classes.root,
    !canRefine && cx("ais-CurrentRefinements--noRefinement", classes.noRefinementRoot),
  )}
>
  <ul
    class={cx(
      "ais-CurrentRefinements-list",
      classes.list,
      !canRefine && cx("ais-CurrentRefinements-list--noRefinement", classes.noRefinementList),
    )}
  >
    {#each items as item}
      <li class={cx("ais-CurrentRefinements-item", classes.item)}>
        <span class={cx("ais-CurrentRefinements-label", classes.label)}>
          {item.label}:
        </span>
        {#each item.refinements as refinement}
          <span class={cx("ais-CurrentRefinements-category", classes.category)}>
            <span class={cx("ais-CurrentRefinements-categoryLabel", classes.categoryLabel)}>
              {refinement.label}
            </span>
            <button
              type="button"
              onclick={() => {
                refine(refinement);
              }}
              class={cx("ais-CurrentRefinements-delete", classes.delete)}
            >
              ✕
            </button></span
          >
        {/each}
      </li>
    {/each}
  </ul>
</div>
