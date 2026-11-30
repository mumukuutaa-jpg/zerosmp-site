/* =========================================================
   ZeroSMP — main.js
   Config lives at the top. Everything else is progressive.
   ========================================================= */
(() => {
  'use strict';

  /* ---------------- CONFIG ---------------- */
  const CONFIG = {
    serverIp: 'play.yourserver.net',
    season2Launch: '2027-01-01T00:00:00+06:00',
    signupEndpoint: '', // Set a URL to POST { email } — empty = save to localStorage
    typedPhrases: [
      'Survive the night. Build the legend.',
      'A brand-new world is loading.',
      'Zero resets. Infinite stories.'
    ]
  };

  /* ---------------- Helpers ---------------- */
  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReduced = () => motionQuery.matches;
  const pad2 = (n) => String(n).padStart(2, '0');
  const delay = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  /* ---------------- Toasts ---------------- */
  const toastHost = $('#toasts');

  function showToast(message) {
    if (!toastHost) return;
    while (toastHost.children.length >= 3) {
      toastHost.firstElementChild.remove();
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastHost.appendChild(toast);
    window.setTimeout(() => {
      toast.classList.add('is-leaving');
      window.setTimeout(() => toast.remove(), 320);
    }, 3200);
  }

  /* ---------------- Year ---------------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------- Server IP + copy ---------------- */
  $$('[data-server-ip]').forEach((el) => {
    el.textContent = CONFIG.serverIp;
  });

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {
        /* fall through to legacy copy */
      }
    }
    try {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.cssText = 'position:fixed;top:-1000px;left:-1000px;opacity:0;pointer-events:none';
      document.body.appendChild(temp);
      temp.select();
      temp.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      temp.remove();
      return ok;
    } catch (err) {
      return false;
    }
  }

  $$('[data-copy-ip]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ok = await copyText(CONFIG.serverIp);
      showToast(ok ? `Copied server IP — ${CONFIG.serverIp}` : `Copy failed. Server IP: ${CONFIG.serverIp}`);
    });
  });

  /* ---------------- Drawer ---------------- */
  const drawer = $('#drawer');
  const overlay = $('#drawerOverlay');
  const menuBtn = $('#menuBtn');
  const drawerClose = $('#drawerClose');
  let lastFocused = null;

  function drawerFocusables() {
    return $$('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])', drawer)
      .filter((el) => el.offsetWidth > 0 || el.offsetHeight > 0);
  }

  function openDrawer() {
    if (!drawer || drawer.classList.contains('is-open')) return;
    lastFocused = document.activeElement;
    drawer.classList.add('is-open');
    overlay.classList.add('is-open');
    drawer.removeAttribute('aria-hidden');
    menuBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
    window.setTimeout(() => {
      if (drawer.classList.contains('is-open') && drawerClose) {
        drawerClose.focus({ preventScroll: true });
      }
    }, 90);
  }

  function closeDrawer(restoreFocus = true) {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    overlay.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');

    if (restoreFocus) {
      const target = lastFocused && document.contains(lastFocused) ? lastFocused : menuBtn;
      target.focus({ preventScroll: true });
    } else if (document.activeElement && drawer.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    drawer.setAttribute('aria-hidden', 'true');
  }

  function trapFocus(event) {
    const items = drawerFocusables();
    if (!items.length) return;
    if (!drawer.contains(document.activeElement)) {
      event.preventDefault();
      items[0].focus();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      if (drawer.classList.contains('is-open')) closeDrawer();
      else openDrawer();
    });
  }

  if (drawerClose) drawerClose.addEventListener('click', () => closeDrawer());
  if (overlay) overlay.addEventListener('click', () => closeDrawer());

  $$('#drawer a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => closeDrawer(false));
  });

  document.addEventListener('keydown', (event) => {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDrawer();
    } else if (event.key === 'Tab') {
      trapFocus(event);
    }
  });

  /* ---------------- Countdown ---------------- */
  const launchTime = Date.parse(CONFIG.season2Launch);
  const countdownEl = $('#countdown');
  const tagTextEl = $('.tag__text');
  let countdownTimer = 0;
  let countdownFinished = false;

  function renderCountdown() {
    const fields = {
      days: $('#cd-days'),
      hours: $('#cd-hours'),
      minutes: $('#cd-minutes'),
      seconds: $('#cd-seconds')
    };
    if (!fields.days) return;

    if (!Number.isFinite(launchTime)) {
      Object.keys(fields).forEach((key) => {
        if (fields[key]) fields[key].textContent = '—';
      });
      return;
    }

    const diff = Math.max(0, launchTime - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor(diff / 3600000) % 24;
    const minutes = Math.floor(diff / 60000) % 60;
    const seconds = Math.floor(diff / 1000) % 60;

    fields.days.textContent = pad2(days);
    fields.hours.textContent = pad2(hours);
    fields.minutes.textContent = pad2(minutes);
    fields.seconds.textContent = pad2(seconds);

    if (diff === 0 && !countdownFinished) {
      countdownFinished = true;
      if (tagTextEl) tagTextEl.textContent = 'Season 2 — Live Now';
      if (countdownEl) countdownEl.setAttribute('aria-label', 'Season 2 has launched');
      window.clearInterval(countdownTimer);
    }
  }

  if (countdownEl) {
    renderCountdown();
    if (!countdownFinished) countdownTimer = window.setInterval(renderCountdown, 1000);
  }

  /* ---------------- Typewriter ---------------- */
  function initTypewriter() {
    const el = $('#typedText');
    if (!el) return;

    const phrases = (Array.isArray(CONFIG.typedPhrases) ? CONFIG.typedPhrases : [])
      .filter((phrase) => typeof phrase === 'string' && phrase.trim().length > 0);
    if (!phrases.length) phrases.push('Season 2 is coming.');

    if (prefersReduced()) {
      el.textContent = phrases[0];
      return;
    }

    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let timer = 0;

    function tick() {
      const phrase = phrases[phraseIndex];

      if (!deleting) {
        charIndex += 1;
        el.textContent = phrase.slice(0, charIndex);
        if (charIndex >= phrase.length) {
          deleting = true;
          timer = window.setTimeout(tick, 2100);
          return;
        }
        timer = window.setTimeout(tick, 48 + Math.random() * 44);
        return;
      }

      charIndex -= 1;
      el.textContent = phrase.slice(0, charIndex);
      if (charIndex <= 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        timer = window.setTimeout(tick, 380);
        return;
      }
      timer = window.setTimeout(tick, 26);
    }

    window.clearTimeout(timer);
    el.textContent = '';
    timer = window.setTimeout(tick, 550);

    motionQuery.addEventListener('change', () => {
      window.clearTimeout(timer);
      if (prefersReduced()) {
        el.textContent = phrases[0];
        return;
      }
      deleting = false;
      charIndex = 0;
      phraseIndex = 0;
      timer = window.setTimeout(tick, 150);
    });
  }

  initTypewriter();

  /* ---------------- Card tilt (desktop pointers only) ---------------- */
  function initTilt() {
    const tiltCards = $$('.tilt');
    if (!tiltCards.length) return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const canTilt = () => finePointer.matches && !prefersReduced();
    const MAX = 6;

    tiltCards.forEach((card) => {
      let frame = 0;

      card.addEventListener('pointerenter', () => {
        if (canTilt()) card.classList.add('is-tilting');
      });

      card.addEventListener('pointermove', (event) => {
        if (!canTilt()) return;
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;

        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          card.style.setProperty('--rx', `${((0.5 - py) * MAX).toFixed(2)}deg`);
          card.style.setProperty('--ry', `${((px - 0.5) * MAX).toFixed(2)}deg`);
          card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        });
      });

      card.addEventListener('pointerleave', () => {
        if (frame) cancelAnimationFrame(frame);
        card.classList.remove('is-tilting');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });

    const resetAll = () => {
      tiltCards.forEach((card) => {
        card.classList.remove('is-tilting');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    };

    if (typeof finePointer.addEventListener === 'function') {
      finePointer.addEventListener('change', resetAll);
    }
    motionQuery.addEventListener('change', resetAll);
  }

  initTilt();

  /* ---------------- Feature filters ---------------- */
  function initFilters() {
    const buttons = $$('.filter');
    const cards = $$('.feature');
    if (!buttons.length || !cards.length) return;

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.dataset.filter || 'all';

        buttons.forEach((other) => {
          const active = other === button;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        cards.forEach((card) => {
          const matches = filter === 'all' || card.dataset.category === filter;
          card.hidden = !matches;
          card.classList.remove('pop');
          if (matches) {
            void card.offsetWidth;
            card.classList.add('pop');
          }
        });
      });
    });
  }

  initFilters();

  /* ---------------- Signup form ---------------- */
  function initSignup() {
    const form = $('#signupForm');
    if (!form) return;

    const input = $('#email');
    const button = $('#signupBtn');
    const errorEl = $('#emailError');
    const successEl = $('#signupSuccess');
    if (!input || !button) return;

    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
    const STORE_KEY = 'zerosmp:signups';
    let submitting = false;

    function setError(message) {
      if (!errorEl) return;
      errorEl.textContent = message;
      errorEl.hidden = false;
      input.setAttribute('aria-invalid', 'true');
    }

    function clearError() {
      if (!errorEl) return;
      errorEl.hidden = true;
      errorEl.textContent = '';
      input.removeAttribute('aria-invalid');
    }

    function setSuccess(message) {
      if (!successEl) return;
      successEl.textContent = message;
      successEl.hidden = false;
      if (errorEl) errorEl.hidden = true;
    }

    function readSignups() {
      try {
        const raw = window.localStorage.getItem(STORE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (err) {
        return [];
      }
    }

    function saveSignup(email) {
      const list = readSignups();
      const exists = list.some((entry) => {
        const stored = entry && typeof entry.email === 'string' ? entry.email : '';
        return stored.toLowerCase() === email.toLowerCase();
      });
      if (exists) return false;
      list.push({ email, ts: new Date().toISOString() });
      window.localStorage.setItem(STORE_KEY, JSON.stringify(list));
      return true;
    }

    input.addEventListener('input', () => {
      if (errorEl && !errorEl.hidden) clearError();
      if (successEl && !successEl.hidden) successEl.hidden = true;
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (submitting) return;

      const email = input.value.trim();

      if (!email) {
        setError('Please enter your email address.');
        input.focus();
        return;
      }
      if (!EMAIL_RE.test(email)) {
        setError('That email doesn’t look right. Try name@example.com.');
        input.focus();
        return;
      }

      clearError();
      if (successEl) successEl.hidden = true;
      submitting = true;
      button.classList.add('is-loading');
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      form.setAttribute('aria-busy', 'true');

      try {
        if (CONFIG.signupEndpoint) {
          const response = await fetch(CONFIG.signupEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, source: 'zerosmp-site' })
          });
          if (!response.ok) throw new Error(`Signup failed with ${response.status}`);
          setSuccess('You’re on the list. We’ll email you the second Season 2 opens.');
        } else {
          await delay(650);
          const isNew = saveSignup(email);
          setSuccess(
            isNew
              ? 'You’re on the list. We’ll email you the second Season 2 opens.'
              : 'You’re already on the list — we’ll see you at launch.'
          );
        }
        showToast('Launch alert saved');
        form.reset();
      } catch (err) {
        setError('Something went wrong. Please try again in a moment.');
        showToast('Could not save your email');
      } finally {
        submitting = false;
        button.classList.remove('is-loading');
        button.disabled = false;
        button.removeAttribute('aria-busy');
        form.removeAttribute('aria-busy');
      }
    });
  }

  initSignup();

  /* ---------------- Scroll reveal ---------------- */
  function initReveal() {
    const items = $$('.reveal');
    if (!items.length) return;
    if (prefersReduced() || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -8% 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  initReveal();

  /* ---------------- Header state + back to top ---------------- */
  const header = $('#topbar');
  const toTop = $('#toTop');

  function initScrollUI() {
    let ticking = false;

    function update() {
      const y = window.scrollY || document.documentElement.scrollTop;
      if (header) header.classList.toggle('is-scrolled', y > 8);
      if (toTop) toTop.classList.toggle('is-visible', y > 600);
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );

    update();

    if (toTop) {
      toTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReduced() ? 'auto' : 'smooth' });
        const brand = $('.topbar .logo');
        if (brand) brand.focus({ preventScroll: true });
      });
    }
  }

  initScrollUI();
})();
