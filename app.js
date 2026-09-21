/* ==========================================
   Teacher Buddy - Presentation Landing Page JS
   Interactive Features & Dynamic Downloads
   ========================================== */

// Global Configuration
const CONFIG = {
  repoOwner: 'MrDfour',
  repoName: 'Teacher-Buddy-Releases'
};

// Store detected download URLs
const directDownloads = {
  win: `https://github.com/${CONFIG.repoOwner}/${CONFIG.repoName}/releases/latest`,
  android: `https://github.com/${CONFIG.repoOwner}/${CONFIG.repoName}/releases/latest`,
  linux: `https://github.com/${CONFIG.repoOwner}/${CONFIG.repoName}/releases/latest`
};

let currentOS = 'win';

document.addEventListener('DOMContentLoaded', () => {
  initOSDetection();
  initGitHubReleaseFetcher();
  initMockupTabs();
  initInteractiveDemo();
  initFAQAccordion();
});

// Detect User's Operating System
function initOSDetection() {
  const userAgent = window.navigator.userAgent.toLowerCase();
  const osLabel = document.getElementById('detected-os');
  const primaryBtn = document.getElementById('btn-hero-primary');

  let osName = 'Windows';
  let iconHtml = '🪟';
  currentOS = 'win';

  if (userAgent.includes('android')) {
    osName = 'Android';
    iconHtml = '🤖';
    currentOS = 'android';
  } else if (userAgent.includes('linux')) {
    osName = 'Linux';
    iconHtml = '🐧';
    currentOS = 'linux';
  } else if (userAgent.includes('win')) {
    osName = 'Windows';
    iconHtml = '🪟';
    currentOS = 'win';
  }

  if (osLabel) {
    osLabel.innerHTML = `Detectado: ${iconHtml} <strong>${osName}</strong>`;
  }

  if (primaryBtn) {
    primaryBtn.setAttribute('href', directDownloads[currentOS]);
    primaryBtn.innerHTML = `<span>${iconHtml}</span> Descargar para ${osName}`;
  }
}

// Fetch latest release metadata from GitHub API & dynamically assign direct package URLs
async function initGitHubReleaseFetcher() {
  const versionBadge = document.getElementById('latest-version-badge');
  const heroBtn = document.getElementById('btn-hero-primary');
  const winBtn = document.getElementById('btn-download-win');
  const androidBtn = document.getElementById('btn-download-android');
  const linuxBtn = document.getElementById('btn-download-linux');

  try {
    const response = await fetch(`https://api.github.com/repos/${CONFIG.repoOwner}/${CONFIG.repoName}/releases/latest`);
    if (response.ok) {
      const data = await response.json();
      
      // Update Version Badge
      if (versionBadge && data.tag_name) {
        versionBadge.textContent = `${data.tag_name} • 100% Offline-First`;
      }

      // Parse assets for direct download URLs (.exe, .apk, .AppImage / .deb)
      if (data.assets && Array.isArray(data.assets)) {
        const exeAsset = data.assets.find(a => a.name.endsWith('.exe') || a.name.endsWith('.msi'));
        const apkAsset = data.assets.find(a => a.name.endsWith('.apk'));
        const linuxAsset = data.assets.find(a => a.name.endsWith('.AppImage') || a.name.endsWith('.deb'));

        if (exeAsset) directDownloads.win = exeAsset.browser_download_url;
        if (apkAsset) directDownloads.android = apkAsset.browser_download_url;
        if (linuxAsset) directDownloads.linux = linuxAsset.browser_download_url;

        // Apply direct download links to individual buttons
        if (winBtn && exeAsset) winBtn.href = exeAsset.browser_download_url;
        if (androidBtn && apkAsset) androidBtn.href = apkAsset.browser_download_url;
        if (linuxBtn && linuxAsset) linuxBtn.href = linuxAsset.browser_download_url;

        // Update Hero Primary CTA to point to the direct asset of user's detected OS
        if (heroBtn && directDownloads[currentOS]) {
          heroBtn.href = directDownloads[currentOS];
        }
      }
    }
  } catch (error) {
    console.log('GitHub API fetch fallback:', error);
  }
}

// Mockup Interactive Tabs Switcher
function initMockupTabs() {
  const tabs = document.querySelectorAll('.mockup-tab');
  const panes = document.querySelectorAll('.tab-pane');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      panes.forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      const targetPane = document.getElementById(`pane-${tab.dataset.tab}`);
      if (targetPane) {
        targetPane.classList.add('active');
      }
    });
  });
}

// Interactive Keyboard / Click Demo for Attendance
function initInteractiveDemo() {
  const rows = document.querySelectorAll('.demo-row');
  
  document.addEventListener('keydown', (e) => {
    const attendancePane = document.getElementById('pane-attendance');
    if (!attendancePane || !attendancePane.classList.contains('active')) return;

    const keyMap = {
      '1': { text: 'Presente', class: 'status-present' },
      '2': { text: 'Retardo', class: 'status-late' },
      '3': { text: 'Justificada', class: 'status-justified' },
      '4': { text: 'Falta', class: 'status-absent' }
    };

    if (keyMap[e.key]) {
      const targetRow = Array.from(rows).find(row => row.dataset.simulated !== 'true') || rows[0];
      if (targetRow) {
        const badge = targetRow.querySelector('.status-badge');
        badge.className = `status-badge ${keyMap[e.key].class}`;
        badge.textContent = keyMap[e.key].text;
        targetRow.dataset.simulated = 'true';

        targetRow.style.backgroundColor = 'rgba(99, 102, 241, 0.15)';
        setTimeout(() => {
          targetRow.style.backgroundColor = 'transparent';
        }, 300);
      }
    }
  });
}

// FAQ Accordion Toggle
function initFAQAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      faqItems.forEach(i => i.classList.remove('active'));

      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
}
