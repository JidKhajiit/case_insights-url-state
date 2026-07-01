document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('search');
  const grid = document.getElementById('grid');
  const pagination = document.getElementById('pagination');
  const tagsEl = document.getElementById('tags');
  const urlDisplay = document.getElementById('url-display');
  const logEl = document.getElementById('log');

  function log(event, data) {
    logEl.textContent = `[${new Date().toLocaleTimeString()}] ${event}\n${JSON.stringify(data, null, 2)}\n\n` + logEl.textContent.slice(0, 2000);
  }

  const api = initUrlFilterState({
    onLog: log,
    onChange: render,
  });

  MOCK_TAGS.forEach((tag) => {
    const btn = document.createElement('button');
    btn.className = 'tag';
    btn.textContent = tag;
    btn.setAttribute('data-tag', tag);
    btn.setAttribute('role', 'tab');
    btn.addEventListener('click', () => api.updateParams({ tag: tag === 'all' ? null : tag, page: null }));
    tagsEl.appendChild(btn);
  });

  searchInput.addEventListener('input', () => api.setSearchInput(searchInput.value, { debounced: true }));
  document.getElementById('clear-search').addEventListener('click', () => {
    searchInput.value = '';
    api.setSearchInput('');
  });

  window.addEventListener('popstate', () => {
    api.syncFromUrl(searchInput);
    render(api.getState());
  });

  function filterPosts(state) {
    let items = [...MOCK_POSTS];
    if (state.tag !== 'all') items = items.filter((p) => p.tag === state.tag);
    if (state.search) {
      const q = state.search.toLowerCase();
      items = items.filter((p) => p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q));
    }
    return items;
  }

  function render(state) {
    state = state || api.syncFromUrl(searchInput);
    urlDisplay.textContent = window.location.href;

    tagsEl.querySelectorAll('.tag').forEach((t) => {
      const active = (t.getAttribute('data-tag') || 'all') === state.tag;
      t.classList.toggle('tag--active', active);
    });

    const filtered = filterPosts(state);
    const totalPages = Math.max(1, Math.ceil(filtered.length / state.perPage));
    const page = Math.min(state.page, totalPages);
    const slice = filtered.slice((page - 1) * state.perPage, page * state.perPage);

    grid.innerHTML = slice.map((p) => `
      <article class="card">
        <div class="card__tag">${p.tag}</div>
        <h3>${p.title}</h3>
        <p style="color:#94a3b8;font-size:13px;margin-top:8px">${p.excerpt}</p>
      </article>`).join('') || '<p style="color:#94a3b8">Ничего не найдено</p>';

    pagination.innerHTML = '';
    for (let i = 1; i <= totalPages; i++) {
      const btn = document.createElement('button');
      btn.className = 'page-btn' + (i === page ? ' page-btn--active' : '');
      btn.textContent = String(i);
      btn.addEventListener('click', () => api.updateParams({ page: i }));
      pagination.appendChild(btn);
    }
  }

  render(api.getState());
});
