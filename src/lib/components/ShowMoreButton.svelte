<script module lang="ts">
  export type ShowMoreButtonTextOptions = {
    /**
     * Whether the widget is showing more items or not.
     */
    isShowingMore: boolean;
  };

  export type ShowMoreButtonTranslations = {
    /**
     * Alternative text for the "Show more" button.
     */
    showMoreButtonText(options: ShowMoreButtonTextOptions): string;
  };
</script>

<script lang="ts">
  import type { Snippet } from "svelte";

  type Props = {
    class?: string;
    disabled: boolean;
    translations: ShowMoreButtonTranslations;
    isShowingMore: boolean;
    onClick: (event: MouseEvent) => void;
    children?: Snippet;
  };

  let {
    class: className,
    disabled,
    translations,
    isShowingMore,
    onClick,
  }: Props = $props();
</script>

<button class={className} {disabled} onclick={onClick}
  >{translations.showMoreButtonText({ isShowingMore })}</button
>
