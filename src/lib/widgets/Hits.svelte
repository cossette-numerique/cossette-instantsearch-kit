<script lang="ts">
  import { untrack, type Snippet } from "svelte";
  import { connectHits } from "instantsearch.js/es/connectors";
  import type {
    HitsConnectorParams,
    HitsRenderState,
  } from "instantsearch.js/es/connectors/hits/connectHits";

  import connect from "../connect.js";
  import { cx } from "../utils/index.js";

  type HitsClasses = {
    root: string;
    emptyRoot: string;
    list: string;
    item: string;
  };

  type Props = HitsConnectorParams & {
    classes?: Partial<HitsClasses>;
    hit?: Snippet<[{ hit: HitsRenderState["hits"][number]; sendEvent: HitsRenderState["sendEvent"] }]>;
  };

  let {
    escapeHTML = undefined,
    transformItems = undefined,
    classes = {},
    hit,
  }: Props = $props();

  const store = untrack(() => connect(
    connectHits,
    {
      escapeHTML,
      transformItems,
    },
    { $$widgetType: "svelte-instantsearch.hits" },
  ));
  let { hits, sendEvent } = $derived($store);
</script>

<div
  class={cx(
    "ais-Hits",
    classes.root,
    hits.length === 0 && cx("ais-Hits--empty", classes.emptyRoot),
  )}
>
  <ol class={cx("ais-Hits-list", classes.list)}>
    {#each hits as hitItem}
      <li class={cx("ais-Hits-item", classes.item)}>
        {#if hit}
          {@render hit({ hit: hitItem, sendEvent })}
        {:else}
          <div style="word-break: break-all;">{JSON.stringify(hitItem).slice(0, 100)} /></div>
        {/if}
      </li>
    {/each}
  </ol>
</div>
