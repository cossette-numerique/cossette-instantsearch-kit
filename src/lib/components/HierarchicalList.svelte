<script lang="ts">
  import type { HierarchicalMenuRenderState } from "instantsearch.js/es/connectors/hierarchical-menu/connectHierarchicalMenu";

  import type { HierarchicalMenuClassNames } from "../widgets/HierarchicalMenu.svelte";
  import { cx } from "../utils/index.js";
  import Self from "./HierarchicalList.svelte";

  type HierarchicalListClassNames = Omit<
    HierarchicalMenuClassNames,
    "root" | "noRefinementRoot" | "showMore" | "disabledShowMore"
  >;

  type Props = {
    classes?: Partial<HierarchicalListClassNames>;
    items: HierarchicalMenuRenderState["items"];
    refine: HierarchicalMenuRenderState["refine"];
    createURL: HierarchicalMenuRenderState["createURL"];
    class?: string;
  };

  let { classes = {}, items, refine, createURL, class: className = "" }: Props = $props();
</script>

{#if items.length > 0}
  <ul class={cx("ais-HierarchicalMenu-list", classes.list, className)}>
    {#each items as item}
      <li
        class={cx(
          "ais-HierarchicalMenu-item",
          classes.item,
          item.data &&
            item.data.length > 0 &&
            cx("ais-HierarchicalMenu-item--parent", classes.parentItem),
          item.isRefined && cx("ais-HierarchicalMenu-item--selected", classes.selectedItem),
        )}
      >
        <a
          class={cx(
            "ais-HierarchicalMenu-link",
            classes.link,
            item.isRefined && cx("ais-HierarchicalMenu-link--selected", classes.selectedItemLink),
          )}
          href={createURL(item.value)}
          onclick={(event) => {
            event.preventDefault();
            refine(item.value);
          }}
          ><span class={cx("ais-HierarchicalMenu-label", classes.label)}>{item.label}</span><span
            class={cx("ais-HierarchicalMenu-count", classes.count)}>{item.count}</span
          ></a
        >
      </li>
      {#if item.data}
        <Self
          {classes}
          {refine}
          {createURL}
          class={cx("ais-HierarchicalMenu-list--child", classes.childList)}
          items={item.data}
        />
      {/if}
    {/each}
  </ul>
{/if}
