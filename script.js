(function () {
  const themeToggleButton = document.getElementById('themeToggle');
  const navToggleButton = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  const yearSpan = document.getElementById('year');
  const logEl = document.getElementById('log');
  const demoToggleButton = document.getElementById('demoToggle');
  const autoScrollCheckbox = document.getElementById('autoScroll');

  // Year
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear().toString();
  }

  // Theme
  const THEME_KEY = 'trustai-theme';
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.body.classList.add('dark');
    if (themeToggleButton) themeToggleButton.textContent = '☀️';
  }
  themeToggleButton && themeToggleButton.addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark');
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    themeToggleButton.textContent = isDark ? '☀️' : '🌙';
  });

  // Mobile nav
  navToggleButton && navToggleButton.addEventListener('click', () => {
    const expanded = navToggleButton.getAttribute('aria-expanded') === 'true';
    navToggleButton.setAttribute('aria-expanded', (!expanded).toString());
    navLinks && navLinks.classList.toggle('show');
  });

  // Reveal on scroll
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  document.querySelectorAll('.reveal, .card').forEach((el) => revealObserver.observe(el));

  // Demo: simulated detection stream
  const severities = [
    { name: 'INFO', className: 'sev-info' },
    { name: 'WARN', className: 'sev-warn' },
    { name: 'HIGH', className: 'sev-high' },
  ];
  const actors = ['user:alice', 'user:bob', 'svc:payments', 'host:web-03', 'host:db-01'];
  const actions = [
    'login_success', 'login_fail', 'file_read', 'process_spawn', 'dns_query', 'net_connect', 'sudo_attempt'
  ];
  const rationales = [
    'rare geo + impossible travel',
    'sequence deviates from baseline',
    'known IOC matched in DNS',
    'suspicious child process tree',
    'credential stuffing pattern',
    'data exfil volume anomaly',
  ];
  let intervalId = null;

  function randFrom(list) { return list[Math.floor(Math.random() * list.length)]; }
  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function score() { return (Math.random() * 1).toFixed(2); }

  function appendLine() {
    if (!logEl) return;
    const ts = new Date().toISOString();
    const sev = randFrom(severities);
    const line = document.createElement('div');
    const s = parseFloat(score());
    const rational = randFrom(rationales);
    line.innerHTML = `
      <span class="ts">${ts}</span>
      <span class="sev ${sev.className}">[${sev.name}]</span>
      actor=${randFrom(actors)} action=${randFrom(actions)} score=<span class="score">${s.toFixed(2)}</span>
      <span class="explain">explain="${rational}"</span>
    `;
    logEl.appendChild(line);
    if (logEl.children.length > 200) {
      logEl.removeChild(logEl.firstChild);
    }
    if (autoScrollCheckbox && autoScrollCheckbox.checked) {
      logEl.scrollTop = logEl.scrollHeight;
    }
  }

  function startStream() {
    if (intervalId) return;
    appendLine();
    intervalId = setInterval(appendLine, 600);
    if (demoToggleButton) demoToggleButton.textContent = 'Stop simulation';
  }
  function stopStream() {
    if (!intervalId) return;
    clearInterval(intervalId);
    intervalId = null;
    if (demoToggleButton) demoToggleButton.textContent = 'Start simulation';
  }

  demoToggleButton && demoToggleButton.addEventListener('click', () => {
    if (intervalId) stopStream(); else startStream();
  });
})();

