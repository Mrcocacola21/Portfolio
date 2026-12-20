(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (sel, parent = document) => parent.querySelector(sel);
  const $$ = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

  // ===== Runtime flags =====
  const mq = (q) => window.matchMedia?.(q)?.matches ?? false;
  const reduceMotion = mq('(prefers-reduced-motion: reduce)');
  const isDesktop = mq('(min-width: 980px)');
  const conn = navigator.connection;
  const saveData = !!conn?.saveData;
  const lowNet = /2g/.test(conn?.effectiveType || '');

  // Device capability: decides how heavy the effects may be (petal count, parallax, shine).
  const hc = navigator.hardwareConcurrency || 8;
  const dm = navigator.deviceMemory || 8; // undefined in some browsers
  let highFX = !reduceMotion && isDesktop && !saveData && !lowNet && hc > 4 && dm > 4;

  // ===== Tiny helpers =====
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const requestIdle = (fn, timeout = 250) =>
    window.requestIdleCallback ? window.requestIdleCallback(fn, { timeout }) : window.setTimeout(fn, timeout);
  const scrollY = () => window.scrollY || root.scrollTop || 0;
  const getAbsTop = (el) => el.getBoundingClientRect().top + scrollY();
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } }
  };

  // Fixed header height (it wraps to two rows on mobile), used for anchors and probes.
  const topbar = $('.topbar');
  const headerH = () => (topbar ? topbar.offsetHeight : 70);

  // ===== FX mode (user toggle, persisted) =====
  const FX_KEY = 'fx_mode'; // 'high' | 'low'
  const savedFx = store.get(FX_KEY);
  let fxMode = (savedFx === 'low' || savedFx === 'high') ? savedFx : 'high';
  if (reduceMotion) fxMode = 'low';
  let fxEnabled = fxMode === 'high';

  const applyFxClasses = () => root.classList.toggle('lowfx', !fxEnabled || !highFX);
  applyFxClasses();

  // ===== i18n =====
  // English lives in the HTML itself (also the no-JS fallback); it is captured once at boot,
  // so only strings that are not in the markup are listed here.
  const i18n = {
    en: {
      fx_on: 'High FX',
      fx_off: 'Low FX',
      fx_switch_to_high: 'Switch to High FX',
      fx_switch_to_low: 'Switch to Low FX',
      toast_copied: 'Copied ✨',
      toast_failed: 'Copy failed'
    },
    ua: {
      fx_on: 'High FX',
      fx_off: 'Low FX',
      fx_switch_to_high: 'Увімкнути High FX',
      fx_switch_to_low: 'Увімкнути Low FX',
      toast_copied: 'Скопійовано ✨',
      toast_failed: 'Не вдалось скопіювати',

      skip: 'Перейти до контенту',
      nav_top: 'Головна',
      nav_journey: 'Шлях',
      nav_stack: 'Стек',
      nav_projects: 'Проєкти',
      nav_lore: 'Про мене',
      nav_contact: 'Контакти',

      hero_kicker: 'UA • Студент 4 курсу • Навчався з EPAM',
      hero_title: 'Mrcocacola21',
      hero_sub: 'Максим Зєнєнков — студент 4 курсу НТУ «ХПІ».<br/>Практика та кампусне навчання в EPAM. Будую системи, що працюють як магія.',
      btn_projects: 'Дивитись проєкти',
      btn_contact: 'Написати мені',
      stat_role_k: 'Роль',
      stat_role_v: 'Студент',
      stat_focus_k: 'Фокус',
      stat_focus_v: 'Дані • ПЗ • Автоматизація',
      stat_timezone_k: 'Часовий пояс',
      hint_scroll: 'Скроль ↓ — шлях, стек, квести',

      journey_chip: 'Головний сюжет',
      journey_sub: 'Як я сюди дійшов — університет, EPAM, власні проєкти.',
      journey_title: 'Мій шлях',
      step1_tag: 'Університет',
      step1_title: 'НТУ «ХПІ»',
      step1_desc: 'Зараз на 4 курсі. Алгоритми, ООП, бази даних, методи оптимізації, інформаційні системи, паралельні та розподілені обчислення — і купа курсових, що стали справжніми застосунками.',
      step2_tag: 'EPAM • Практика',
      step2_title: 'Університетська практика з EPAM',
      step2_desc: 'Виробнича практика в університеті під менторством інженерів EPAM: Git, code review та продакшн-стандарти з першого дня.',
      step3_tag: 'EPAM • Campus',
      step3_title: 'Кампусне навчання EPAM',
      step3_desc: 'Після практики продовжив у програмі EPAM Campus: глибший інженерний трек із практичними завданнями, основами хмари (AWS) та регулярним фідбеком від менторів.',
      step4_tag: 'Зараз',
      step4_title: 'Роблю власні проєкти',
      step4_desc: 'Авторитетні ігрові сервери, full-stack платформи, мікросервіси та data-пайплайни — з тестами, CI та Docker. Відкритий до нових викликів.',

      stack_chip: 'Арсенал',
      stack_sub: 'Чим я реально користуюсь — кожен пункт є в репозиторіях нижче.',
      stack_title: 'Технології',
      sg_lang: 'Мови',
      sg_back: 'Бекенд',
      sg_front: 'Фронтенд',
      sg_data: 'Дані',
      sg_ops: 'Інфра та якість',

      proj_chip: 'Журнал квестів',
      proj_sub: 'Наведи на квест (або тапни), щоб побачити деталі.',
      proj_title: 'Проєкти',
      f_all: 'Усі',
      f_fullstack: 'Full-stack',
      f_realtime: 'Realtime та ігри',
      f_data: 'Дані та алгоритми',
      f_backend: 'Бекенд',
      bubble_left: 'Глянь, що тут! ✨',
      bubble_right: 'Обирай квест!',
      tag_flagship: '★ Флагман',
      tag_new: 'Новий',
      open_repo: 'Відкрити на GitHub',
      t_fate: 'Тактична настільна гра',
      d_fate: 'Детермінована покрокова гра про героїв, кубики та приховані наміри. Спільний rules engine, авторитетний Fastify + WebSocket сервер, Prisma/PostgreSQL, React-клієнт, Playwright e2e та CI.',
      t_eventhub: 'Події та квитки',
      d_eventhub: 'Платформа на Django + DRF: JWT-ролі, атомарне бронювання без overselling, QR/PDF квитки, турніри, Celery + Redis та живі WebSocket-сповіщення.',
      t_cfa: 'Ігрові сервери спільноти',
      d_cfa: 'Власні лобі-сервери для Cardfight!! Area, щоб гравці, відрізані від офіційного сервера, знову могли грати: Python TCP + WebSocket сервер, акаунти в Postgres, хостинг на Render і маленька DLL на C, що перенаправляє клієнт.',
      t_vg: 'Платформа карткової гри',
      d_vg: 'Каталог карт і контент-пайплайн, конструктор колод з валідацією формату, rules runtime з прихованою інформацією та збережені кімнати матчів на Supabase + RLS.',
      t_veto: 'Вибір карт для CS2',
      d_veto: 'Лобі з паролем, інвайти капітанів, спостерігачі, BO1/BO3 з вибором сторін і живими оновленнями. Правила veto живуть у Postgres і покриті pgTAP.',
      t_hotel: 'Мікросервіси + Saga',
      d_hotel: 'Шість FastAPI-сервісів з окремою БД на кожен, Saga-оркестрація з компенсацією, ідемпотентність, захист від подвійного бронювання, Docker Compose та e2e тести.',
      t_nyc: 'DWH-пайплайн',
      d_nyc: 'Відтворюваний ELT для даних NYC Taxi: Postgres + dbt + Great Expectations, карантинний шар, бенчмарки та аналіз EXPLAIN.',
      t_par: 'Паралелізм і Spark',
      d_par: 'Дослідження паралелізму в Python із замірами: пули процесів, потоки vs asyncio і GIL, Spark DataFrame/RDD — з тестами та відтворюваними звітами.',
      t_cinema: 'Бронювання в кіно',
      d_cinema: 'Розклад сеансів і продаж квитків для однозального кінотеатру з адмінкою: FastAPI бекенд, React фронтенд, MongoDB та Docker.',
      t_opt: 'Методи оптимізації',
      d_opt: 'Десктопний застосунок у кіберпанк-стилі: методи Коші, Флетчера–Рівза, Полака–Ріб’єра, Ньютона, Нелдера–Міда та Хука–Дживса з контурними графіками й таблицями збіжності.',
      proj_card_extra_desc: '40+ репозиторіїв: лабораторні, курсові, боти, експерименти та сайд-квести.',
      btn_all_repos: 'Усі репо',
      btn_collab: 'Співпраця?',

      lore_chip: 'Лор',
      lore_sub: 'Коротко, без води. Тільки суть.',
      lore_title: 'Про мене',
      lore_p1: 'Я Максим Зєнєнков — студент 4 курсу НТУ «ХПІ». Пройшов університетську практику під менторством EPAM, а потім кампусне навчання EPAM Campus.',
      lore_p2: 'Люблю перетворювати хаос у чисті системи: авторитетні сервери, data-пайплайни, автоматизація та інструменти з хорошим UI.',
      lore_p3: 'Якщо щось можна оптимізувати — значить буде. Якщо анімувати — то плавно. Якщо можна протестувати — вже протестовано.',
      lore_p4: 'А ще я люблю гейміфікувати продукти: квести, прогрес, ачівки та маленькі нагороди перетворюють нудний флоу на щось, до чого хочеться повертатися. Не дарма це портфоліо — журнал квестів 🎮',
      pill_1: 'Про продуктивність',
      pill_2: 'Чиста архітектура',
      pill_3: 'Data-пайплайни',
      pill_4: 'Тести та CI',
      pill_5: 'Смак до UI/UX',
      pill_6: 'Командна робота',
      pill_7: '🎮 Гейміфікація',

      contact_chip: 'Викликати мене',
      contact_sub: 'Найшвидше: Telegram.',
      contact_title: 'Контакти',
      email_k: 'Пошта',
      copy_btn: 'Копіювати',
      btn_email: 'Надіслати лист',
      btn_top: 'На початок',
      footer_made: 'GitHub Pages • Без збірки • Vanilla JS + GSAP'
    }
  };

  // Capture English from the markup (before SplitType touches any element).
  $$('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (!(key in i18n.en)) i18n.en[key] = el.innerHTML.trim().replace(/\s+/g, ' ');
  });

  const getDict = () => i18n[root.dataset.lang] || i18n.en;
  const t = (key) => getDict()[key] ?? i18n.en[key] ?? key;

  function applyLang(lang) {
    root.dataset.lang = lang;
    root.lang = lang === 'ua' ? 'uk' : 'en';
    $$('[data-i18n]').forEach((el) => {
      const val = t(el.dataset.i18n);
      if (/[<>&]/.test(val)) el.innerHTML = val;
      else el.textContent = val;
    });
    const label = $('#langLabel');
    const next = $('#nextlang');
    if (label) label.textContent = lang.toUpperCase();
    if (next) next.textContent = (lang === 'en' ? 'ua' : 'en').toUpperCase();
    store.set('lang', lang);
  }

  const initialLang = (() => {
    const saved = store.get('lang');
    if (saved === 'ua' || saved === 'en') return saved;
    return /^(uk|ru)/i.test(navigator.language || '') ? 'ua' : 'en';
  })();
  applyLang(initialLang);

  $('#langBtn')?.addEventListener('click', () => {
    applyLang(root.dataset.lang === 'en' ? 'ua' : 'en');
    updateFxUI();
  });

  // ===== FX button =====
  const fxBtn = $('#fxBtn');
  const fxLabel = $('#fxLabel');

  function updateFxUI() {
    if (fxLabel) fxLabel.textContent = fxEnabled ? t('fx_on') : t('fx_off');
    fxBtn?.setAttribute('aria-pressed', String(fxEnabled));
    fxBtn?.setAttribute('aria-label', fxEnabled ? t('fx_switch_to_low') : t('fx_switch_to_high'));
  }
  updateFxUI();

  fxBtn?.addEventListener('click', () => {
    fxMode = fxMode === 'high' ? 'low' : 'high';
    if (reduceMotion) fxMode = 'low';
    fxEnabled = fxMode === 'high';
    store.set(FX_KEY, fxMode);
    applyFxClasses();
    updateFxUI();
    applyFxRuntime();
    window.dispatchEvent(new CustomEvent('fxchange', { detail: { fxEnabled } }));
  });

  // ===== Lazy images (fast-scroll safe, with optional fallback) =====
  function lazyLoadImages() {
    const imgs = $$('img[data-src]');
    if (!imgs.length) return;

    const reveal = async (img) => {
      try { if (img.decode) await img.decode(); } catch { /* decode is best-effort */ }
      img.classList.add('is-loaded');
    };

    const load = (img) => {
      const src = img.dataset.src;
      if (!src) return;
      img.removeAttribute('data-src');
      img.addEventListener('error', () => {
        const fb = img.dataset.fallback;
        if (!fb) return;
        img.removeAttribute('data-fallback');
        img.src = fb;
        reveal(img);
      });
      img.src = src;
      reveal(img);
    };

    if (!('IntersectionObserver' in window)) { imgs.forEach(load); return; }

    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        load(e.target);
      }
    }, { rootMargin: '1800px 0px', threshold: 0.01 });
    imgs.forEach((img) => io.observe(img));

    // Idle preload: helps when the user scrolls very fast on first load
    requestIdle(() => imgs.slice(0, 6).forEach(load), 220);
  }
  lazyLoadImages();

  // ===== Progress bar =====
  const progressBar = $('#progressBar');
  let progressQueued = false;
  const updateProgress = () => {
    progressQueued = false;
    if (!progressBar) return;
    const max = Math.max(1, root.scrollHeight - root.clientHeight);
    progressBar.style.transform = `scaleX(${clamp(scrollY() / max, 0, 1).toFixed(4)})`;
  };
  document.addEventListener('scroll', () => {
    if (progressQueued) return;
    progressQueued = true;
    requestAnimationFrame(updateProgress);
  }, { passive: true });
  updateProgress();

  // ===== Toast + copy email =====
  const toast = (() => {
    const el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
    let timer = null;
    return (msg) => {
      el.textContent = msg;
      el.classList.add('is-on');
      clearTimeout(timer);
      timer = setTimeout(() => el.classList.remove('is-on'), 1400);
    };
  })();

  $('#copyEmail')?.addEventListener('click', async (e) => {
    const email = e.currentTarget?.dataset?.copy;
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      toast(t('toast_copied'));
    } catch {
      toast(t('toast_failed'));
    }
  });

  // ===== Scroll-scrubbed theme blending between sections =====
  function initThemeBlend() {
    const themed = $$('[data-theme]');
    if (!themed.length) return;

    const hexToRgb = (hex) => {
      let h = String(hex || '').trim().replace('#', '');
      if (h.length === 3) h = h.split('').map((c) => c + c).join('');
      const n = parseInt(h, 16);
      return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [0, 0, 0];
    };
    const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(' ')})`;

    let frames = [];
    const recalc = () => {
      frames = themed.map((s) => ({
        top: getAbsTop(s),
        c: ['bg0', 'bg1', 'accent', 'accent2'].map((k) => hexToRgb(s.dataset[k]))
      })).sort((a, b) => a.top - b.top);
    };
    recalc();

    const themeColor = $('meta[name="theme-color"]');
    const VARS = ['--bg0', '--bg1', '--accent', '--accent2'];
    let lastKey = '';
    let lastEmit = 0;

    const setVars = (vals) => {
      const key = vals.join('|');
      if (key === lastKey) return;
      lastKey = key;
      VARS.forEach((v, i) => root.style.setProperty(v, vals[i]));
      themeColor?.setAttribute('content', vals[0]);
      const now = performance.now();
      if (now - lastEmit > 140) {
        lastEmit = now;
        window.dispatchEvent(new CustomEvent('themechange'));
      }
    };
    const solid = (f) => setVars(f.c.map((c) => mix(c, c, 0)));

    let queued = false;
    const update = () => {
      queued = false;
      if (!frames.length) return;
      const y = scrollY();
      const probe = y + headerH() + window.innerHeight * 0.28;
      const atBottom = y >= root.scrollHeight - root.clientHeight - 2;

      if (atBottom) return solid(frames[frames.length - 1]);
      if (probe <= frames[0].top) return solid(frames[0]);

      let i = 0;
      while (i + 1 < frames.length && frames[i + 1].top <= probe) i++;
      if (reduceMotion || i === frames.length - 1) return solid(frames[i]);

      const a = frames[i];
      const b = frames[i + 1];
      // Hold each section's own colours and blend only on the approach to the next one,
      // so neighbouring sections never read as the same muddy mid-tone
      const zone = Math.min(window.innerHeight * 0.55, (b.top - a.top) * 0.5);
      const t = clamp((probe - (b.top - zone)) / Math.max(1, zone), 0, 1);
      const k = t * t * (3 - 2 * t);
      setVars(a.c.map((c, j) => mix(c, b.c[j], k)));
    };
    const schedule = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', () => { recalc(); schedule(); }, { passive: true });
    window.addEventListener('layoutchange', () => { recalc(); schedule(); });
    requestIdle(() => { recalc(); schedule(); }, 260);
    schedule();
  }
  initThemeBlend();

  // ===== Anchors: instant scroll with header offset =====
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');

    if (id === '#top' || id === '#') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();

    const isSkip = a.classList.contains('skip');
    if (isSkip) target.focus({ preventScroll: true });
    const offset = isSkip ? 0 : headerH() - 12;
    window.scrollTo({ top: Math.max(0, getAbsTop(target) - offset), behavior: 'auto' });
  });

  // ===== Project tiles: hover (mouse) / tap (touch) to expand =====
  const canHover = mq('(hover: hover) and (pointer: fine)');
  const tiles = $$('#projectsGrid .tile');

  function initTiles() {
    if (!tiles.length) return;
    const grid = $('#projectsGrid');

    // An expanded tile is wider than its cell: open it towards the side that has room
    const placeTile = (tile) => {
      const g = grid.getBoundingClientRect();
      const r = tile.getBoundingClientRect();
      tile.classList.toggle('opens-left', r.left + 330 > g.right + 1);
    };

    const closeAll = (except) => tiles.forEach((t) => {
      if (t !== except) { t.classList.remove('is-open'); t.setAttribute('aria-expanded', 'false'); }
    });

    const toggle = (tile) => {
      const open = !tile.classList.contains('is-open');
      closeAll(tile);
      placeTile(tile);
      tile.classList.toggle('is-open', open);
      tile.setAttribute('aria-expanded', String(open));
      window.dispatchEvent(new Event('layoutchange'));
    };

    // Neighbours shy away from the opened tile. Only the cards move: the grid cells
    // (the hover targets) stay put, so nothing slides out from under the cursor.
    const PUSH = 10;
    const push = (src) => {
      if (!canHover || reduceMotion || root.classList.contains('lowfx')) return;
      const s = src.getBoundingClientRect();
      const sx = s.left + s.width / 2;
      const sy = s.top + s.height / 2;
      const reach = s.width * 2.3;
      tiles.forEach((t) => {
        if (t === src || t.hidden) return unpush(t);
        const r = t.getBoundingClientRect();
        let dx = r.left + r.width / 2 - sx;
        let dy = (r.top + r.height / 2 - sy) * 1.6; // rows sit closer than columns
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.max(0, 1 - d / reach);
        if (!k) return unpush(t);
        dx /= d; dy /= d;
        t.style.setProperty('--px', `${(dx * PUSH * k).toFixed(1)}px`);
        t.style.setProperty('--py', `${(dy * PUSH * 0.7 * k).toFixed(1)}px`);
        t.style.setProperty('--ps', (1 - 0.045 * k).toFixed(3));
      });
    };
    const unpush = (t) => ['--px', '--py', '--ps'].forEach((v) => t.style.removeProperty(v));

    grid.addEventListener('mouseleave', () => tiles.forEach(unpush));
    window.addEventListener('fxchange', () => tiles.forEach(unpush));

    tiles.forEach((tile) => {
      tile.setAttribute('role', 'button');
      tile.setAttribute('aria-expanded', 'false');
      tile.addEventListener('mouseenter', () => { placeTile(tile); push(tile); });
      tile.addEventListener('focusin', () => { placeTile(tile); push(tile); });

      tile.addEventListener('click', (e) => {
        if (e.target.closest('a')) return; // the GitHub link handles itself
        if (canHover) {
          // Mouse: details are already visible on hover, so a click opens the repo
          window.open(tile.dataset.href, '_blank', 'noopener');
        } else {
          toggle(tile);
        }
      });

      tile.addEventListener('keydown', (e) => {
        if (e.target !== tile || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        toggle(tile);
      });
    });

    // Tap outside closes the open tile
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.tile')) closeAll();
    });
    window.addEventListener('resize', () => tiles.forEach(placeTile), { passive: true });
  }
  initTiles();

  // ===== Project filters =====
  function initFilters() {
    const buttons = $$('.filter');
    if (!buttons.length || !tiles.length) return;

    buttons.forEach((btn) => btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      buttons.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', String(on));
      });

      const shown = tiles.filter((tile) => {
        const visible = f === 'all' || (tile.dataset.cat || '').split(/\s+/).includes(f);
        tile.hidden = !visible;
        tile.classList.remove('is-open');
        return visible;
      });

      if (window.gsap && fxEnabled && !reduceMotion) {
        gsap.fromTo(shown, { opacity: 0, scale: 0.94 }, {
          opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.6)', stagger: 0.03, overwrite: true, clearProps: 'transform'
        });
      }

      window.ScrollTrigger?.refresh();
      window.dispatchEvent(new Event('layoutchange'));
    }));
  }
  initFilters();

  // ===== Pointing girls beside the tile grid =====
  function initPointers() {
    const layer = $('#pointers');
    if (!layer) return;

    // Slide in while the grid is on screen, slide out when it leaves
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => layer.classList.toggle('is-in', e.isIntersecting), {
        rootMargin: '-10% 0px -10% 0px'
      }).observe(layer.parentElement);
    } else {
      layer.classList.add('is-in');
    }
  }
  initPointers();

  // ===== Animations (GSAP, built once, then enabled / disabled with FX) =====
  let animationsBooted = false;
  let shineTweens = [];

  function killShine() {
    shineTweens.forEach((tw) => tw?.kill?.());
    shineTweens = [];
  }

  function syncShine() {
    killShine();
    if (!window.gsap || !fxEnabled || !highFX) return;
    shineTweens = gsap.utils.toArray('.btn .btn__shine').map((s) =>
      gsap.to(s, { xPercent: 55, duration: 2.6, ease: 'power2.inOut', repeat: -1, yoyo: true })
    );
  }

  function setStaticVisibleState() {
    if (!window.gsap) return;
    gsap.killTweensOf(['.section', '.card', '.waifu__frame']);
    gsap.set(['.section', '.card'], { clearProps: 'opacity,visibility,transform' });
    gsap.set('.waifu__frame', { clearProps: 'transform' });
  }

  function initAnimations() {
    if (animationsBooted || reduceMotion || !fxEnabled || !window.gsap) return;
    animationsBooted = true;

    if (window.SplitType) {
      try { $$('.split').forEach((el) => new SplitType(el, { types: 'words' })); } catch { /* optional */ }
    }
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray('.section').forEach((sec) => {
      gsap.from(sec, {
        opacity: 0, y: 18, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: sec, start: 'top 80%', toggleActions: 'play none none reverse' }
      });
    });

    if (window.ScrollTrigger?.batch) {
      ScrollTrigger.batch('.card', {
        start: 'top 88%',
        onEnter: (batch) => gsap.fromTo(batch, { opacity: 0, y: 14 }, {
          opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06, overwrite: true
        }),
        onLeaveBack: (batch) => gsap.to(batch, {
          opacity: 0, y: 14, duration: 0.35, ease: 'power2.out', stagger: 0.03, overwrite: true
        })
      });
    }

    // Heading words rise in once
    gsap.utils.toArray('.h2.split').forEach((h) => {
      const words = h.querySelectorAll('.word');
      if (!words.length) return;
      gsap.from(words, {
        yPercent: 60, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.05,
        scrollTrigger: { trigger: h, start: 'top 85%', toggleActions: 'play none none reverse' }
      });
    });

    if (highFX && window.ScrollTrigger) {
      gsap.utils.toArray('.waifu__frame').forEach((frame) => {
        gsap.to(frame, {
          y: -12, ease: 'none',
          scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: 0.55 }
        });
      });
    }
  }

  function applyFxRuntime() {
    if (fxEnabled) {
      initAnimations();
      if (window.ScrollTrigger) {
        ScrollTrigger.getAll().forEach((tr) => tr.enable(false));
        ScrollTrigger.refresh(true);
      }
      syncShine();
    } else {
      killShine();
      window.ScrollTrigger?.getAll().forEach((tr) => tr.disable(false));
      setStaticVisibleState();
    }
  }
  applyFxRuntime();

  // ===== Active nav link =====
  function initActiveNav() {
    const links = $$('.nav__a');
    if (!links.length) return;

    const sections = links
      .map((l) => l.getAttribute('href'))
      .filter((h) => h && h.length > 1 && h !== '#top')
      .map((h) => ({ href: h, el: document.querySelector(h) }))
      .filter((x) => x.el);

    let ordered = [];
    const recalc = () => {
      ordered = sections.map((s) => ({ ...s, top: getAbsTop(s.el) })).sort((a, b) => a.top - b.top);
    };
    recalc();

    let current = '';
    const setActive = (href) => {
      if (href === current) return;
      current = href;
      links.forEach((l) => {
        const on = l.getAttribute('href') === href;
        l.classList.toggle('is-active', on);
        if (on) {
          l.setAttribute('aria-current', 'location');
          // Keep the active pill visible in the horizontally scrolling mobile nav
          const nav = l.parentElement;
          if (nav && nav.scrollWidth > nav.clientWidth) {
            nav.scrollTo({ left: l.offsetLeft - nav.clientWidth / 2 + l.offsetWidth / 2, behavior: 'auto' });
          }
        } else {
          l.removeAttribute('aria-current');
        }
      });
    };

    let queued = false;
    const update = () => {
      queued = false;
      if (!ordered.length) return setActive('#top');
      const y = scrollY();
      const probe = y + headerH() + window.innerHeight * 0.28;
      if (probe < ordered[0].top - 20) return setActive('#top');
      if (y >= root.scrollHeight - root.clientHeight - 2) return setActive(ordered[ordered.length - 1].href);

      let lo = 0, hi = ordered.length - 1, ans = 0;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (ordered[mid].top <= probe) { ans = mid; lo = mid + 1; } else { hi = mid - 1; }
      }
      setActive(ordered[ans].href);
    };
    const schedule = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', () => { recalc(); schedule(); }, { passive: true });
    window.addEventListener('layoutchange', () => { recalc(); schedule(); });
    requestIdle(() => { recalc(); schedule(); }, 300);
    schedule();
  }
  initActiveNav();

  // ===== Sakura petals canvas =====
  function initPetals() {
    const canvas = $('#petals');
    const ctx = canvas?.getContext('2d', { alpha: true });
    if (!ctx || reduceMotion) { if (canvas) canvas.style.opacity = '0'; return; }

    let W = 0, H = 0;
    let grad = null;

    const refreshThemeColors = () => {
      const cs = getComputedStyle(root);
      grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, cs.getPropertyValue('--accent').trim() || '#ff4bd8');
      grad.addColorStop(1, cs.getPropertyValue('--accent2').trim() || '#4bf2ff');
    };

    const setSize = () => {
      const raw = window.devicePixelRatio || 1;
      const dpr = clamp(raw, 1, window.innerWidth * window.innerHeight > 2e6 ? 1.5 : 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      refreshThemeColors();
    };
    setSize();

    const petals = Array.from({ length: highFX ? 22 : 12 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 6 + Math.random() * 10,
      vx: -0.25 - Math.random() * 0.55,
      vy: 0.35 + Math.random() * 0.8,
      rot: Math.random() * Math.PI * 2,
      vr: -0.015 + Math.random() * 0.03,
      wob: Math.random() * 2.4,
      ph: Math.random() * Math.PI * 2
    }));

    const drawPetal = (p, time) => {
      ctx.save();
      ctx.translate(p.x + Math.sin(time * 0.0012 + p.ph) * p.wob, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, 0.75);
      ctx.beginPath();
      ctx.moveTo(0, -p.r);
      ctx.quadraticCurveTo(p.r * 0.9, -p.r * 0.2, 0, p.r);
      ctx.quadraticCurveTo(-p.r * 0.9, -p.r * 0.2, 0, -p.r);
      ctx.fill();
      ctx.restore();
    };

    // The loop only runs while petals are visible: no idle rAF when FX is off or the tab is hidden.
    let rafId = 0;
    let lastT = 0;
    const step = (time) => {
      const dt = Math.min(32, time - lastT || 16);
      lastT = time;
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = highFX ? 0.22 : 0.16;
      ctx.fillStyle = grad;
      for (const p of petals) {
        p.x += p.vx * dt * 0.06;
        p.y += p.vy * dt * 0.06;
        p.rot += p.vr * dt * 0.9;
        if (p.y > H + 40) { p.y = -40; p.x = Math.random() * W; }
        if (p.x < -60) p.x = W + 60;
        drawPetal(p, time);
      }
      rafId = requestAnimationFrame(step);
    };

    const sync = () => {
      const run = fxEnabled && !document.hidden;
      canvas.style.opacity = run ? '1' : '0';
      if (run && !rafId) {
        lastT = performance.now();
        rafId = requestAnimationFrame(step);
      } else if (!run && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        ctx.clearRect(0, 0, W, H);
      }
    };

    document.addEventListener('visibilitychange', sync);
    window.addEventListener('fxchange', sync);
    window.addEventListener('themechange', refreshThemeColors);
    window.addEventListener('resize', setSize, { passive: true });
    sync();
  }
  initPetals();

  // ===== Year =====
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ===== Auto performance guard =====
  // Sample FPS for a few seconds after load; on sustained low FPS drop the heaviest effects, then stop sampling.
  if (!reduceMotion && highFX) {
    let frames = 0, acc = 0, last = performance.now();
    const start = last;
    const sample = (now) => {
      const dt = now - last;
      last = now;
      if (now - start > 2200 && dt > 0 && dt < 200) { frames++; acc += dt; }
      if (frames >= 60) {
        if (1000 / (acc / frames) < 48) {
          highFX = false;
          applyFxClasses();
          killShine();
        }
        return;
      }
      if (now - start < 12000) requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  }
})();
