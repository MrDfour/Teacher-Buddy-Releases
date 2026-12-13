/* =====================================================
   Teacher Buddy — landing page logic
   OS-aware downloads · live release data · live board
   ===================================================== */

const CONFIG = {
  owner: 'MrDfour',
  repo: 'Teacher-Buddy-Releases',
  webUrl: 'https://teacher-buddy.pages.dev/',
  releasesUrl: 'https://github.com/MrDfour/Teacher-Buddy-Releases/releases/latest',
};

const REPOSITORY_URL = `https://github.com/${CONFIG.owner}/${CONFIG.repo}/releases/latest`;

// Direct asset URLs (filled by the GitHub API; fall back to the release page)
const downloads = {
  win: REPOSITORY_URL,
  android: REPOSITORY_URL,
  linux: REPOSITORY_URL,
};

const OS_LABEL = {
  win: 'Windows',
  android: 'Android',
  linux: 'Linux',
};

let currentView = 'attendance';
let detectedOS = 'win';

document.addEventListener('DOMContentLoaded', () => {
  setYear();
  setBoardDate();
  initOSDetection();
  fetchLatestRelease();
  initHeader();
  initBoardTabs();
  initBoard();
});

/* ---------- small utilities ---------- */

function humanSize(bytes) {
  if (!bytes) return '';
  if (bytes >= 1e6) return `${Math.round(bytes / 1e6)} MB`;
  if (bytes >= 1e3) return `${Math.round(bytes / 1e3)} KB`;
  return `${bytes} B`;
}

function setYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
}

function setBoardDate() {
  const el = document.getElementById('board-date');
  if (!el) return;
  const d = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  el.textContent = `Clase de hoy · ${d}`;
}

/* ---------- header shadow ---------- */

function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------- OS detection ---------- */

function detectOS() {
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('android')) return 'android';
  if (ua.includes('linux')) return 'linux';
  if (ua.includes('win')) return 'win';
  if (ua.includes('mac')) return 'mac';
  return 'win'; // sensible default for unknown desktop
}

function initOSDetection() {
  const os = detectOS();
  detectedOS = os;
  const btn = document.getElementById('hero-download');
  const note = document.getElementById('detected-os');

  if (os === 'mac') {
    // No native macOS build yet — point them to the web app.
    if (btn) {
      btn.href = CONFIG.webUrl;
      btn.target = '_blank';
      btn.rel = 'noopener';
      const label = document.getElementById('hero-os-label');
      if (label) label.textContent = 'Probar en la web';
    }
    if (note) note.textContent = 'No hay instalador para macOS todavía, pero puedes probarlo en la web.';
    return;
  }

  if (btn) {
    const label = document.getElementById('hero-os-label');
    if (label) label.textContent = `Descargar para ${OS_LABEL[os]}`;
    btn.href = downloads[os];
  }
  if (note) note.textContent = `Detectamos que usas ${OS_LABEL[os]}: te sugerimos ese archivo.`;
}

/* ---------- GitHub release metadata ---------- */

async function fetchLatestRelease() {
  try {
    const res = await fetch(`https://api.github.com/repos/${CONFIG.owner}/${CONFIG.repo}/releases/latest`);
    if (!res.ok) return;
    const data = await res.json();

    // version badge
    const v = document.getElementById('hero-version');
    if (v && data.tag_name) v.textContent = data.tag_name;

    const assets = Array.isArray(data.assets) ? data.assets : [];
    const pick = (fn) => assets.find(fn);
    const bySize = (url) => {
      const a = assets.find((x) => x.browser_download_url === url);
      return a ? humanSize(a.size) : '';
    };

    const win = pick((a) => /\.(exe|msi)$/i.test(a.name));
    const apk = pick((a) => /\.apk$/i.test(a.name));
    const linux = pick((a) => /\.(AppImage|deb)$/i.test(a.name)) || pick((a) => /\.AppImage$/i.test(a.name));

    if (win) setBtn('dl-win', win, 'win');
    if (apk) setBtn('dl-android', apk, 'android');
    if (linux) setBtn('dl-linux', linux, 'linux');

    // re-point the hero CTA to the direct asset for the detected OS
    const heroBtn = document.getElementById('hero-download');
    if (detectedOS !== 'mac' && heroBtn && downloads[detectedOS]) {
      heroBtn.href = downloads[detectedOS];
    }

    // reflect sizes on the download cards
    setMetaSize('win', bySize(win ? win.browser_download_url : ''));
    setMetaSize('android', bySize(apk ? apk.browser_download_url : ''));
    setMetaSize('linux', bySize(linux ? linux.browser_download_url : ''));
  } catch (err) {
    /* stay on the release-page fallback links */
  }
}

function setBtn(id, asset, key) {
  downloads[key] = asset.browser_download_url;
  const el = document.getElementById(id);
  if (el) el.href = asset.browser_download_url;
}

function setMetaSize(key, size) {
  const card = document.querySelector(`.dl-card[data-platform="${key}"]`);
  if (!card || !size) return;
  const span = card.querySelector('[data-size]');
  if (span) span.textContent = size;
}

/* ---------- board tabs ---------- */

function initBoardTabs() {
  const tabs = document.querySelectorAll('.board-tab');
  const views = document.querySelectorAll('.board-view');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      currentView = tab.dataset.view;
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      views.forEach((view) => {
        const on = view.dataset.view === currentView;
        view.classList.toggle('is-active', on);
        view.hidden = !on;
      });
    });
  });
}

/* ---------- live attendance board ---------- */

const STATE_LABEL = {
  presente: 'Presente',
  retardo: 'Retardo',
  justificada: 'Justificada',
  falta: 'Falta',
};
const TALLY_ID = {
  presente: 't-presente',
  retardo: 't-retardo',
  justificada: 't-justificada',
  falta: 't-falta',
};

function initBoard() {
  const roster = document.querySelectorAll('.student');
  const keypad = document.querySelectorAll('.key-btn');
  const resetBtn = document.getElementById('board-reset');

  if (!roster.length) return;

  const getState = (li) => li.querySelector('.student-state').dataset.state;
  const firstUnmarked = () => [...roster].find((li) => getState(li) === '—') || null;
  const getActive = () => document.querySelector('.student.is-active');

  function setActive(li) {
    roster.forEach((r) => r.classList.remove('is-active'));
    if (li) li.classList.add('is-active');
  }
  function refreshActive() {
    setActive(firstUnmarked());
  }
  function setStudentState(li, state) {
    const badge = li.querySelector('.student-state');
    badge.dataset.state = state;
    badge.textContent = STATE_LABEL[state];
    badge.classList.remove('pop');
    void badge.offsetWidth; // restart animation
    badge.classList.add('pop');
  }
  function updateTally(bumpState) {
    const counts = { presente: 0, retardo: 0, justificada: 0, falta: 0 };
    let pending = 0;
    roster.forEach((li) => {
      const s = getState(li);
      if (s === '—') pending++;
      else if (counts[s] != null) counts[s]++;
    });
    Object.keys(TALLY_ID).forEach((k) => {
      const el = document.getElementById(TALLY_ID[k]);
      if (el) el.textContent = counts[k];
      if (k === bumpState) {
        const pill = el && el.closest('.tally-pill');
        if (pill) {
          pill.classList.remove('bump');
          void pill.offsetWidth;
          pill.classList.add('bump');
          setTimeout(() => pill.classList.remove('bump'), 200);
        }
      }
    });
    const pend = document.getElementById('t-pendientes');
    if (pend) pend.textContent = pending;
  }

  function mark(state) {
    let target = getActive();
    if (!target) {
      const f = firstUnmarked();
      if (!f) return; // everyone already marked
      setActive(f);
      target = f;
    }
    setStudentState(target, state);
    updateTally(state);
    refreshActive();
  }

  keypad.forEach((btn) => {
    btn.addEventListener('click', () => mark(btn.dataset.state));
  });

  // tapping a student makes it the active target
  roster.forEach((li) => {
    li.addEventListener('click', () => setActive(li));
    li.addEventListener('mouseenter', () => setActive(li));
  });

  resetBtn.addEventListener('click', () => {
    roster.forEach((li) => {
      const badge = li.querySelector('.student-state');
      badge.dataset.state = '—';
      badge.textContent = 'Sin registrar';
    });
    refreshActive();
    updateTally();
  });

  // keyboard 1–4 when the attendance view is showing
  document.addEventListener('keydown', (e) => {
    if (currentView !== 'attendance') return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const map = { '1': 'presente', '2': 'retardo', '3': 'justificada', '4': 'falta' };
    if (map[e.key]) {
      e.preventDefault();
      mark(map[e.key]);
    }
  });

  // initial paint
  refreshActive();
  updateTally();
}
