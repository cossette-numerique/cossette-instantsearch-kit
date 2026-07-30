<script lang="ts">
  import { untrack, type Snippet } from "svelte";
  import { connectInfiniteHits } from "instantsearch.js/es/connectors";
  import type {
    InfiniteHitsConnectorParams,
    InfiniteHitsRenderState,
  } from "instantsearch.js/es/connectors/infinite-hits/connectInfiniteHits";

  import connect from "../connect.js";
  import { cx } from "../utils/index.js";

  type InfiniteHitsClasses = {
    root: string;
    emptyRoot: string;
    loadPrevious: string;
    disabledLoadPrevious: string;
    loadMore: string;
    disabledLoadMore: string;
    list: string;
    item: string;
  };

  type InfiniteHitsTranslations = {
    showPreviousButtonText: string;
    showMoreButtonText: string;
  };

  type Props = InfiniteHitsConnectorParams & {
    classes?: Partial<InfiniteHitsClasses>;
    translations?: Partial<InfiniteHitsTranslations>;
    hit?: Snippet<
      [{ hit: InfiniteHitsRenderState["hits"][number]; sendEvent: InfiniteHitsRenderState["sendEvent"] }]
    >;
  };

  let {
    cache = undefined,
    escapeHTML = undefined,
    showPrevious = undefined,
    transformItems = undefined,
    classes = {},
    translations = {},
    hit,
  }: Props = $props();

  const labels: InfiniteHitsTranslations = untrack(() => ({
    showMoreButtonText: "Show more results",
    showPreviousButtonText: "Show previous results",
    ...translations,
  }));

  const store = untrack(() => connect(
    connectInfiniteHits,
    {
      cache,
      escapeHTML,
      showPrevious,
      transformItems,
    },
    { $$widgetType: "svelte-instantsearch.infiniteHits" },
  ));
  let {
    hits,
    showPrevious: onShowPrevious,
    showMore: onShowMore,
    isFirstPage,
    isLastPage,
    sendEvent,
  } = $derived($store);
</script>

<div
  class={cx(
    "ais-InfiniteHits",
    classes.root,
    hits.length === 0 && cx("ais-InfiniteHits--empty", classes.emptyRoot),
  )}
>
  {#if showPrevious}
    <button
      class={cx(
        "ais-InfiniteHits-loadPrevious",
        classes.loadPrevious,
        isFirstPage && cx("ais-InfiniteHits-loadPrevious--disabled", classes.disabledLoadPrevious),
      )}
      onclick={onShowPrevious}
      disabled={isFirstPage}
    >
      {labels.showPreviousButtonText}
    </button>
  {/if}
  <ol class={cx("ais-InfiniteHits-list", classes.list)}>
    {#each hits as hitItem}
      <li class={cx("ais-InfiniteHits-item", classes.item)}>
        {#if hit}
          {@render hit({ hit: hitItem, sendEvent })}
        {:else}
          <div style="word-break: break-all;">{JSON.stringify(hitItem).slice(0, 100)} /></div>
        {/if}
      </li>
    {/each}
  </ol>
  <button
    class={cx(
      "ais-InfiniteHits-loadMore",
      classes.loadMore,
      isLastPage && cx("ais-InfiniteHits-loadMore--disabled", classes.disabledLoadMore),
    )}
    onclick={onShowMore}
    disabled={isLastPage}
  >
    {labels.showMoreButtonText}
  </button>
</div>
