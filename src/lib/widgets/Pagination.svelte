<script lang="ts">
  import { untrack } from "svelte";
  import { connectPagination } from "instantsearch.js/es/connectors";
  import type { PaginationConnectorParams } from "instantsearch.js/es/connectors/pagination/connectPagination";

  import PaginationItem from "../components/PaginationItem.svelte";
  import connect from "../connect.js";
  import { cx } from "../utils/index.js";

  type PaginationClasses = {
    root: string;
    noRefinementRoot: string;
    list: string;
    item: string;
    firstPageItem: string;
    previousPageItem: string;
    pageItem: string;
    selectedItem: string;
    disabledItem: string;
    nextPageItem: string;
    lastPageItem: string;
    link: string;
  };

  type PageItemTextOptions = {
    currentPage: number;
    nbPages: number;
  };

  type PaginationTranslations = {
    firstPageItemText: string;
    previousPageItemText: string;
    nextPageItemText: string;
    lastPageItemText: string;
    pageItemText(options: PageItemTextOptions): string;
    firstPageItemAriaLabel: string;
    previousPageItemAriaLabel: string;
    nextPageItemAriaLabel: string;
    lastPageItemAriaLabel: string;
    pageItemAriaLabel(options: PageItemTextOptions): string;
  };

  type Props = PaginationConnectorParams & {
    classes?: Partial<PaginationClasses>;
    translations?: Partial<PaginationTranslations>;
    showFirst?: boolean;
    showPrevious?: boolean;
    showNext?: boolean;
    showLast?: boolean;
  };

  let {
    padding = undefined,
    totalPages = undefined,
    showFirst = true,
    showPrevious = true,
    showNext = true,
    showLast = true,
    translations = {},
    classes = {},
  }: Props = $props();

  const labels: PaginationTranslations = untrack(() => ({
    firstPageItemText: "‹‹",
    previousPageItemText: "‹",
    nextPageItemText: "›",
    lastPageItemText: "››",
    pageItemText: ({ currentPage }) => String(currentPage),
    firstPageItemAriaLabel: "First",
    previousPageItemAriaLabel: "Previous",
    nextPageItemAriaLabel: "Next",
    lastPageItemAriaLabel: "Last",
    pageItemAriaLabel: ({ currentPage }) => `Page ${currentPage}`,
    ...translations,
  }));

  const store = untrack(() => connect(
    connectPagination,
    { padding, totalPages },
    { $$widgetType: "svelte-instantsearch.pagination" },
  ));
  let { nbPages, pages, currentRefinement, createURL, refine, isFirstPage, isLastPage } =
    $derived($store);

  const firstPageIndex = 0;
  let previousPageIndex = $derived(currentRefinement - 1);
  let nextPageIndex = $derived(currentRefinement + 1);
  let lastPageIndex = $derived(nbPages - 1);
</script>

<div
  class={cx(
    "ais-Pagination",
    classes.root,
    currentRefinement <= 1 && cx("ais-Pagination--noRefinement", classes.noRefinementRoot),
  )}
>
  <ul class={cx("ais-Pagination-list", classes.list)}>
    {#if showFirst}
      <PaginationItem
        isDisabled={isFirstPage}
        itemClass={cx(
          "ais-Pagination-item--firstPage",
          classes.firstPageItem,
          isFirstPage && classes.disabledItem,
        )}
        anchorClass={classes.link}
        ariaLabel={labels.firstPageItemAriaLabel}
        href={createURL(firstPageIndex)}
        onClick={() => refine(firstPageIndex)}>{labels.firstPageItemText}</PaginationItem
      >
    {/if}
    {#if showPrevious}
      <PaginationItem
        isDisabled={isFirstPage}
        itemClass={cx(
          "ais-Pagination-item--previousPage",
          classes.previousPageItem,
          isFirstPage && classes.disabledItem,
        )}
        anchorClass={classes.link}
        ariaLabel={labels.previousPageItemAriaLabel}
        href={createURL(previousPageIndex)}
        onClick={() => refine(previousPageIndex)}>{labels.previousPageItemText}</PaginationItem
      >{/if}
    {#each pages as page}
      <PaginationItem
        isDisabled={false}
        itemClass={cx(
          "ais-Pagination-item--page",
          classes.pageItem,
          page === currentRefinement && cx("ais-Pagination-item--selected", classes.selectedItem),
        )}
        anchorClass={classes.link}
        ariaLabel={labels.pageItemAriaLabel({ currentPage: page + 1, nbPages })}
        href={createURL(page)}
        onClick={() => refine(page)}
        >{labels.pageItemText({ currentPage: page + 1, nbPages })}</PaginationItem
      >{/each}
    {#if showNext}
      <PaginationItem
        isDisabled={isLastPage}
        itemClass={cx(
          "ais-Pagination-item--nextPage",
          classes.nextPageItem,
          isLastPage && classes.disabledItem,
        )}
        anchorClass={classes.link}
        ariaLabel={labels.nextPageItemAriaLabel}
        href={createURL(nextPageIndex)}
        onClick={() => refine(nextPageIndex)}>{labels.nextPageItemText}</PaginationItem
      >{/if}
    {#if showLast}
      <PaginationItem
        isDisabled={isLastPage}
        itemClass={cx(
          "ais-Pagination-item--lastPage",
          classes.lastPageItem,
          isLastPage && classes.disabledItem,
        )}
        anchorClass={classes.link}
        ariaLabel={labels.lastPageItemAriaLabel}
        href={createURL(lastPageIndex)}
        onClick={() => refine(lastPageIndex)}>{labels.lastPageItemText}</PaginationItem
      >{/if}
  </ul>
</div>
