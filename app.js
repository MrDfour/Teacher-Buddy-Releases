/* ==========================================
   Teacher Buddy - Presentation Landing Page JS
   Interactive Features & Dynamic Downloads
   ========================================== */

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
  let downloadUrl = 'https://github.com/MrDfour/Teacher-Buddy-Releases/releases/latest';
  let iconHtml = '🪟';

  if (userAgent.includes('android')) {
    osName = 'Android';
    iconHtml = '🤖';
  } else if (userAgent.includes('linux')) {
    osName = 'Linux';
    iconHtml = '🐧';
  } else if (userAgent.includes('win')) {
    osName = 'Windows';
    iconHtml = '🪟';
  }

  if (osLabel) {
    osLabel.innerHTML = `Detectado: ${iconHtml} <strong>${osName}</strong>`;
  }

  if (primaryBtn) {
    primaryBtn.setAttribute('href', downloadUrl);
    primaryBtn.innerHTML = `<span>${iconHtml}</span> Descargar para ${osName}`;
  }
}

// Fetch latest release metadata from GitHub API
async function initGitHubReleaseFetcher() {
  const versionBadge = document.getElementById('latest-version-badge');
  const repoOwner = 'MrDfour';
  const repoName = 'Teacher-Buddy-Releases';

  try {
    const response = await fetch(`https://api.github.com/repos/${repoOwner}/${repoName}/releases/latest`);
    if (response.ok) {
      const data = await response.json();
      if (versionBadge && data.tag_name) {
        versionBadge.textContent = `${data.tag_name} • 100% Offline-First`;
      }
    }
  } catch (error) {
    console.log('GitHub API fetch failed or rate limited, using default version display.');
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
  
  // Allow interactive clicking on row buttons or key shortcuts
  document.addEventListener('keydown', (e) => {
    // Only trigger if attendance tab is active
    const attendancePane = document.getElementById('pane-attendance');
    if (!attendancePane || !attendancePane.classList.contains('active')) return;

    const keyMap = {
      '1': { text: 'Presente', class: 'status-present' },
      '2': { text: 'Retardo', class: 'status-late' },
      '3': { text: 'Justificada', class: 'status-justified' },
      '4': { text: 'Falta', class: 'status-absent' }
    };

    if (keyMap[e.key]) {
      // Find first unassigned or rotate through rows
      const targetRow = Array.from(rows).find(row => row.dataset.simulated !== 'true') || rows[0];
      if (targetRow) {
        const badge = targetRow.querySelector('.status-badge');
        badge.className = `status-badge ${keyMap[e.key].class}`;
        badge.textContent = keyMap[e.key].text;
        targetRow.dataset.simulated = 'true';

        // Reset highlight after brief animation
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
      
      // Close all
      faqItems.forEach(i => i.classList.remove('active'));

      // Toggle clicked
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
}
