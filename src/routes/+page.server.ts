import type { PageServerLoad } from './$types';
import { getServerState } from '$lib';
import Search from './Search.svelte';

export const load: PageServerLoad = ({ url }) => getServerState(Search, url);
