/* ============================================================
   script.js — Personal Homepage interactions
   ============================================================ */

// ── Navbar scroll effect ─────────────────────────────────────
const navbar = document.getElementById('navbar');
if (navbar) {
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ── Scroll-triggered fade-in ─────────────────────────────────
const fadeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger children inside grids
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        fadeObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll('.fade-in').forEach((el, i) => {
  // Stagger grid children
  const parent = el.closest('.projects-grid, .notes-grid, .contact-links');
  if (parent) {
    const siblings = Array.from(parent.children);
    const idx = siblings.indexOf(el);
    el.dataset.delay = idx * 80;
  }
  fadeObserver.observe(el);
});

// ── Card mouse-follow glow ────────────────────────────────────
document.querySelectorAll('.project-card').forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty('--mx', `${x}%`);
    card.style.setProperty('--my', `${y}%`);
  });
});

// ── Active nav link on scroll ─────────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('nav a[href^="#"]');

if (sections.length && navLinks.length) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((link) => {
            link.classList.toggle(
              'active',
              link.getAttribute('href') === `#${entry.target.id}`
            );
          });
        }
      });
    },
    { threshold: 0.4 }
  );
  sections.forEach((s) => navObserver.observe(s));
}

// ── Notes list loading (index.html) ──────────────────────────
const notesGrid = document.getElementById('notes-grid');
if (notesGrid) {
  loadNotesList();
}

async function loadNotesList() {
  try {
    const res = await fetch('notes/index.json');
    if (!res.ok) throw new Error('Failed to fetch notes index');
    const notes = await res.json();

    if (!notes.length) {
      notesGrid.innerHTML = '<p class="notes-loading">暂无笔记。</p>';
      return;
    }

    notesGrid.innerHTML = '';
    notes
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .forEach((note, i) => {
        const card = createNoteCard(note);
        card.style.animationDelay = `${i * 80}ms`;
        notesGrid.appendChild(card);
        // Register for fade-in
        card.classList.add('fade-in');
        fadeObserver.observe(card);
      });
  } catch (err) {
    console.error(err);
    notesGrid.innerHTML =
      '<p class="notes-loading">笔记加载失败，请确认 notes/index.json 存在。</p>';
  }
}

function createNoteCard(note) {
  const card = document.createElement('div');
  card.className = 'note-card';
  card.setAttribute('role', 'link');
  card.setAttribute('tabindex', '0');

  const tagsHtml = (note.tags || [])
    .map((t) => `<span class="tag">${t}</span>`)
    .join('');

  card.innerHTML = `
    <div class="note-card-header">
      <span class="note-date">${formatDate(note.date)}</span>
    </div>
    <h3>${escapeHtml(note.title)}</h3>
    ${note.excerpt ? `<p class="note-excerpt">${escapeHtml(note.excerpt)}</p>` : ''}
    <div class="note-card-tags">${tagsHtml}</div>
  `;

  const navigate = () => {
    window.location.href = `notes.html?file=${encodeURIComponent(note.file)}`;
  };
  card.addEventListener('click', navigate);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      navigate();
    }
  });

  return card;
}

// ── Notes detail page (notes.html) ───────────────────────────
const noteMeta = document.getElementById('note-meta');
const noteBody = document.getElementById('note-body');

if (noteMeta && noteBody) {
  const params = new URLSearchParams(window.location.search);
  const file = params.get('file');

  if (!file) {
    noteBody.innerHTML = '<p style="color:var(--text-muted)">未指定笔记文件。</p>';
    noteMeta.innerHTML = '';
  } else {
    loadNote(file);
  }
}

async function loadNote(file) {
  // Sanitize: only allow filenames within notes/ directory
  const safeFile = file.replace(/[^a-zA-Z0-9_\-\.]/g, '');
  const url = `notes/${safeFile}`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.text();

    const { frontMatter, body } = parseFrontMatter(raw);
    renderNoteMeta(frontMatter, safeFile);
    renderNoteBody(body);

    // Update page title
    if (frontMatter.title) {
      document.title = `${frontMatter.title} - 段忆冰`;
    }
  } catch (err) {
    console.error(err);
    noteBody.innerHTML = `<p style="color:var(--accent-orange)">笔记加载失败：${escapeHtml(err.message)}</p>`;
    noteMeta.innerHTML = '';
  }
}

function parseFrontMatter(raw) {
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!fmMatch) {
    return { frontMatter: {}, body: raw };
  }

  const yamlStr = fmMatch[1];
  const body = fmMatch[2];
  const frontMatter = {};

  yamlStr.split('\n').forEach((line) => {
    const match = line.match(/^(\w+):\s*(.+)$/);
    if (!match) return;
    const key = match[1].trim();
    let val = match[2].trim();

    // Strip surrounding quotes
    if ((val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }

    // Parse YAML arrays like [tag1, tag2]
    if (val.startsWith('[') && val.endsWith(']')) {
      frontMatter[key] = val
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean);
    } else {
      frontMatter[key] = val;
    }
  });

  return { frontMatter, body };
}

function renderNoteMeta(fm, filename) {
  const tagsHtml = (fm.tags || [])
    .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
    .join('');

  noteMeta.innerHTML = `
    <h1>${escapeHtml(fm.title || filename)}</h1>
    <div class="note-meta-info">
      ${fm.date ? `<span class="note-meta-date">${formatDate(fm.date)}</span>` : ''}
      ${fm.author ? `<span>作者：${escapeHtml(fm.author)}</span>` : ''}
      <div class="note-card-tags">${tagsHtml}</div>
    </div>
  `;
}

function renderNoteBody(markdown) {
  if (typeof marked === 'undefined') {
    noteBody.innerHTML =
      '<p style="color:var(--accent-orange)">marked.js 未加载，无法渲染 Markdown。</p>';
    return;
  }

  marked.setOptions({
    breaks: true,
    gfm: true,
  });

  noteBody.innerHTML = marked.parse(markdown);
}

// ── Helpers ───────────────────────────────────────────────────
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    return dateStr;
  }
}
