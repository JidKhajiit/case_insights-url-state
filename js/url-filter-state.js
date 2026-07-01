(function () {
  'use strict';

  const DEBOUNCE_MS = 300;
  const DESKTOP_MQ = '(min-width: 900px) and (max-width: 1200px)';

  function initUrlFilterState(config) {
    const { onChange, onLog } = config;
    let debounceTimer;
    let pendingSearchSync = false;
    let lastSubmittedSearch = '';

    function getParams() {
      return new URLSearchParams(window.location.search);
    }

    function getState() {
      const p = getParams();
      const mq = window.matchMedia(DESKTOP_MQ);
      const defaultPerPage = mq.matches ? 9 : 8;
      return {
        search: p.get('search') || '',
        tag: p.get('tag') || 'all',
        page: Number(p.get('page') || 1),
        perPage: Number(p.get('perPage') || defaultPerPage),
      };
    }

    function updateParams(updates, { immediate } = {}) {
      const params = getParams();
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === '' || value === 'all' || (key === 'page' && value === 1)) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });
      const qs = params.toString();
      const url = qs ? `?${qs}` : window.location.pathname;
      history.replaceState(null, '', url);
      const state = getState();
      onLog?.('updateParams', state);
      onChange(state);
    }

    function setSearchInput(value, { debounced } = {}) {
      pendingSearchSync = true;
      lastSubmittedSearch = value;
      clearTimeout(debounceTimer);
      const apply = () => updateParams({ search: value || null, page: null });
      if (debounced) debounceTimer = setTimeout(apply, DEBOUNCE_MS);
      else apply();
    }

    function syncFromUrl(searchInputEl) {
      const state = getState();
      if (!pendingSearchSync && searchInputEl && searchInputEl.value !== state.search) {
        searchInputEl.value = state.search;
      }
      if (state.search === lastSubmittedSearch) pendingSearchSync = false;
      return state;
    }

    function initResponsivePerPage() {
      const mq = window.matchMedia(DESKTOP_MQ);
      const sync = () => {
        const desired = mq.matches ? 9 : 8;
        const current = Number(getParams().get('perPage') || desired);
        if (current !== desired) updateParams({ perPage: desired, page: null });
      };
      mq.addEventListener('change', sync);
      sync();
    }

    initResponsivePerPage();

    return { getState, updateParams, setSearchInput, syncFromUrl };
  }

  window.initUrlFilterState = initUrlFilterState;
})();
