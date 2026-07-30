<script lang="ts">
  import { untrack } from "svelte";
  import { connectBreadcrumb } from "instantsearch.js/es/connectors";
  import type { BreadcrumbConnectorParams } from "instantsearch.js/es/connectors/breadcrumb/connectBreadcrumb";

  import connect from "../connect.js";
  import { cx } from "../utils/index.js";

  type Breadcrumbclasses = {
    root: string;
    noRefinementRoot: string;
    list: string;
    item: string;
    selectedItem: string;
    separator: string;
    link: string;
  };

  type BreadcrumbTranslations = {
    rootElementText: string;
  };

  type Props = BreadcrumbConnectorParams & {
    classes?: Partial<Breadcrumbclasses>;
    translations?: Partial<BreadcrumbTranslations>;
  };

  let {
    attributes,
    separator = ">",
    rootPath = undefined,
    transformItems = undefined,
    translations = {},
    classes = {},
  }: Props = $props();

  const labels = untrack(() => ({
    rootElementText: "Home",
    ...translations,
  }));

  const store = untrack(() => connect(
    connectBreadcrumb,
    {
      attributes,
      rootPath,
      transformItems,
    },
    { $$widgetType: "svelte-instantsearch.Breadcrumb" },
  ));
  let { canRefine, createURL, items, refine } = $derived($store);
</script>

<div
  class={cx(
    "ais-Breadcrumb",
    classes.root,
    !canRefine && cx("ais-Breadcrumb--noRefinement", classes.noRefinementRoot),
  )}
>
  <ul class={cx("ais-Breadcrumb-list", classes.list)}>
    <li
      class={cx(
        "ais-Breadcrumb-item",
        classes.item,
        !canRefine && cx("ais-Breadcrumb-item--selected", classes.selectedItem),
      )}
    >
      <a
        href={createURL(null)}
        onclick={(event) => {
          event.preventDefault();
          refine(null);
        }}
        class={cx("ais-Breadcrumb-link", classes.link)}
      >
        {labels.rootElementText}
      </a>
    </li>

    {#each items as item, index}
      {@const isLast = index === items.length - 1}
      <li
        class={cx(
          "ais-Breadcrumb-item",
          classes.item,
          isLast && cx("ais-Breadcrumb-item--selected", classes.selectedItem),
        )}
      >
        <span aria-hidden="true" class={cx("ais-Breadcrumb-separator", classes.separator)}>
          {separator}
        </span>

        {#if isLast}
          {item.label}
        {:else}
          <a
            class={cx("ais-Breadcrumb-link", classes.link)}
            href={createURL(item.value)}
            onclick={(event) => {
              event.preventDefault();
              refine(item.value);
            }}
          >
            {item.label}
          </a>
        {/if}
      </li>
    {/each}
  </ul>
</div>
