<script lang="ts">
  import { untrack } from "svelte";
  import ShowMoreButton, {
    type ShowMoreButtonTranslations,
  } from "../components/ShowMoreButton.svelte";
  import { connectRefinementList } from "instantsearch.js/es/connectors";
  import type { RefinementListConnectorParams } from "instantsearch.js/es/connectors/refinement-list/connectRefinementList";

  import connect from "../connect.js";
  import { cx } from "../utils/index.js";

  type RefinementListClassNames = {
    root: string;
    noRefinementRoot: string;
    searchBox: string;
    input: string;
    noResults: string;
    list: string;
    item: string;
    selectedItem: string;
    label: string;
    checkbox: string;
    labelText: string;
    count: string;
    showMore: string;
    disabledShowMore: string;
  };

  type RefinementListTranslations = ShowMoreButtonTranslations & {
    noResultsText: string;
    submitButtonTitle: string;
    resetButtonTitle: string;
  };

  type Props = RefinementListConnectorParams & {
    classes?: Partial<RefinementListClassNames>;
    translations?: Partial<RefinementListTranslations>;
    searchable?: boolean;
    searchablePlaceholder?: string;
  };

  let {
    attribute,
    operator = undefined,
    limit = undefined,
    showMore = undefined,
    showMoreLimit = undefined,
    sortBy = undefined,
    escapeFacetValues = undefined,
    transformItems = undefined,
    searchable = false,
    searchablePlaceholder = "",
    classes = {},
    translations = {},
  }: Props = $props();

  const labels: RefinementListTranslations = untrack(() => ({
    resetButtonTitle: "Clear the search query",
    submitButtonTitle: "Submit the search query",
    noResultsText: "No results.",
    showMoreButtonText(options) {
      return options.isShowingMore ? "Show less" : "Show more";
    },
    ...translations,
  }));

  const store = untrack(() => connect(
    connectRefinementList,
    {
      attribute,
      operator,
      limit,
      showMore,
      showMoreLimit,
      sortBy,
      escapeFacetValues,
      transformItems,
    },
    { $$widgetType: "svelte-instantsearch.refinementList" },
  ));

  let {
    items,
    refine,
    canRefine,
    canToggleShowMore,
    isFromSearch,
    searchForItems,
    isShowingMore,
    toggleShowMore,
  } = $derived($store);

  let query = $state("");
  let noResults = $derived(searchable && isFromSearch && items.length === 0 && labels.noResultsText);
</script>

<div
  class={cx(
    "ais-RefinementList",
    classes.root,
    !canRefine && cx("ais-RefinementList--noRefinement", classes.noRefinementRoot),
  )}
>
  {#if searchable}
    <div class={cx("ais-RefinementList-searchBox", classes.searchBox)}>
      <div class="ais-SearchBox">
        <form
          class="ais-SearchBox-form"
          noValidate
          action=""
          onsubmit={(event) => {
            event.preventDefault();
            if (items.length > 0) {
              refine(items[0].value);
              query = "";
            }
          }}
        >
          <input
            class={cx("ais-SearchBox-input", classes.input)}
            type="search"
            bind:value={query}
            oninput={(event) => searchForItems(event.currentTarget.value)}
            placeholder={searchablePlaceholder}
          />
          <button
            class="ais-SearchBox-reset"
            aria-label={labels.resetButtonTitle}
            title={labels.resetButtonTitle}
            onclick={() => {
              searchForItems("");
              query = "";
            }}
            type="reset"
            hidden={query.length === 0}
          >
            <svg class="ais-SearchBox-resetIcon" viewBox="0 0 20 20" width="10" height="10">
              <path
                d="M8.114 10L.944 2.83 0 1.885 1.886 0l.943.943L10 8.113l7.17-7.17.944-.943L20 1.886l-.943.943-7.17 7.17 7.17 7.17.943.944L18.114 20l-.943-.943-7.17-7.17-7.17 7.17-.944.943L0 18.114l.943-.943L8.113 10z"
              />
            </svg>
          </button>
        </form>
      </div>
    </div>
  {/if}

  {#if noResults}
    <div class={cx("ais-RefinementList-noResults", classes.noResults)}>
      {noResults}
    </div>
  {:else}
    <ul class={cx("ais-RefinementList-list", classes.list)}>
      {#each items as item}
        <li
          class={cx(
            "ais-RefinementList-item",
            classes.item,
            item.isRefined && cx("ais-RefinementList-item--selected", classes.selectedItem),
          )}
        >
          <label class={cx("ais-RefinementList-label", classes.label)}>
            <input
              checked={item.isRefined}
              class={cx("ais-RefinementList-checkbox", classes.checkbox)}
              type="checkbox"
              value={item.value}
              onchange={() => {
                refine(item.value);
                query = "";
              }}
            />
            <span class={cx("ais-RefinementList-labelText", classes.labelText)}>
              {item.label}
            </span>
            <span class={cx("ais-RefinementList-count", classes.count)}>
              {item.count}
            </span>
          </label>
        </li>
      {/each}
    </ul>
  {/if}

  {#if showMore}
    <ShowMoreButton
      class={cx(
        "ais-RefinementList-showMore",
        classes.showMore,
        !canToggleShowMore && cx("ais-RefinementList-showMore--disabled", classes.disabledShowMore),
      )}
      disabled={!canToggleShowMore}
      onClick={() => toggleShowMore()}
      translations={{ showMoreButtonText: labels.showMoreButtonText }}
      {isShowingMore}
    />
  {/if}
</div>
