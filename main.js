/* ==========================================================
   ZeroSMP — interactive behaviour
   Edit the CONFIG block to change dates, IP and signup endpoint.
   ========================================================== */
(() => {
  'use strict';

  // ---------- CONFIG ----------
  const CONFIG = {
    serverIp: 'play.yourserver.net',           // <- your real server address
    season2Launch: '2027-01-01T00:00:00+06:00', // Season 2 launch: 1 January 2027, midnight Dhaka time (UTC+6)
    signupEndpoint: '',                        // <- e.g. a Formspree / Google Forms / your API URL. Leave '' to store locally.
    typedPhrases: [
      'A fresh start. A harder world.',
      'Build, survive, and claim the throne.',
      'Every season starts from zero.'
    ]
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Year ----------
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Toasts ----------
  function toast(message, type = 'ok', ms = 2800) {
    const wrap = $('#toasts');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast' + (type === 'error' ? ' is-error' : '');
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-out');
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }, ms);
  }

  // ---------- Nav: scrolled state, mobile menu, active link ----------
  const nav = $('#nav');
  const burger = $('#burger');
  const links = $('#navLinks');

  function onScrollNav() {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 20);
    const toTop = $('#toTop');
    if (toTop) toTop.classList.toggle('is-visible', window.scrollY > 600);
  }
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  const overlay = $('#overlay');
  const drawerClose = $('#drawerClose');
  function setMenu(open) {
    if (!burger || !links) return;
    burger.classList.toggle('is-open', open);
    links.classList.toggle('is-open', open);
    if (overlay) overlay.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger) burger.addEventListener('click', () => setMenu(!links.classList.contains('is-open')));
  $$('#navLinks a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  if (drawerClose) drawerClose.addEventListener('click', () => setMenu(false));
  if (overlay) overlay.addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Highlight the nav link for the section currently in view
  const sectionLinks = new Map();
  $$('#navLinks a[href^="#"]').forEach(a => sectionLinks.set(a.getAttribute('href').slice(1), a));
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach(a => a.removeAttribute('aria-current'));
        const a = sectionLinks.get(entry.target.id);
        if (a) a.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => spy.observe(s));
  }

  // ---------- Back to top ----------
  const toTopBtn = $('#toTop');
  if (toTopBtn) toTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  // ---------- Typewriter tagline ----------
  const typedEl = $('#typed');
  if (typedEl && !reduceMotion) {
    let p = 0, c = 0, deleting = false;
    const tick = () => {
      const phrase = CONFIG.typedPhrases[p];
      typedEl.textContent = phrase.slice(0, c);
      let delay = deleting ? 35 : 70;
      if (!deleting && c === phrase.length) { delay = 1800; deleting = true; }
      else if (deleting && c === 0) { deleting = false; p = (p + 1) % CONFIG.typedPhrases.length; delay = 400; }
      else c += deleting ? -1 : 1;
      setTimeout(tick, delay);
    };
    tick();
  } else if (typedEl) {
    typedEl.textContent = CONFIG.typedPhrases[0];
  }

  // ---------- Copy IP ----------
  const ipEl = $('#serverIp');
  const drawerIpEl = $('#drawerIp');
  const copyBtn = $('#copyIp');
  if (CONFIG.serverIp) {
    if (ipEl) ipEl.textContent = CONFIG.serverIp;
    if (drawerIpEl) drawerIpEl.textContent = CONFIG.serverIp;
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback for non-secure contexts / older browsers
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    }
  }

  if (copyBtn && ipEl) {
    copyBtn.addEventListener('click', async () => {
      const ok = await copyText(ipEl.textContent.trim());
      const label = $('.btn__text', copyBtn);
      if (ok) {
        toast('Server IP copied. See you in-game!');
        if (label) { label.textContent = 'Copied!'; setTimeout(() => (label.textContent = 'Copy IP'), 1800); }
      } else {
        toast('Copy failed. Please copy the IP manually.', 'error');
      }
    });
  }

  // ---------- Countdown ----------
  const launch = new Date(CONFIG.season2Launch).getTime();
  const cd = { d: $('#cdD'), h: $('#cdH'), m: $('#cdM'), s: $('#cdS') };
  const countdownWrap = $('#countdown');

  function renderCountdown() {
    const diff = launch - Date.now();
    if (diff <= 0) {
      if (countdownWrap) {
        countdownWrap.classList.add('is-live');
        countdownWrap.innerHTML = '<div class="cd" style="min-width:auto;padding:18px 28px"><span style="font-size:1.4rem">ZeroSMP S2 is LIVE!</span></div>';
      }
      clearInterval(cdTimer);
      return;
    }
    const pad = n => String(n).padStart(2, '0');
    if (cd.d) cd.d.textContent = Math.floor(diff / 86400000);
    if (cd.h) cd.h.textContent = pad(Math.floor(diff / 3600000) % 24);
    if (cd.m) cd.m.textContent = pad(Math.floor(diff / 60000) % 60);
    if (cd.s) cd.s.textContent = pad(Math.floor(diff / 1000) % 60);
  }
  const cdTimer = setInterval(renderCountdown, 1000);
  renderCountdown();

  // ---------- Feature filter tabs ----------
  const tabs = $$('.tab');
  const cards = $$('#featureGrid .feature');
  tabs.forEach(tab => tab.addEventListener('click', () => {
    const f = tab.dataset.filter;
    tabs.forEach(t => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    cards.forEach(card => {
      const show = f === 'all' || card.dataset.cat === f;
      card.classList.toggle('is-hidden', !show);
      if (show && !reduceMotion) {
        card.classList.remove('is-visible');
        requestAnimationFrame(() => card.classList.add('is-visible'));
      }
    });
  }));

  // ---------- Scroll reveal ----------
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el, i) => { el.style.setProperty('--d', (i % 4) * 90); io.observe(el); });
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  // ---------- Tilt + spotlight on cards (pointer devices only) ----------
  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    $$('.tilt').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        const rx = ((y / r.height) - 0.5) * -6;
        const ry = ((x / r.width) - 0.5) * 6;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');
      });
      card.addEventListener('mouseleave', () => (card.style.transform = ''));
    });
  }

  // ---------- Signup form ----------
  const form = $('#signupForm');
  const emailInput = $('#email');
  const emailError = $('#emailError');
  const thanks = $('#thanks');
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function validateEmail() {
    const v = emailInput.value.trim();
    let msg = '';
    if (!v) msg = 'Please enter your email.';
    else if (!EMAIL_RE.test(v)) msg = 'That email doesn\'t look right.';
    emailError.textContent = msg;
    emailInput.classList.toggle('is-invalid', !!msg);
    return !msg;
  }

  if (emailInput) emailInput.addEventListener('input', () => { if (emailInput.classList.contains('is-invalid')) validateEmail(); });

  if (form) {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      thanks.textContent = '';
      if (!validateEmail()) { emailInput.focus(); return; }

      const email = emailInput.value.trim();
      const submitBtn = $('button[type="submit"]', form);
      submitBtn.classList.add('is-loading');
      submitBtn.disabled = true;

      try {
        if (CONFIG.signupEndpoint) {
          const res = await fetch(CONFIG.signupEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ email, source: 'zerosmp-site' })
          });
          if (!res.ok) throw new Error('Request failed');
        } else {
          // No backend configured: keep a local copy so nothing is lost while testing.
          const list = JSON.parse(localStorage.getItem('zerosmp_signups') || '[]');
          if (!list.includes(email)) list.push(email);
          localStorage.setItem('zerosmp_signups', JSON.stringify(list));
          await new Promise(r => setTimeout(r, 500));
        }
        thanks.textContent = "You're on the list. We'll be in touch!";
        toast('Thanks! You\'re signed up for S2 updates.');
        form.reset();
      } catch {
        toast('Something went wrong. Please try again.', 'error');
      } finally {
        submitBtn.classList.remove('is-loading');
        submitBtn.disabled = false;
      }
    });
  }
})();
