/*
 * Collection grid: lists in-stock products before sold-out ones.
 * Liquid only sorts one page at a time, so the grid requests the in-stock
 * results first and the sold-out results after them. Shopper filters and the
 * selected sort order apply within each group.
 */
(() => {
  const PARAM = 'filter.v.availability';
  const PAGE_SIZE = 16;
  let generation = 0;
  let loading = false;

  const getGrid = () => document.getElementById('product-grid');

  function buildUrl(params, availability) {
    const query = new URLSearchParams(params);
    query.delete('page');
    query.set(PARAM, availability);
    query.set('section_id', document.querySelector('.fp-collection-layout').dataset.sectionId);
    return `${window.location.pathname}?${query}`;
  }

  async function fetchPage(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Collection request failed: ${response.status}`);
    const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
    return {
      items: [...doc.querySelectorAll('#product-grid > li')],
      next: doc.getElementById('fcs-load-more')?.dataset.nextUrl,
    };
  }

  // `next` is the following page of the current group; `then` is the first
  // page of the sold-out group, used once the in-stock pages run out.
  function setButton(grid, next, then) {
    let button = document.getElementById('fcs-load-more');
    if (!next) {
      next = then;
      then = '';
    }
    if (!next) {
      button?.remove();
      return;
    }
    if (!button) {
      button = document.createElement('button');
      button.id = 'fcs-load-more';
      button.type = 'button';
      button.className = 'fcs-load-more-btn';
      button.textContent = 'Load More';
      grid.after(button);
    }
    button.dataset.nextUrl = next;
    button.dataset.thenUrl = then || '';
  }

  async function apply(params) {
    const grid = getGrid();
    const current = ++generation;
    const hasAvailabilityFilter = document.querySelector('.fcs-filter-item[data-alias="availability"]');
    // A shopper who filtered to one availability value needs no reordering.
    if (!grid || !hasAvailabilityFilter || params.getAll(PARAM).length === 1) return;

    grid.style.visibility = 'hidden';
    try {
      let { items, next } = await fetchPage(buildUrl(params, 1));
      let then = buildUrl(params, 0);
      if (!next && items.length < PAGE_SIZE) {
        const soldOut = await fetchPage(then);
        items = items.concat(soldOut.items);
        next = soldOut.next;
        then = '';
      }
      if (current !== generation || !grid.isConnected) return;
      grid.replaceChildren(...items);
      setButton(grid, next, then);
    } catch (error) {
      // Keep the server-rendered order if the requests fail.
      console.error(error);
    } finally {
      grid.style.visibility = '';
    }
  }

  async function loadMore() {
    const grid = getGrid();
    const button = document.getElementById('fcs-load-more');
    if (loading || !grid || !button || grid.style.visibility === 'hidden') return;

    loading = true;
    button.classList.add('loading');
    try {
      const page = await fetchPage(button.dataset.nextUrl);
      if (!button.isConnected) return;
      grid.append(...page.items);
      setButton(grid, page.next, button.dataset.thenUrl);
    } catch (error) {
      console.error(error);
    } finally {
      loading = false;
      button.classList.remove('loading');
    }
  }

  document.addEventListener('click', (event) => {
    if (event.target.closest('#fcs-load-more')) loadMore();
  });

  window.addEventListener('scroll', () => {
    const button = document.getElementById('fcs-load-more');
    if (button && button.getBoundingClientRect().top < window.innerHeight + 200) loadMore();
  });

  window.fcsStockOrder = { apply };
})();
