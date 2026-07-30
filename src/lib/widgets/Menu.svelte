<script lang="ts">
  import { untrack } from "svelte";
  import ShowMoreButton, {
    type ShowMoreButtonTranslations,
  } from "../components/ShowMoreButton.svelte";
  import { connectMenu } from "instantsearch.js/es/connectors";
  import type { MenuConnectorParams } from "instantsearch.js/es/connectors/menu/connectMenu";

  import connect from "../connect.js";
  import { cx } from "../utils/index.js";

  type MenuClasses = {
    root: string;
    noRefinementRoot: string;
    list: string;
    item: string;
    selectedItem: string;
    link: string;
    label: string;
    count: string;
    showMore: string;
    disabledShowMore: string;
  };

  type MenuTranslations = ShowMoreButtonTranslations;

  type Props = MenuConnectorParams & {
    classes?: Partial<MenuClasses>;
    translations?: Partial<MenuTranslations>;
  };

  let {
    attribute,
    limit = undefined,
    showMore = undefined,
    showMoreLimit = undefined,
    sortBy = undefined,
    transformItems = undefined,
    classes = {},
    translations = {},
  }: Props = $props();

  const labels: MenuTranslations = untrack(() => ({
    showMoreButtonText(options) {
      return options.isShowingMore ? "Show less" : "Show more";
    },
    ...translations,
  }));

  const store = untrack(() => connect(
    connectMenu,
    {
      attribute,
      limit,
      showMore,
      showMoreLimit,
      sortBy,
      transformItems,
    },
    { $$widgetType: "svelte-instantsearch.Menu" },
  ));
  let { canToggleShowMore, isShowingMore, items, refine, createURL, toggleShowMore, canRefine } =
    $derived($store);
</script>

<div
  class={cx(
    "ais-Menu",
    classes.root,
    !canRefine && cx("ais-Menu--noRefinement", classes.noRefinementRoot),
  )}
>
  <ul class={cx("ais-Menu-list", classes.list)}>
    {#each items as item}
      <li
        class={cx(
          "ais-Menu-item",
          classes.item,
          item.isRefined && cx("ais-Menu-item--selected", classes.selectedItem),
        )}
      >
        <a
          class={cx("ais-Menu-link", classes.link)}
          href={createURL(item.value)}
          onclick={(event) => {
            event.preventDefault();
            refine(item.value);
          }}
        >
          <span class={cx("ais-Menu-label", classes.label)}>
            {item.label}
          </span>
          <span class={cx("ais-Menu-count", classes.count)}>
            {item.count}
          </span>
        </a>
      </li>
    {/each}
  </ul>
  {#if showMore}
    <ShowMoreButton
      class={cx(
        "ais-Menu-showMore",
        classes.showMore,
        !canToggleShowMore && cx("ais-Menu-showMore--disabled", classes.disabledShowMore),
      )}
      translations={labels}
      {isShowingMore}
      disabled={!canToggleShowMore}
      onClick={() => {
        toggleShowMore();
      }}
    />
  {/if}
</div>
