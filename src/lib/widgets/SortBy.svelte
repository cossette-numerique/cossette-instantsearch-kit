<script lang="ts">
  import { untrack } from "svelte";
  import { connectSortBy } from "instantsearch.js/es/connectors";
  import type { SortByConnectorParams } from "instantsearch.js/es/connectors/sort-by/connectSortBy";

  import connect from "../connect.js";
  import { cx } from "../utils/index.js";

  type SortByClasses = {
    root: string;
    select: string;
    option: string;
  };

  type Props = SortByConnectorParams & {
    classes?: Partial<SortByClasses>;
  };

  let { items, transformItems = undefined, classes = {} }: Props = $props();

  const store = untrack(() => connect(
    connectSortBy,
    {
      items,
      transformItems,
    },
    { $$widgetType: "svelte-instantsearch.sortBy" },
  ));

  let { currentRefinement, options, refine } = $derived($store);
</script>

<div class={cx("ais-SortBy", classes.root)}>
  <select
    class={cx("ais-SortBy-select", classes.select)}
    onchange={({ currentTarget: { value } }) => refine(value)}
    value={currentRefinement}
  >
    {#each options as option}
      <option class={cx("ais-SortBy-option", classes.option)} value={option.value}>
        {option.label}
      </option>
    {/each}
  </select>
</div>
