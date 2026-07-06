const state = {
  files: [],
  jobs: [],
  selectedLogId: ''
};

const els = {
  videos: document.querySelector('#videos'),
  dropzone: document.querySelector('#dropzone'),
  selectedList: document.querySelector('#selectedList'),
  queueButton: document.querySelector('#queueButton'),
  formError: document.querySelector('#formError'),
  jobs: document.querySelector('#jobs'),
  queueCount: document.querySelector('#queueCount'),
  timeZone: document.querySelector('#timeZone'),
  refreshButton: document.querySelector('#refreshButton'),
  logOutput: document.querySelector('#logOutput'),
  logTitle: document.querySelector('#logTitle'),
  scheduleMode: document.querySelector('#scheduleMode'),
  privacy: document.querySelector('#privacy'),
  publishAt: document.querySelector('#publishAt'),
  madeForKids: document.querySelector('#madeForKids'),
  alteredContent: document.querySelector('#alteredContent'),
  notifySubscribers: document.querySelector('#notifySubscribers')
};

function two(value) {
  return String(value).padStart(2, '0');
}

function defaultDateTime() {
  const date = new Date(Date.now() + 30 * 60 * 1000);
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}T${two(
    date.getHours()
  )}:${two(date.getMinutes())}`;
}

function fileTitle(file) {
  return file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
}

function fileSize(bytes) {
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let unit = 0;
  while (size > 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size.toFixed(unit ? 1 : 0)} ${units[unit]}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function renderSelected() {
  els.queueButton.disabled = state.files.length === 0;

  if (!state.files.length) {
    els.selectedList.className = 'selected-list empty';
    els.selectedList.textContent = 'No files selected';
    return;
  }

  els.selectedList.className = 'selected-list';
  els.selectedList.innerHTML = '';

  state.files.forEach((file, index) => {
    const card = document.createElement('article');
    card.className = 'file-card';
    card.dataset.index = String(index);
    card.innerHTML = `
      <div class="file-name">
        <strong>${escapeHtml(file.name)}</strong>
        <span>${fileSize(file.size)}</span>
      </div>
      <label>
        Title
        <input data-field="title" value="${escapeHtml(fileTitle(file))}" maxlength="100" />
      </label>
      <label>
        Caption / description
        <textarea data-field="description"></textarea>
      </label>
      <label>
        Hashtags
        <input data-field="tags" placeholder="shorts, launch, behindthescenes" />
      </label>
      <label>
        Publish at
        <input data-field="publishAt" type="datetime-local" value="${els.publishAt.value}" />
      </label>
      <label>
        Visibility
        <select data-field="privacy">
          <option value="public">Public</option>
          <option value="unlisted">Unlisted</option>
          <option value="private">Private</option>
        </select>
      </label>
    `;
    card.querySelector('[data-field="privacy"]').value = els.privacy.value;
    els.selectedList.append(card);
  });
}

function collectItem(card) {
  const value = (field) => card.querySelector(`[data-field="${field}"]`)?.value || '';
  return {
    title: value('title'),
    description: value('description'),
    tags: value('tags'),
    publishAt: value('publishAt') || els.publishAt.value,
    privacy: value('privacy') || els.privacy.value,
    scheduleMode: els.scheduleMode.value,
    madeForKids: els.madeForKids.value,
    alteredContent: els.alteredContent.value,
    notifySubscribers: els.notifySubscribers.value,
    timeZone: els.timeZone.textContent
  };
}

async function queueFiles() {
  els.formError.textContent = '';
  if (!state.files.length) return;

  const cards = [...document.querySelectorAll('.file-card')];
  const items = cards.map(collectItem);
  const missingTitle = items.some((item) => !item.title.trim());
  const missingDate = items.some((item) => !item.publishAt);

  if (missingTitle || missingDate) {
    els.formError.textContent = 'Every selected file needs a title and publish time.';
    return;
  }

  const data = new FormData();
  state.files.forEach((file) => data.append('videos', file));
  data.append('items', JSON.stringify(items));

  els.queueButton.disabled = true;
  els.queueButton.textContent = 'Queuing...';

  try {
    const response = await fetch('/api/jobs', {
      method: 'POST',
      body: data
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || 'Could not queue files.');
    state.files = [];
    els.videos.value = '';
    renderSelected();
    await loadJobs();
  } catch (error) {
    els.formError.textContent = error.message;
  } finally {
    els.queueButton.textContent = 'Add to queue';
    els.queueButton.disabled = state.files.length === 0;
  }
}

function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'No date';
  return date.toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}

function renderJobs() {
  els.queueCount.textContent = `${state.jobs.length} ${state.jobs.length === 1 ? 'job' : 'jobs'}`;

  if (!state.jobs.length) {
    els.jobs.className = 'jobs empty';
    els.jobs.textContent = 'No queued jobs';
    return;
  }

  els.jobs.className = 'jobs';
  els.jobs.innerHTML = '';

  state.jobs.forEach((job) => {
    const card = document.createElement('article');
    card.className = 'job-card';
    card.innerHTML = `
      <div class="job-main">
        <strong>${escapeHtml(job.metadata.title)}</strong>
        <span>${escapeHtml(job.file.originalName)}</span>
        <p class="meta-line">${job.metadata.scheduleMode === 'youtube' ? 'YouTube scheduled publish' : 'Local timed upload'} · ${job.metadata.scheduleMode === 'youtube' ? 'scheduled in Studio' : job.metadata.privacy} · ${formatDate(job.metadata.publishAt)}</p>
        ${job.lastError ? `<p class="error">${escapeHtml(job.lastError)}</p>` : ''}
      </div>
      <div class="job-actions">
        <span class="badge ${job.status}">${job.status}</span>
        <button class="secondary" data-action="log" data-id="${job.id}" type="button">Log</button>
        ${
          job.status === 'failed'
            ? `<button data-action="retry" data-id="${job.id}" type="button">Retry</button>`
            : ''
        }
        ${
          job.status === 'queued'
            ? `<button class="secondary" data-action="cancel" data-id="${job.id}" type="button">Cancel</button>`
            : ''
        }
      </div>
    `;
    els.jobs.append(card);
  });
}

async function loadJobs() {
  const response = await fetch('/api/jobs');
  state.jobs = await response.json();
  renderJobs();
  if (state.selectedLogId) await loadLog(state.selectedLogId);
}

async function postAction(id, action) {
  await fetch(`/api/jobs/${id}/${action}`, { method: 'POST' });
  await loadJobs();
}

async function loadLog(id) {
  state.selectedLogId = id;
  const job = state.jobs.find((item) => item.id === id);
  els.logTitle.textContent = job ? job.metadata.title : id;
  const response = await fetch(`/api/jobs/${id}/log`);
  const text = await response.text();
  els.logOutput.textContent = text || 'No log lines yet.';
}

els.videos.addEventListener('change', () => {
  state.files = [...els.videos.files];
  renderSelected();
});

['dragenter', 'dragover'].forEach((eventName) => {
  els.dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    els.dropzone.classList.add('is-dragging');
  });
});

['dragleave', 'drop'].forEach((eventName) => {
  els.dropzone.addEventListener(eventName, () => {
    els.dropzone.classList.remove('is-dragging');
  });
});

els.dropzone.addEventListener('drop', (event) => {
  event.preventDefault();
  const files = [...event.dataTransfer.files].filter((file) => file.type.startsWith('video/'));
  if (!files.length) return;
  state.files = files;
  renderSelected();
});

els.queueButton.addEventListener('click', queueFiles);
els.refreshButton.addEventListener('click', loadJobs);

els.jobs.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { id, action } = button.dataset;
  if (action === 'log') await loadLog(id);
  if (action === 'retry') await postAction(id, 'retry');
  if (action === 'cancel') await postAction(id, 'cancel');
});

[els.publishAt, els.privacy].forEach((input) => {
  input.addEventListener('change', () => {
    document.querySelectorAll('.file-card').forEach((card) => {
      const publishAt = card.querySelector('[data-field="publishAt"]');
      const privacy = card.querySelector('[data-field="privacy"]');
      if (publishAt) publishAt.value = els.publishAt.value;
      if (privacy) privacy.value = els.privacy.value;
    });
  });
});

async function init() {
  els.publishAt.value = defaultDateTime();
  const config = await fetch('/api/config').then((response) => response.json());
  els.timeZone.textContent = config.timeZone || 'Local time';
  renderSelected();
  await loadJobs();
  setInterval(loadJobs, 5000);
}

init();
