/* ============================================================
   PORTFOLIO SCRIPT — FINAL SINGLE FILE (No Duplicates)
   ============================================================ */

const state = {
  isDarkMode: localStorage.getItem('theme') === 'dark',
  portfolioData: null,
  levelMap: { 'Adv': 'advanced', 'Int': 'intermediate', 'Lrn': 'learning' },
  levelFullName: { 'Adv': 'Advanced', 'Int': 'Intermediate', 'Lrn': 'Learning' }
};

function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatSafeBio(str) {
  return escapeHTML(str)
    .replace(/&lt;strong&gt;/gi, '<strong>')
    .replace(/&lt;\/strong&gt;/gi, '</strong>');
}

document.addEventListener('DOMContentLoaded', () => {
  initPageLoader();
  initDarkMode();
  initNavigation();
  initTilt();
  initScrollReveal();
  loadPortfolioData();
  initScrollProgress();
  initBackToTop();
  initParticles();
  updateYear();
});

/* ---------- DARK MODE ---------- */
function initDarkMode() {
  const toggle = document.getElementById('themeToggle');
  if (!toggle) return;
  if (state.isDarkMode) {
    document.body.classList.add('dark-mode');
    toggle.textContent = '☀️';
  }
  toggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    state.isDarkMode = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', state.isDarkMode ? 'dark' : 'light');
    toggle.textContent = state.isDarkMode ? '☀️' : '🌙';
  });
}

/* ---------- NAVIGATION ---------- */
function initNavigation() {
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navMenu');
  if (!hamburger || !navMenu) return;

  const closeMenu = () => {
    navMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  };

  hamburger.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('open')) closeMenu();
  });

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        let current = 'home';
        document.querySelectorAll('section[id]').forEach(sec => {
          if (scrollY >= sec.offsetTop - 120) current = sec.id;
        });
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        document.querySelector(`a[href="#${current}"]`)?.classList.add('active');
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ---------- 3D TILT ---------- */
function initTilt() {
  const el = document.getElementById('profileFrame');
  if (!el || window.innerWidth < 768) return;

  let mouseX = 0, mouseY = 0, raf = null;
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!raf) {
      raf = requestAnimationFrame(() => { updateTilt(); raf = null; });
    }
  }, { passive: true });

  function updateTilt() {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rotateX = Math.max(-14, Math.min(14, (mouseY - cy) / 18));
    const rotateY = Math.max(-14, Math.min(14, (cx - mouseX) / 18));
    el.style.transform = `rotate3d(1,0,0,${-rotateX}deg) rotate3d(0,1,0,${-rotateY}deg)`;
  }

  document.addEventListener('mouseleave', () => {
    el.style.transform = 'rotate3d(0,0,0,0deg)';
  }, { passive: true });
}

/* ---------- SCROLL REVEAL ---------- */
function initScrollReveal() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('visible');
        obs.unobserve(en.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

/* ---------- LOAD DATA ---------- */
async function loadPortfolioData() {
  try {
    const res = await fetch('data/portfolio-data.json');
    if (!res.ok) throw new Error(`JSON Load Error: ${res.status}`);
    state.portfolioData = await res.json();
    console.log('✅ JSON Loaded');
  } catch (error) {
    console.error('❌ JSON Load Failed:', error);
    state.portfolioData = {
      profile: {}, stats: [], skills: [], projects: [],
      certificateFiles: [], certifications: [], achievements: [],
      internships: [], semResults: [], social: {}, tools: [], notes: []
    };
  }
  renderAll();
}

function renderAll() {
  renderAboutBio();
  renderInternships();
  renderSkills();
  renderProjects();
  renderNotes();
  renderResults(); 
  renderAchievements();
  renderSocial();
  renderContact();
  initProfileImage();
  initResumeButton();
  initScrollReveal(); // re-observe new .reveal elements
}

/* ---------- INTERNSHIPS ---------- */
function renderInternships() {
  const container = document.getElementById('internshipsContainer');
  if (!container) return;

  const internships = state.portfolioData?.internships || [];

  if (internships.length === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:2.5rem;color:var(--text-light)">
        <p style="font-size:1.05rem;font-weight:700">🎯 Actively seeking Data Analyst internship opportunities!</p>
        <p style="margin-top:.5rem">Contact me at surajadhikary880@gmail.com</p>
      </div>`;
    return;
  }

  container.innerHTML = internships.map(it => {
    const rawStatus = it.status || 'ongoing';
    const statusClass = escapeHTML(rawStatus.toLowerCase());
    const statusText = escapeHTML(rawStatus.toUpperCase());
    return `
    <div class="internship-card ${statusClass} reveal">
      <div class="internship-content">
        <div class="internship-company">${escapeHTML(it.company)}</div>
        <div class="internship-title">${escapeHTML(it.title)}</div>
        <div class="internship-duration">📅 ${escapeHTML(it.duration)}</div>
        <span class="internship-status ${statusClass}">${statusText}</span>
        <p class="internship-desc">${escapeHTML(it.description)}</p>
        ${it.offerLetterUrl ? `<a href="${escapeHTML(it.offerLetterUrl)}" target="_blank" rel="noopener noreferrer" class="internship-download">📄 Offer Letter</a>` : ''}
        ${it.certificateUrl ? `<a href="${escapeHTML(it.certificateUrl)}" target="_blank" rel="noopener noreferrer" class="internship-download" style="margin-left:.5rem">📜 iCAT Selection Certificate</a>` : ''}
      </div>
    </div>`;
  }).join('');
}

/* ---------- SKILLS (level badges & dot rating) ---------- */
function renderSkills() {
  const container = document.getElementById('skillsContainer');
  if (!container) return;

  const skills = state.portfolioData?.skills || [];

  if (skills.length === 0) {
    container.innerHTML = '<p>No skills available.</p>';
    return;
  }

const skillStyles = [
  {
    color: 'excel',
    icon: `
      <img src="assets/icons/excel.svg" alt="Microsoft Excel">
    `
  },
  {
    color: 'sql',
    icon: `<i class="devicon-mysql-plain"></i>`
  },
  {
    color: 'python',
    icon: `<i class="devicon-python-plain"></i>`
  },
  {
    color: 'pandas',
    icon: `<i class="devicon-pandas-plain"></i>`
  },
  {
    color: 'powerbi',
    icon: `
      <img src="assets/icons/powerbi.svg" alt="Microsoft Power BI">
    `
  },
  {
    color: 'html',
    icon: `<i class="devicon-html5-plain"></i>`
  }
];

  container.innerHTML = skills.map((s, i) => {

    const levelClass =
      state.levelMap[s.level] ||
      (s.level || '').toLowerCase();

    const levelText =
      state.levelFullName[s.level] ||
      s.level;

    const style =
      skillStyles[i % skillStyles.length];

    const chips = (s.description || '')
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)
      .map(item => `
        <span class="skill-chip">${escapeHTML(item)}</span>
      `)
      .join('');

    const rating = s.rating || 0;
    const dotsHTML = Array.from({length: 5}, (_, di) => 
      `<span class="skill-dot ${di < rating ? 'filled' : 'empty'}"></span>`
    ).join('');

    return `
      <article class="skill-card skill-${style.color} reveal">

        <div class="skill-top">

          <div class="skill-icon">
            ${style.icon}
          </div>

          <div class="skill-heading">
            <h3>${escapeHTML(s.name)}</h3>

            <span class="skill-level lv-${escapeHTML(levelClass)}">
              ${escapeHTML(levelText)}
            </span>
          </div>

        </div>

        <div class="skill-dots">
          ${dotsHTML}
        </div>

        <div class="skill-divider"></div>

        <div class="skill-chips">
          ${chips}
        </div>

      </article>
    `;
  }).join('');
}
/* ---------- PROJECTS ---------- */
function renderProjects() {
  const container = document.getElementById('projectsContainer');
  if (!container) return;

  const projects = state.portfolioData?.projects || [];
  const colors = ['yellow', 'pink', 'blue', 'green', 'orange', 'purple'];
  const driveLink = state.portfolioData?.social?.driveFolder || '#';

  if (projects.length === 0) {
    container.innerHTML = '<p>No projects available.</p>';
    return;
  }

  container.innerHTML = projects.map((p, i) => `
    <div class="flip-card reveal" tabindex="0" role="button" aria-label="Flip project card">
      <div class="flip-inner">
        <div class="flip-front bg-${colors[i % 6]}">
          <span class="flip-emoji">${escapeHTML(p.emoji || '📊')}</span>
          <h3>${escapeHTML(p.title)}</h3>
          <span class="flip-tool">${escapeHTML(p.tech?.[0] || 'Project')}</span>
          <span class="flip-hint">👆 Click to reveal</span>
        </div>
        <div class="flip-back">
          <div>
            <h3>${escapeHTML(p.title)}</h3>
            <p>${escapeHTML(p.description)}</p>
            <div class="project-chips">
              ${(p.tech || []).map(t => `<span class="project-chip">${escapeHTML(t)}</span>`).join('')}
            </div>
          </div>
          <a href="${escapeHTML(p.link || '#')}" target="_blank" rel="noopener noreferrer" class="project-link-btn">View Project →</a>
        </div>
      </div>
    </div>`).join('') + `
    <a href="${escapeHTML(driveLink)}" target="_blank" rel="noopener noreferrer" class="project-more reveal">
      <span class="flip-emoji">📂</span>
      <h3>Full Excel Portfolio</h3>
      <p>All projects &amp; dashboards</p>
      <span class="btn btn-blue btn-sm">Open Drive Folder →</span>
    </a>`;

  document.querySelectorAll('.flip-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      card.classList.toggle('flipped');
      if (card.classList.contains('flipped')) {
        const r = card.getBoundingClientRect();
        confettiBurst(r.left + r.width / 2, r.top + r.height / 2);
      }
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
  });
}

/* ---------- NOTES / LEARNING RESOURCES ---------- */
function renderNotes() {
  const container = document.getElementById('notesContainer');
  if (!container) return;

  const notes = state.portfolioData?.notes || [];

  if (notes.length === 0) {
    container.innerHTML = '<p style="text-align:center;padding:2rem;color:var(--text-light);font-weight:700;">No notes available yet.</p>';
    return;
  }

  const categoryColors = {
    'AI & Security': '#E11D62',
    'SQL': '#1D63DC',
    'Data Analytics': '#FFD93D',
    'Excel': '#6BCB77',
    'Python': '#1D63DC',
    'Power BI': '#F2C811'
  };

  const fallbackColors = ['#1D63DC', '#FFD93D', '#6BCB77', '#E11D62', '#F2C811'];

  container.innerHTML = notes.map((note, i) => {
    const accentColor = categoryColors[note.category] || fallbackColors[i % fallbackColors.length];
    const isAvailable = note.status === 'Available' && note.file;
    const needsDarkText = ['#FFD93D', '#6BCB77', '#F2C811'].includes(accentColor);
    const badgeTextColor = needsDarkText ? '#000' : '#fff';

    const buttonHTML = isAvailable
      ? `<a href="${escapeHTML(note.file)}" target="_blank" rel="noopener noreferrer" class="note-btn note-btn-available" style="background:${accentColor};color:${badgeTextColor}">📖 Read Notes →</a>`
      : `<span class="note-btn note-btn-soon" aria-disabled="true">Coming Soon</span>`;

    return `
      <article class="note-card reveal" style="--note-accent:${accentColor}">
        <div class="note-accent-strip" style="background:${accentColor}"></div>
        <div class="note-icon">${escapeHTML(note.icon || '📄')}</div>
        <h3 class="note-title">${escapeHTML(note.title)}</h3>
        <span class="note-category" style="background:${accentColor};color:${badgeTextColor}">${escapeHTML(note.category)}</span>
        <p class="note-desc">${escapeHTML(note.description)}</p>
        <div class="note-meta">
          ${note.pages > 0 ? `<span class="note-pages">📄 ${Number(note.pages)} Pages</span>` : ''}
          <span class="note-status ${isAvailable ? 'status-available' : 'status-soon'}">${escapeHTML(note.status)}</span>
        </div>
        ${buttonHTML}
      </article>`;
  }).join('');
}

/* ---------- CERTIFICATIONS & ACHIEVEMENTS ---------- */
function renderAchievements() {
  const certPanel = document.getElementById('certificationsPanel');
  const achPanel = document.getElementById('achievementsPanel');

  // Certifications — certificateFiles se (view button ke saath)
  if (certPanel) {
    const certs = state.portfolioData?.certificateFiles || [];
    certPanel.innerHTML = certs.length > 0
      ? certs.map(c => `
          <li style="display:flex;justify-content:space-between;align-items:center;gap:.8rem;flex-wrap:wrap;">
            <span>✅ ${escapeHTML(c.name)} <small style="opacity:.7;">(${escapeHTML(c.issuer)} · ${escapeHTML(c.date)})</small></span>
            <a href="${escapeHTML(c.file)}" target="_blank" rel="noopener noreferrer" class="result-download" style="margin:0;flex-shrink:0;">📥 View</a>
          </li>`).join('')
      : '<li>No certifications yet.</li>';
  }

  // Achievements — text list
  if (achPanel) {
    const achs = state.portfolioData?.achievements || [];
    achPanel.innerHTML = achs.length > 0
      ? achs.map(a => `<li>🏆 ${escapeHTML(a)}</li>`).join('')
      : '<li>No achievements yet.</li>';
  }
}

/* ---------- SEMESTER RESULTS (from JSON) ---------- */
function renderResults() {
  const container = document.getElementById('resultsContainer');
  if (!container) return;

  const results = state.portfolioData?.semResults || [];

  if (results.length === 0) {
    container.innerHTML = '<p>Results will be added soon.</p>';
    return;
  }

  container.innerHTML = results.map(r => `
    <div class="result-card reveal">
      <div class="result-semester">${escapeHTML(r.name)}</div>
      <div class="result-detail"><span>SGPA:</span><strong>${escapeHTML(r.gpa)}</strong></div>
      <a href="${escapeHTML(r.file)}" target="_blank" rel="noopener noreferrer" class="result-download">📥 View Transcript</a>
    </div>`).join('');
}

/* ---------- ABOUT BIO (from JSON fullBio) ---------- */
function renderAboutBio() {
  const bioCard = document.getElementById('bioCard');
  const p = state.portfolioData?.profile || {};

  if (bioCard) {
    const fullBio = p.fullBio || p.bio || '';
    if (!fullBio) {
      bioCard.innerHTML = '<p>Biography not available.</p>';
    } else {
      const paragraphs = fullBio.split('\n').filter(line => line.trim());
      bioCard.innerHTML = paragraphs.map(line => `<p>${formatSafeBio(line.trim())}</p>`).join('');
    }
  }

  // Facts bhi JSON se load karo
  const bioFacts = document.getElementById('bioFacts');
  if (bioFacts) {
    bioFacts.innerHTML = `
      <div class="fact"><span class="fact-key">🎓 College</span><span>${escapeHTML(p.college || 'BEC, Khordha, Odisha')}</span></div>
      <div class="fact"><span class="fact-key">📍 Location</span><span>${escapeHTML(p.location || 'Bhubaneswar, Odisha')}</span></div>
      <div class="fact"><span class="fact-key">🏠 Home</span><span>${escapeHTML(p.hometown || 'Malkangiri, Odisha')}</span></div>
      <div class="fact"><span class="fact-key">📊 Result</span><span>Class X: ${escapeHTML(p.classX || '82%')} · Class XII: ${escapeHTML(p.classXII || '82%')}</span></div>
      <div class="fact"><span class="fact-key">🗣️ Languages</span><span>English · Hindi · Odia · Bengali</span></div>
    `;
  }
}

/* ---------- SOCIAL ---------- */
function renderSocial() {
  const socialSection = document.getElementById('social');
  if (!socialSection) return;

  const social = state.portfolioData?.social || {};
  const socialGrid = socialSection.querySelector('.social-grid');
  if (!socialGrid) return;

  socialGrid.innerHTML = `
    <a class="social-card reveal" href="${escapeHTML(social.github || 'https://github.com/codewithsuraj33-sketch')}" target="_blank" rel="noopener noreferrer">
      <span class="social-icon">⌨️</span><strong>GitHub</strong><span>codewithsuraj33-sketch</span>
    </a>
    <a class="social-card reveal" href="${escapeHTML(social.linkedin || 'https://linkedin.com/in/suraj-adhikary-b09230396')}" target="_blank" rel="noopener noreferrer">
      <span class="social-icon">💼</span><strong>LinkedIn</strong><span>Suraj Adhikary</span>
    </a>
    <a class="social-card reveal" href="${escapeHTML(social.instagram || 'https://instagram.com/suraajadhikary')}" target="_blank" rel="noopener noreferrer">
      <span class="social-icon">📸</span><strong>Instagram</strong><span>@suraajadhikary</span>
    </a>
    <a class="social-card reveal" href="${escapeHTML(social.youtube || 'https://youtube.com/@suraajadhikary')}" target="_blank" rel="noopener noreferrer">
      <span class="social-icon">▶️</span><strong>YouTube</strong><span>@suraajadhikary</span>
    </a>
    <a class="social-card reveal" href="${escapeHTML(social.telegram || 'https://t.me/surajadhikary_ai_tech')}" target="_blank" rel="noopener noreferrer">
      <span class="social-icon">✈️</span><strong>Telegram Vault</strong><span>@surajadhikary_ai_tech</span>
    </a>
    <a class="social-card reveal" href="${escapeHTML(social.vault || 'vault.html')}">
      <span class="social-icon">⚡</span><strong>AI &amp; Tech Vault</strong><span>Free Notes &amp; Guides</span>
    </a>`;
}

/* ---------- CONTACT ---------- */
function renderContact() {
  const contactSection = document.getElementById('contact');
  if (!contactSection) return;

  const p = state.portfolioData?.profile || {};
  const contactBox = contactSection.querySelector('.contact-box');
  if (!contactBox) return;

  const emailBtn = contactBox.querySelector('a[href*="mailto"]');
  const callBtn = contactBox.querySelector('a[href*="tel"]');

  if (emailBtn && p.email) emailBtn.href = `mailto:${p.email}`;
  if (callBtn && p.phone) callBtn.href = `tel:${p.phone}`;
}

/* ---------- PROFILE IMAGE ---------- */
function initProfileImage() {
  const img = document.getElementById('profileImg');
  const fb = document.getElementById('profileFallback');
  if (!img) return;

  img.addEventListener('load', () => {
    img.style.display = 'block';
    if (fb) fb.style.display = 'none';
  });
  img.addEventListener('error', () => {
    img.style.display = 'none';
    if (fb) fb.style.display = 'flex';
  });
  if (img.complete && img.naturalHeight !== 0) {
    img.style.display = 'block';
    if (fb) fb.style.display = 'none';
  }
}

/* ---------- RESUME BUTTON ---------- */
function initResumeButton() {
  const btn = document.getElementById('resumeBtn');
  if (!btn) return;

  const p = state.portfolioData?.profile || {};
  if (p.resumeFile) {
    btn.href = p.resumeFile;
    btn.setAttribute('download', 'Suraj_Adhikary_Resume.pdf');
  }
}

/* ---------- SCROLL PROGRESS ---------- */
function initScrollProgress() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const sh = document.documentElement.scrollHeight - innerHeight;
        bar.style.width = (sh > 0 ? (scrollY / sh) * 100 : 0) + '%';
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ---------- BACK TO TOP ---------- */
function initBackToTop() {
  const fab = document.createElement('button');
  fab.className = 'fab-top';
  fab.innerHTML = '⬆️';
  fab.setAttribute('aria-label', 'Back to top');
  document.body.appendChild(fab);

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        fab.style.display = scrollY > 300 ? 'flex' : 'none';
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  fab.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ---------- 3D REAL WORLD GLOBE + CANVAS REAL FIRE ENGINE ---------- */
function initPageLoader() {
  const loader = document.getElementById('pageLoader');
  const canvas = document.getElementById('loaderCanvas');
  const globeWrap = document.getElementById('globeWrap');
  const skipBtn = document.getElementById('loaderSkip');
  if (!loader || !canvas) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let alreadySeen = false;
  try {
    alreadySeen = sessionStorage.getItem('portfolio_loader_seen') === '1';
    sessionStorage.setItem('portfolio_loader_seen', '1');
  } catch (_) {}

  if (alreadySeen || prefersReduced) {
    loader.remove();
    return;
  }

  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const onResize = () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  };
  window.addEventListener('resize', onResize);

  // Physics Fireball Meteor state
  const targetX = width / 2;
  const targetY = height / 2;

  let meteor = {
    x: targetX,
    y: -90,
    vy: 5,
    ay: 0.85,
    radius: 22,
    active: false,
    alive: true
  };

  // Brief globe intro before meteor impact (~550ms)
  const dropTimer = setTimeout(() => {
    meteor.active = true;
  }, 550);

  // Particles pools
  const fireParticles = [];
  const blastEmbers = [];
  const shockwaves = [];
  let animId = null;
  let settleTimer = null;
  let cleanupTimer = null;
  let isExploded = false;
  let isFinished = false;

  // Spawn realistic flame particle
  function spawnFlame(x, y) {
    for (let i = 0; i < 8; i++) {
      fireParticles.push({
        x: x + (Math.random() - 0.5) * 24,
        y: y + (Math.random() - 0.5) * 18,
        vx: (Math.random() - 0.5) * 5,
        vy: -Math.random() * 8 - 3, // flame rises upwards
        size: 18 + Math.random() * 20,
        life: 1.0,
        decay: 0.035 + Math.random() * 0.03,
        hue: Math.random() < 0.35 ? 55 : (Math.random() < 0.7 ? 25 : 5) // yellow, orange, red
      });
    }
  }

  // Trigger massive blast upon impact
  function triggerBlast(x, y) {
    if (isExploded) return;
    isExploded = true;
    meteor.alive = false;

    if (globeWrap) globeWrap.classList.add('shattered');

    // 1. Shockwaves
    shockwaves.push({ r: 15, maxR: Math.max(width, height) * 0.75, dr: 24, alpha: 1.0, color: '#FFD93D' });
    shockwaves.push({ r: 10, maxR: Math.max(width, height) * 0.55, dr: 18, alpha: 0.85, color: '#E11D62' });
    shockwaves.push({ r: 5, maxR: Math.max(width, height) * 0.4, dr: 14, alpha: 0.7, color: '#1D63DC' });

    // 2. Blast Embers (120 glowing sparks)
    for (let i = 0; i < 120; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 18;
      blastEmbers.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 5 + Math.random() * 9,
        life: 1.0,
        decay: 0.015 + Math.random() * 0.02,
        gravity: 0.25,
        drag: 0.96,
        color: ['#ffffff', '#FFD93D', '#FF9F45', '#FF5252', '#E11D62', '#6BCB77', '#1D63DC'][Math.floor(Math.random() * 7)]
      });
    }

    // 3. Smooth exit transition after blast settles
    settleTimer = setTimeout(() => {
      finishLoader();
    }, 450);
  }

  function finishLoader() {
    if (isFinished) return;
    isFinished = true;
    clearTimeout(dropTimer);
    clearTimeout(settleTimer);
    window.removeEventListener('resize', onResize);
    loader.classList.add('vanish');
    cleanupTimer = setTimeout(() => {
      cancelAnimationFrame(animId);
      if (loader && loader.parentNode) loader.remove();
    }, 380);
  }

  if (skipBtn) skipBtn.addEventListener('click', finishLoader);
  loader.addEventListener('click', (e) => {
    if (e.target === loader || e.target === globeWrap) finishLoader();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !isFinished) finishLoader();
  }, { once: true });

  // Main 60fps Physics Render Loop
  function loop() {
    ctx.clearRect(0, 0, width, height);

    // 1. Update & Render Falling Fireball Meteor
    if (meteor.active && meteor.alive) {
      meteor.vy += meteor.ay;
      meteor.y += meteor.vy;

      spawnFlame(meteor.x, meteor.y);

      // Check impact with Globe
      if (meteor.y >= targetY - 10) {
        triggerBlast(targetX, targetY);
      } else {
        // Draw blazing meteor head
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        
        // Intense core glow
        const glow = ctx.createRadialGradient(meteor.x, meteor.y, 4, meteor.x, meteor.y, meteor.radius * 3.5);
        glow.addColorStop(0, 'rgba(255, 255, 255, 1)');
        glow.addColorStop(0.2, 'rgba(255, 217, 61, 0.95)');
        glow.addColorStop(0.5, 'rgba(255, 82, 82, 0.8)');
        glow.addColorStop(0.8, 'rgba(255, 46, 147, 0.3)');
        glow.addColorStop(1, 'rgba(255, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(meteor.x, meteor.y, meteor.radius * 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Solid white-hot nucleus
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(meteor.x, meteor.y, meteor.radius * 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 2. Render & Update Flame Particles (Real Fire)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = fireParticles.length - 1; i >= 0; i--) {
      const p = fireParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      p.size *= 0.96;

      if (p.life <= 0 || p.size <= 1) {
        fireParticles.splice(i, 1);
        continue;
      }

      // Fire radiant color interpolation
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
      if (p.hue === 55) {
        grad.addColorStop(0, `rgba(255, 255, 230, ${p.life})`);
        grad.addColorStop(0.4, `rgba(255, 217, 61, ${p.life * 0.8})`);
        grad.addColorStop(1, `rgba(255, 107, 0, 0)`);
      } else if (p.hue === 25) {
        grad.addColorStop(0, `rgba(255, 200, 50, ${p.life})`);
        grad.addColorStop(0.5, `rgba(255, 82, 82, ${p.life * 0.7})`);
        grad.addColorStop(1, `rgba(200, 0, 50, 0)`);
      } else {
        grad.addColorStop(0, `rgba(255, 82, 82, ${p.life})`);
        grad.addColorStop(0.6, `rgba(255, 46, 147, ${p.life * 0.5})`);
        grad.addColorStop(1, `rgba(100, 0, 0, 0)`);
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Render Shockwaves (60fps GPU Mode)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += sw.dr;
      sw.alpha -= 0.035;

      if (sw.alpha <= 0 || sw.r >= sw.maxR) {
        shockwaves.splice(i, 1);
        continue;
      }

      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 5 * sw.alpha;
      ctx.globalAlpha = sw.alpha;
      ctx.beginPath();
      ctx.arc(targetX, targetY, sw.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Render Blast Embers (60fps GPU Mode)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = blastEmbers.length - 1; i >= 0; i--) {
      const e = blastEmbers[i];
      e.x += e.vx;
      e.y += e.vy;
      e.vx *= e.drag;
      e.vy = e.vy * e.drag + e.gravity;
      e.life -= e.decay;
      e.size *= 0.97;

      if (e.life <= 0 || e.size <= 0.5) {
        blastEmbers.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = e.life;
      ctx.fillStyle = e.color;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (!isFinished) {
      animId = requestAnimationFrame(loop);
    }
  }

  animId = requestAnimationFrame(loop);

  // Safety fallback
  setTimeout(() => {
    finishLoader();
  }, 2400);
}
/* ---------- PARTICLES ---------- */
function initParticles() {
  if (window.innerWidth < 900 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:1;opacity:.35';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  canvas.width = innerWidth;
  canvas.height = innerHeight;

  const colors = ['#FFD93D', '#E11D62', '#1D63DC', '#6BCB77'];
  const particles = Array.from({ length: 35 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: Math.random() * 1.8 + 0.6,
    sx: (Math.random() - 0.5) * 0.25,
    sy: (Math.random() - 0.5) * 0.25,
    color: colors[Math.floor(Math.random() * 4)],
    op: Math.random() * 0.4 + 0.2
  }));

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      canvas.width = innerWidth;
      canvas.height = innerHeight;
    }, 200);
  });

  let particleRaf = null;
  function loop() {
    if (document.hidden) {
      particleRaf = null;
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.sx;
      p.y += p.sy;
      if (p.x < 0 || p.x > canvas.width) p.sx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.sy *= -1;
      ctx.globalAlpha = p.op;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    particleRaf = requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !particleRaf) particleRaf = requestAnimationFrame(loop);
  });
  particleRaf = requestAnimationFrame(loop);
}

/* ---------- CONFETTI (declared ONCE) ---------- */
let confettiCanvas = null;
let confettiCtx = null;
let confettiParticles = [];
let confettiRafId = null;

function initConfettiCanvas() {
  confettiCanvas = document.createElement('canvas');
  confettiCanvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999';
  document.body.appendChild(confettiCanvas);

  confettiCtx = confettiCanvas.getContext('2d');
  confettiCanvas.width = innerWidth;
  confettiCanvas.height = innerHeight;

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      confettiCanvas.width = innerWidth;
      confettiCanvas.height = innerHeight;
    }, 200);
  });
}

function confettiBurst(x, y) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!confettiCanvas) initConfettiCanvas();

  const colors = ['#FFD93D', '#E11D62', '#1D63DC', '#6BCB77', '#FF9F45'];
  for (let i = 0; i < 18; i++) {
    const angle = (Math.PI * 2 * i) / 18;
    const velocity = 3.5 + Math.random() * 4;
    confettiParticles.push({
      x, y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      size: Math.random() * 4 + 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: 1,
      gravity: 0.12,
      friction: 0.98
    });
  }
  if (!confettiRafId) {
    confettiRafId = requestAnimationFrame(confettiLoop);
  }
}

function confettiLoop() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiParticles = confettiParticles.filter(p => p.opacity > 0.02);

  confettiParticles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.vx *= p.friction;
    p.opacity -= 0.02;
    confettiCtx.globalAlpha = p.opacity;
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  });

  confettiCtx.globalAlpha = 1;
  if (confettiParticles.length > 0) {
    confettiRafId = requestAnimationFrame(confettiLoop);
  } else {
    confettiRafId = null;
  }
}

/* ---------- YEAR ---------- */
function updateYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ---------- ERROR HANDLING ---------- */
window.addEventListener('error', (e) => {
  console.error('❌ Error:', e.error);
});

console.log('%c🚀 Portfolio loaded — clean & dynamic!', 'color:#FFD93D;font-size:16px;font-weight:bold;');