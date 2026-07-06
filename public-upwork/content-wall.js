const wallState = {
  items: [],
  activeFilter: 'All',
  activeIndex: -1,
  activeMediaIndex: 0,
  lastFocusedCardId: ''
};

const els = {
  wall: document.querySelector('[data-content-wall]'),
  count: document.querySelector('[data-content-count]'),
  filters: [...document.querySelectorAll('[data-filter]')],
  modal: document.querySelector('[data-content-modal]'),
  modalPanel: document.querySelector('.content-modal-panel'),
  modalMedia: document.querySelector('[data-modal-media]'),
  modalCopy: document.querySelector('.content-modal-copy'),
  modalMeta: document.querySelector('[data-modal-meta]'),
  modalTitle: document.querySelector('[data-modal-title]'),
  modalRole: document.querySelector('[data-modal-role]'),
  modalCaptionHighlight: document.querySelector('[data-modal-caption-highlight]'),
  modalCopyAr: document.querySelector('[data-modal-copy-ar]'),
  modalCopyEn: document.querySelector('[data-modal-copy-en]'),
  copyPanelAr: document.querySelector('[data-copy-panel-ar]'),
  copyPanelEn: document.querySelector('[data-copy-panel-en]'),
  modalActions: document.querySelector('.content-modal-actions'),
  modalLink: document.querySelector('[data-modal-link]'),
  modalSource: document.querySelector('[data-modal-source]'),
  modalCounter: document.querySelector('[data-modal-counter]')
};

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function textDirection(value) {
  return /[\u0590-\u08ff]/.test(String(value ?? '')) ? 'rtl' : 'ltr';
}

function itemMatches(item, filter) {
  if (filter === 'All') return true;
  return item.lane === filter || item.tags?.includes(filter);
}

function visibleItems() {
  return wallState.items.filter((item) => item.image && itemMatches(item, wallState.activeFilter));
}

function itemMedia(item) {
  if (Array.isArray(item.media) && item.media.length) {
    return item.media
      .map((entry) => (typeof entry === 'string' ? { type: 'image', src: entry } : entry))
      .filter((entry) => entry?.src || entry?.poster);
  }

  const images = Array.isArray(item.images) && item.images.length ? item.images : [item.image].filter(Boolean);
  return images.map((src) => ({ type: 'image', src }));
}

function itemCover(item) {
  const first = itemMedia(item)[0];
  return item.image || first?.poster || first?.src || '';
}

function itemHasVideo(item) {
  return itemMedia(item).some((entry) => entry.type === 'video' && entry.src);
}

function renderWall() {
  if (!els.wall) return;

  const items = visibleItems();
  els.wall.innerHTML = items
    .map((item) => {
      const media = itemMedia(item);
      const cover = itemCover(item);
      return `
        <button
          class="content-card is-${escapeHtml(item.aspect || 'square')}${item.featured ? ' is-featured' : ''}${itemHasVideo(item) ? ' has-video' : ''}"
          type="button"
          data-item-id="${escapeHtml(item.id)}"
          aria-label="Open ${escapeHtml(item.title)}"
          style="--media-position: ${escapeHtml(item.objectPosition || '50% 50%')}"
        >
          <figure class="content-card-image">
            <img src="${escapeHtml(cover)}" alt="${escapeHtml(item.title)}" loading="lazy" />
            ${itemHasVideo(item) ? '<span class="content-card-play" aria-label="Video sample"></span>' : ''}
            ${media.length > 1 ? `<span class="content-card-slide-count" aria-label="${media.length} images">${media.length}</span>` : ''}
          </figure>
        </button>
      `;
    })
    .join('');

  if (els.count) {
    const suffix = wallState.activeFilter === 'All' ? 'selected pieces' : `matching ${wallState.activeFilter}`;
    els.count.textContent = `${items.length} ${suffix}`;
  }
}

function renderModalMedia(item) {
  const media = itemMedia(item);
  if (!media.length) {
    els.modalMedia.innerHTML = '';
    return;
  }

  els.modalMedia.innerHTML = `
    <div class="content-modal-gallery${media.length > 1 ? ' is-multi' : ''}" aria-label="${escapeHtml(item.title)} media">
      ${media
        .map(
          (entry, index) => `
            <figure class="${entry.type === 'video' ? 'is-video' : ''}">
              ${
                entry.type === 'video'
                  ? `<video controls playsinline preload="metadata" poster="${escapeHtml(entry.poster || '')}">
                      <source src="${escapeHtml(entry.src)}" type="${escapeHtml(entry.mime || 'video/mp4')}" />
                    </video>`
                  : `<img src="${escapeHtml(entry.src || entry.poster)}" alt="${escapeHtml(item.title)}${media.length > 1 ? `, image ${index + 1}` : ''}" />`
              }
            </figure>
          `
        )
        .join('')}
    </div>
  `;
}

function setFilter(filter) {
  closeModal({ clearHash: true });
  wallState.activeFilter = filter;
  els.filters.forEach((button) => {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
  renderWall();
}

function renderModal(item, visibleIndex, items) {
  if (!item || !els.modal) return;

  wallState.activeIndex = wallState.items.findIndex((entry) => entry.id === item.id);
  els.modal.hidden = false;
  document.documentElement.classList.add('has-open-modal');
  els.modalPanel?.classList.toggle('has-multiple-media', itemMedia(item).length > 1);
  els.modalPanel?.classList.toggle('has-video-media', itemHasVideo(item));
  if (els.modalCopy) els.modalCopy.scrollTop = 0;

  els.modalMeta.textContent = '';
  els.modalTitle.textContent = item.title;
  if (els.modalRole) {
    els.modalRole.textContent = item.role;
  }
  const copyAr = item.copyAr || '';
  const copyEn = item.copyEn || '';
  const primaryCopy = item.copyPrimary === 'ar' ? copyAr : copyEn || copyAr || item.caption;
  els.modalCaptionHighlight.textContent = item.captionHighlight || primaryCopy;
  els.modalCopyAr.textContent = copyAr;
  els.modalCopyEn.textContent = copyEn;
  els.copyPanelAr.hidden = !copyAr;
  els.copyPanelEn.hidden = !copyEn;
  els.modalCopyAr.dir = 'rtl';
  els.modalCopyAr.lang = 'ar';
  els.modalCopyEn.dir = 'ltr';
  els.modalCopyEn.lang = 'en';
  const direction = textDirection(primaryCopy);
  els.modalCaptionHighlight.dir = direction;
  els.modalCaptionHighlight.lang = direction === 'rtl' ? 'ar' : 'en';
  els.modalSource.textContent = '';

  renderModalMedia(item);

  if (item.url) {
    els.modalActions.hidden = false;
    els.modalLink.hidden = false;
    els.modalLink.href = item.url;
  } else {
    els.modalActions.hidden = true;
    els.modalLink.hidden = true;
    els.modalLink.removeAttribute('href');
  }

  window.location.hash = `work-${item.id}`;
}

function openItem(id) {
  const items = visibleItems();
  const visibleIndex = items.findIndex((entry) => entry.id === id);
  const item = items[visibleIndex];
  if (!item || !els.modal) return;

  const currentCard = document.activeElement?.closest?.('[data-item-id]');
  wallState.lastFocusedCardId = currentCard?.dataset.itemId || id;
  wallState.activeIndex = wallState.items.findIndex((entry) => entry.id === id);
  renderModal(item, visibleIndex, items);
  els.modal.querySelector('[data-modal-close]')?.focus();
}

function closeModal({ clearHash = true } = {}) {
  if (!els.modal || els.modal.hidden) return;
  els.modal.querySelectorAll('video').forEach((video) => {
    video.pause();
    video.currentTime = 0;
  });
  els.modal.hidden = true;
  document.documentElement.classList.remove('has-open-modal');
  els.modalPanel?.classList.remove('has-multiple-media', 'has-video-media');
  wallState.activeIndex = -1;
  wallState.activeMediaIndex = 0;

  if (clearHash && window.location.hash.startsWith('#work-')) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }

  if (wallState.lastFocusedCardId) {
    els.wall
      ?.querySelector(`[data-item-id="${CSS.escape(wallState.lastFocusedCardId)}"]`)
      ?.focus();
  }
}

function setupEvents() {
  els.filters.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.classList.contains('is-active')));
    button.addEventListener('click', () => setFilter(button.dataset.filter));
  });

  els.wall?.addEventListener('click', (event) => {
    const card = event.target.closest('[data-item-id]');
    if (!card) return;
    openItem(card.dataset.itemId);
  });

  els.modal?.addEventListener('click', (event) => {
    if (event.target.closest('[data-modal-close]')) closeModal();
  });

  document.addEventListener('keydown', (event) => {
    if (!els.modal || els.modal.hidden) return;
    if (event.key === 'Escape') closeModal();
  });

  window.addEventListener('hashchange', () => {
    if (window.location.hash.startsWith('#work-')) {
      openHashItem();
    } else {
      closeModal({ clearHash: false });
    }
  });
}

function openHashItem() {
  const hash = window.location.hash.replace(/^#work-/, '');
  if (!hash || hash === window.location.hash) return;
  openItem(hash);
}

async function initContentWall() {
  setupEvents();

  try {
    const response = await fetch('/content-wall-data.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`Content wall data returned ${response.status}`);
    const payload = await response.json();
    wallState.items = payload.items || [];
    renderWall();
    openHashItem();
  } catch (error) {
    if (els.wall) {
      els.wall.innerHTML = '<article class="content-loading">The content wall could not load.</article>';
    }
    if (els.count) {
      els.count.textContent = 'Archive unavailable';
    }
    console.error(error);
  }
}

initContentWall();
