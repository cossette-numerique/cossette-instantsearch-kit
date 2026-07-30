<script module lang="ts">
  import { untrack } from "svelte";
  export type HierarchicalMenuClassNames = {
    root: string;
    noRefinementRoot: string;
    list: string;
    childList: string;
    item: string;
    selectedItem: string;
    parentItem: string;
    link: string;
    selectedItemLink: string;
    label: string;
    count: string;
    showMore: string;
    disabledShowMore: string;
  };
</script>

<script lang="ts">
  import ShowMoreButton, {
    type ShowMoreButtonTranslations,
  } from "../components/ShowMoreButton.svelte";
  import HierarchicalList from "../components/HierarchicalList.svelte";
  import { connectHierarchicalMenu } from "instantsearch.js/es/connectors";
  import type { HierarchicalMenuConnectorParams } from "instantsearch.js/es/connectors/hierarchical-menu/connectHierarchicalMenu";

  import connect from "../connect.js";
  import { cx } from "../utils/index.js";

  type HierarchicalMenuTranslations = ShowMoreButtonTranslations;

  type Props = HierarchicalMenuConnectorParams & {
    classes?: Partial<HierarchicalMenuClassNames>;
    translations?: Partial<HierarchicalMenuTranslations>;
  };

  let {
    attributes,
    limit = undefined,
    rootPath = undefined,
    separator = undefined,
    showMore = undefined,
    showMoreLimit = undefined,
    showParentLevel = undefined,
    sortBy = undefined,
    transformItems = undefined,
    classes = {},
    translations = {},
  }: Props = $props();

  const labels: HierarchicalMenuTranslations = untrack(() => ({
    showMoreButtonText(options) {
      return options.isShowingMore ? "Show less" : "Show more";
    },
    ...translations,
  }));

  const store = untrack(() => connect(
    connectHierarchicalMenu,
    {
      attributes,
      limit,
      rootPath,
      separator,
      showMore,
      showMoreLimit,
      showParentLevel,
      sortBy,
      transformItems,
    },
    { $$widgetType: "svelte-instantsearch.HierarchicalMenu" },
  ));

  let { items, canToggleShowMore, refine, createURL, isShowingMore, canRefine, toggleShowMore } =
    $derived($store);
</script>

<div
  class={cx(
    "ais-HierarchicalMenu",
    classes.root,
    !canRefine && cx("ais-HierarchicalMenu--noRefinement", classes.noRefinementRoot),
  )}
>
  <HierarchicalList {classes} {items} {refine} {createURL} />

  {#if showMore}
    <ShowMoreButton
      class={cx(
        "ais-HierarchicalMenu-showMore",
        classes.showMore,
        !canToggleShowMore &&
          cx("ais-HierarchicalMenu-showMore--disabled", classes.disabledShowMore),
      )}
      disabled={!canToggleShowMore}
      {isShowingMore}
      onClick={toggleShowMore}
      translations={labels}
    />
  {/if}
</div>
