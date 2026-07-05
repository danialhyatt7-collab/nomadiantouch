/* ═══════════════════════════════════════════════════════════
   NOMADIAN TOUCH — page orchestration
   loader · smooth scroll · reveals · HUD · booking
   ═══════════════════════════════════════════════════════════ */

import Lenis from '../vendor/lenis.mjs';
import { createCosmos } from './scene.js';

/* ── owner config ──────────────────────────────────────────
   Set your WhatsApp number in international format, digits only
   e.g. '923001234567'. Leave empty to use WhatsApp's share
   picker (booking text is still pre-written). */
const OWNER_WHATSAPP = '923374841818';

const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ══════════ LOADER ══════════ */
const loader = document.getElementById('loader');
const pctEl = document.getElementById('loaderPct');

// stagger the letters of the loader word
document.querySelectorAll('.loader-word span').forEach((s, i) => {
  s.style.setProperty('--i', (i * 0.045 + 0.1).toFixed(3));
});

let cosmos = null;
let sceneReady = false;
try {
  cosmos = createCosmos(document.getElementById('cosmos'));
  sceneReady = true;
} catch (err) {
  // WebGL unavailable — the site still works, just without the cosmos
  console.warn('WebGL scene skipped:', err);
  document.getElementById('cosmos').style.background =
    'radial-gradient(120% 90% at 50% 30%, #101830 0%, #070a14 70%)';
  sceneReady = true;
}

const loadStart = performance.now();
const MIN_LOAD = prefersReduced ? 400 : 2400;

function loaderTick(now) {
  const t = Math.min((now - loadStart) / MIN_LOAD, 1);
  const eased = 1 - Math.pow(1 - t, 3);
  pctEl.textContent = String(Math.floor(eased * 100)).padStart(2, '0');
  const fontsDone = document.fonts.status === 'loaded';
  const timedOut = now - loadStart > 6000; // never hang on a slow font
  if (t >= 1 && sceneReady && (fontsDone || timedOut)) {
    pctEl.textContent = '100';
    finishLoad();
  } else {
    requestAnimationFrame(loaderTick);
  }
}
requestAnimationFrame(loaderTick);

function finishLoad() {
  loader.classList.add('is-done');
  document.body.classList.add('is-loaded');
  setTimeout(() => loader.remove(), 1400);
}

/* ══════════ SMOOTH SCROLL ══════════ */
const lenis = prefersReduced ? null : new Lenis({
  duration: 1.35,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  syncTouch: false, // native momentum on touch = most buttery on mobile
});

function updateProgress() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? (window.scrollY || 0) / max : 0;
  cosmos && cosmos.setProgress(p);
  document.body.classList.toggle('is-scrolled', window.scrollY > 40);
}

if (lenis) {
  lenis.on('scroll', updateProgress);
  function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
  requestAnimationFrame(raf);
} else {
  addEventListener('scroll', updateProgress, { passive: true });
}
updateProgress();

// anchor links glide
document.querySelectorAll('[data-lenis-link]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (!id || !id.startsWith('#')) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.8 });
    else el.scrollIntoView({ behavior: 'smooth' });
  });
});

/* ══════════ SCROLL REVEALS ══════════ */
document.querySelectorAll('.panel').forEach((panel) => {
  panel.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.setProperty('--rd', `${Math.min(i * 0.12, 0.6)}s`);
  });
});
const io = new IntersectionObserver((entries) => {
  for (const en of entries) {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }
}, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* ══════════ SECTION LABEL (HUD) + PILL NAV ══════════ */
const sectionLabel = document.getElementById('sectionLabel');
const navLinks = [...document.querySelectorAll('.pn-link')];
// scene index → nav anchor (scarcity rides with Stories)
const NAV_MAP = { 0: '#top', 1: '#answer', 2: '#trust', 3: '#stories', 4: '#stories', 5: '#promise', 6: '#book' };

function setActiveNav(scene) {
  const href = NAV_MAP[scene];
  if (!href) return;
  navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === href));
}

const sectionIO = new IntersectionObserver((entries) => {
  for (const en of entries) {
    if (!en.isIntersecting) continue;
    setActiveNav(en.target.dataset.scene);
    const label = en.target.dataset.section;
    if (!label || sectionLabel.textContent === label) continue;
    sectionLabel.classList.add('is-swap');
    setTimeout(() => {
      sectionLabel.textContent = label;
      sectionLabel.classList.remove('is-swap');
    }, 260);
  }
}, { threshold: 0.4 });
document.querySelectorAll('[data-section]').forEach((s) => sectionIO.observe(s));

/* ══════════ ISLAMABAD CLOCK ══════════ */
const clockEl = document.getElementById('hudClock');
function tickClock() {
  clockEl.textContent = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Karachi',
  }).format(new Date());
}
tickClock();
setInterval(tickClock, 30000);
document.getElementById('year').textContent = new Date().getFullYear();

/* ══════════ BOOKING ══════════ */
const booking = {
  service: null, mins: null, price: null,
  day: null, time: null,
};

const stepEls = {
  2: document.querySelector('.bk-step[data-step="2"]'),
  3: document.querySelector('.bk-step[data-step="3"]'),
};
const daysEl = document.getElementById('bkDays');
const timesEl = document.getElementById('bkTimes');
const summaryEl = document.getElementById('bkSummary');
const confirmBtn = document.getElementById('bkConfirm');
const nameEl = document.getElementById('bkName');
const phoneEl = document.getElementById('bkPhone');
const areaEl = document.getElementById('bkArea');
const noteEl = document.getElementById('bkNote');

/* step 1 — services */
document.querySelectorAll('.bk-service').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.bk-service').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    booking.service = btn.dataset.service;
    booking.mins = Number(btn.dataset.mins);
    booking.price = Number(btn.dataset.price);
    stepEls[2].classList.remove('is-locked');
    if (booking.day) buildTimes(); // duration changes slot grid
    refreshSummary();
  });
});

/* step 2 — days (next 14, Asia/Karachi) */
function karachiNow() {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' }));
}
const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

(function buildDays() {
  const now = karachiNow();
  for (let i = 0; i < 14; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bk-day';
    btn.innerHTML = `<span class="bk-day-dow">${i === 0 ? 'TODAY' : DOW[d.getDay()]}</span>
      <span class="bk-day-num">${d.getDate()}</span>
      <span class="bk-day-mon">${MON[d.getMonth()]}</span>`;
    btn.addEventListener('click', () => {
      daysEl.querySelectorAll('.bk-day').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      booking.day = d;
      booking.time = null;
      buildTimes();
      refreshSummary();
    });
    daysEl.appendChild(btn);
  }
})();

/* deterministic pseudo-availability so the grid feels alive;
   real confirmation happens on WhatsApp anyway */
function slotTaken(day, hour, minute) {
  const seed = day.getDate() * 31 + day.getMonth() * 7 + hour * 13 + minute;
  return ((seed * 2654435761) >>> 0) % 100 < 22;
}

function buildTimes() {
  timesEl.innerHTML = '';
  if (!booking.day) return;
  const now = karachiNow();
  const isToday = booking.day.toDateString() === now.toDateString();
  const lastStart = 21 * 60 - (booking.mins || 60); // must finish by 9pm-ish
  for (let m = 10 * 60; m <= lastStart; m += 90) {
    const h = Math.floor(m / 60), mm = m % 60;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bk-time';
    const label = `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    btn.textContent = label;
    const past = isToday && m <= now.getHours() * 60 + now.getMinutes() + 90;
    if (past || slotTaken(booking.day, h, mm)) btn.classList.add('is-off');
    btn.addEventListener('click', () => {
      timesEl.querySelectorAll('.bk-time').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      booking.time = label;
      stepEls[3].classList.remove('is-locked');
      refreshSummary();
    });
    timesEl.appendChild(btn);
  }
}

/* step 3 — details & confirm */
[nameEl, phoneEl, areaEl, noteEl].forEach((el) => el.addEventListener('input', refreshSummary));

function fmtDay(d) {
  return `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`;
}

function refreshSummary() {
  const ready = booking.service && booking.day && booking.time
    && nameEl.value.trim() && phoneEl.value.trim() && areaEl.value;
  confirmBtn.disabled = !ready;
  if (!booking.service || !booking.day || !booking.time) { summaryEl.hidden = true; return; }
  summaryEl.hidden = false;
  summaryEl.innerHTML =
    `SESSION · ${booking.service.toUpperCase()} · ${booking.mins} MIN · RS ${booking.price.toLocaleString()}<br>` +
    `WHEN · ${fmtDay(booking.day)} · ${booking.time} PKT<br>` +
    `WHERE · ${areaEl.value ? areaEl.value.toUpperCase() : '·'}`;
}

confirmBtn.addEventListener('click', () => {
  const msg =
`Assalam-o-Alaikum! I'd like to book a session with Nomadian Touch.

• Session: ${booking.service} (${booking.mins} min, Rs ${booking.price.toLocaleString()})
• Day: ${fmtDay(booking.day)}
• Time: ${booking.time} (PKT)
• Name: ${nameEl.value.trim()}
• WhatsApp: ${phoneEl.value.trim()}
• Area: ${areaEl.value}${noteEl.value.trim() ? `\n• Note: ${noteEl.value.trim()}` : ''}

Please confirm my slot. Shukriya!`;
  const url = OWNER_WHATSAPP
    ? `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(msg)}`
    : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank', 'noopener');
});
