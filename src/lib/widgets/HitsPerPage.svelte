<script lang="ts">
  import { untrack } from "svelte";
  import { connectHitsPerPage } from "instantsearch.js/es/connectors";
  import type { HitsPerPageConnectorParams } from "instantsearch.js/es/connectors/hits-per-page/connectHitsPerPage";

  import connect from "../connect.js";
  import { cx } from "../utils/index.js";

  type HitsPerPageClasses = {
    root: string;
    select: string;
    option: string;
  };

  type Props = HitsPerPageConnectorParams & {
    classes?: Partial<HitsPerPageClasses>;
  };

  let { items, transformItems = undefined, classes = {} }: Props = $props();

  const store = untrack(() => connect(
    connectHitsPerPage,
    {
      items,
      transformItems,
    },
    { $$widgetType: "svelte-instantsearch.hitsPerPage" },
  ));
  let { items: stateItems, refine } = $derived($store);

  let currentValue = $derived(stateItems.find((item) => item.isRefined)!.value);
</script>

<div class={cx("ais-HitsPerPage", classes.root)}>
  <select
    class={cx("ais-HitsPerPage-select", classes.select)}
    value={currentValue}
    onchange={({ currentTarget: { value } }) => refine(Number(value))}
  >
    {#each stateItems as item}
      <option class={cx("ais-HitsPerPage-option", classes.option)} value={item.value}
        >{item.label}</option
      >
    {/each}
  </select>
</div>
