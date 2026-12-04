const directory = document.querySelector('.directory');
const filters = document.getElementById('filters');
const search = document.getElementById('search');
const availability = document.getElementById('availability');
const phase = document.getElementById('phase');
const results = document.getElementById('results');
const pagination = document.getElementById('pagination');
const previous = document.getElementById('previous');
const next = document.getElementById('next');

const pageSize = 24;
const sourceRoot = 'https://github.com/probal2005/New-Mini-Projects';
let currentPage = 1;

const live = [...directory.querySelectorAll('a')].map((card) => ({
  card,
  folder: decodeURIComponent(card.getAttribute('href').split('/')[0]),
  originalPath: card.dataset.originalPath,
  title: card.querySelector('h2').textContent,
  live: true,
}));
const entries = [...live];

function statusLabel(text) {
  const label = document.createElement('span');
  label.className = 'status-label';
  label.textContent = text;
  return label;
}

for (const entry of live) entry.card.append(statusLabel('Open live tool'));

function readInventory(csv) {
  // The inventory writer quotes every field and escapes embedded quotes by doubling them.
  const rowPattern = /^"((?:[^"]|"")*)","((?:[^"]|"")*)","((?:[^"]|"")*)","((?:[^"]|"")*)","((?:[^"]|"")*)","((?:[^"]|"")*)"$/;
  return csv.trimEnd().split(/\r?\n/).slice(1).map((line) => {
    const match = line.match(rowPattern);
    if (!match) throw new Error('Malformed project inventory.');
    const [phase, type, status, unit, path] = match.slice(1).map((value) => value.replaceAll('""', '"'));
    return { phase, type, status, unit, path };
  });
}

function pendingCard(project) {
  const anchor = document.createElement('a');
  const mode = project.unit === 'Root script' ? 'blob' : 'tree';
  anchor.href = sourceRoot + '/' + mode + '/main/' + encodeURIComponent(project.path);
  anchor.className = 'panel';
  anchor.dataset.pending = '';
  const title = document.createElement('h2');
  title.textContent = project.path;
  const type = document.createElement('p');
  type.textContent = project.type + ' · Phase ' + Number(project.phase);
  anchor.append(title, type, statusLabel('Awaiting rebuild · View source'));
  return anchor;
}

function render() {
  const query = search.value.trim().toLowerCase();
  const matched = entries.filter((entry) => (
    (availability.value === 'all' || entry.live === (availability.value === 'live')) &&
    (!phase.value || entry.phase === phase.value) &&
    (!query || [entry.title, entry.folder, entry.type].some((part) => part?.toLowerCase().includes(query)))
  ));
  const limit = availability.value === 'live' ? Math.max(pageSize, live.length) : pageSize;
  const pages = Math.max(1, Math.ceil(matched.length / limit));
  currentPage = Math.min(currentPage, pages);
  const offset = (currentPage - 1) * limit;
  directory.replaceChildren(...matched.slice(offset, offset + limit).map((entry) => entry.card));
  results.textContent = matched.length ? (offset + 1) + '–' + Math.min(offset + limit, matched.length) + ' of ' + matched.length : 'No matching projects';
  pagination.hidden = pages < 2;
  previous.disabled = currentPage <= 1;
  next.disabled = currentPage >= pages;
  document.getElementById('page-label').textContent = 'Page ' + currentPage + ' of ' + pages;
}

filters.addEventListener('submit', (event) => event.preventDefault());
filters.addEventListener('input', () => { currentPage = 1; render(); });
previous.addEventListener('click', () => { currentPage--; render(); });
next.addEventListener('click', () => { currentPage++; render(); });

async function loadDirectory() {
  try {
    const response = await fetch('docs/reengineering-projects.csv');
    if (!response.ok) throw new Error('Could not load inventory.');
    const inventory = readInventory(await response.text());
    for (const project of inventory) {
      if (project.status === 'Verified') {
        const folder = project.unit === 'Root script' ? project.path.replace(/\.py$/, '') : project.path;
        Object.assign(live.find((entry) => entry.folder === folder || entry.originalPath === project.path) ?? {}, project);
      } else {
        entries.push({ ...project, title: project.path, card: pendingCard(project), live: false });
      }
    }
    for (const value of [...new Set(inventory.map((item) => item.phase))].sort()) {
      phase.add(new Option(value === 'Completed' ? 'Before Phase 1' : 'Phase ' + Number(value), value));
    }
    document.getElementById('catalog-total').textContent = entries.length;
    document.getElementById('live-total').textContent = live.length;
    document.getElementById('summary').hidden = false;
    filters.hidden = false;
    render();
  } catch {
    document.getElementById('catalog-message').textContent = 'The full directory is temporarily unavailable. Live tools are listed below.';
  }
}
loadDirectory();
