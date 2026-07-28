import type { Connector, UiState, Widget, WidgetDescription } from 'instantsearch.js';
import type { IndexWidget } from 'instantsearch.js/es/widgets/index/index';
import type { SearchParameters } from 'algoliasearch-helper';
import algoliasearchHelper from 'algoliasearch-helper';
import { readable, writable, type Readable } from 'svelte/store';

import { getInstantSearchContext } from './context/instantSearchContext.js';
import { getIndexContext } from './context/indexContext.js';
import { onDestroyClientSide } from './utils/onDestroyClientSide.js';

function createSearchResults<THit>(state: SearchParameters) {
	return new algoliasearchHelper.SearchResults<THit>(
		state,
		[
			{
				query: state.query ?? '',
				page: state.page ?? 0,
				hitsPerPage: state.hitsPerPage ?? 20,
				hits: [],
				nbHits: 0,
				nbPages: 0,
				params: '',
				exhaustiveNbHits: true,
				exhaustiveFacetsCount: true,
				processingTimeMS: 0,
				index: state.index
			}
		],
		{
			/** used by connectors to prevent persisting these results */
			__isArtificial: true
		}
	);
}

function getIndexSearchResults(indexWidget: IndexWidget) {
	const helper = indexWidget.getHelper()!;
	const results = indexWidget.getResults() || createSearchResults(helper.state);
	const scopedResults = indexWidget.getScopedResults().map((scopedResult) => {
		const fallbackResults =
			scopedResult.indexId === indexWidget.getIndexId()
				? results
				: createSearchResults(scopedResult.helper.state);

		return {
			...scopedResult,
			results: scopedResult.results || fallbackResults
		};
	});

	return { results, scopedResults };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ExtractStateType<T extends (...args: any) => any> = Parameters<Parameters<T>[0]>[0];
type AdditionalWidgetProperties = Partial<Widget<WidgetDescription>>;

export default function connect<
	T extends Connector<WidgetDescription, Record<string, unknown>>
>(
	connector: T,
	widgetParams: Parameters<ReturnType<T>>[0] = {},
	additionalWidgetProperties: AdditionalWidgetProperties = {}
): Readable<ExtractStateType<T>> {
	const search = getInstantSearchContext();
	const parentIndex = getIndexContext();

	const writableState = writable<ExtractStateType<T>>();
	const widget = {
		...connector(writableState.set)(widgetParams),
		...additionalWidgetProperties
	};

	parentIndex.addWidgets([widget as Widget]);

	onDestroyClientSide(() => {
		parentIndex.removeWidgets([widget as Widget]);
	});

	let initialState: ExtractStateType<T> = {} as ExtractStateType<T>;

	if (widget.getWidgetRenderState) {
		const helper = parentIndex.getHelper()!;
		const uiState = parentIndex.getWidgetUiState<UiState>({})[parentIndex.getIndexId()];
		helper.state =
			widget.getWidgetSearchParameters?.(helper.state, { uiState }) || helper.state;
		const { results, scopedResults } = getIndexSearchResults(parentIndex);

		const { widgetParams: _widgetParams, ...renderState } = widget.getWidgetRenderState({
			helper,
			parent: parentIndex,
			instantSearchInstance: search,
			results,
			scopedResults,
			state: helper.state,
			renderState: search.renderState,
			templatesConfig: search.templatesConfig,
			createURL: parentIndex.createURL,
			searchMetadata: {
				isSearchStalled: search.status === 'stalled'
			},
			error: search.error,
			status: search.status
		});

		initialState = renderState as ExtractStateType<T>;
	}

	writableState.set(initialState);

	return readable<ExtractStateType<T>>(initialState, (set) => writableState.subscribe(set));
}
