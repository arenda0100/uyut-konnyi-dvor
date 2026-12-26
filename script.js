/* ==========================================================================
   Уют у Конного Двора · script.js  (ШАГ 3)
   Оживляет сайт: появление блоков, навигатор-тропа, гирлянда, калькулятор,
   снег и светлячки на фоне.

   ★ ЧТО МОЖНО МЕНЯТЬ — только блок CONFIG ниже (телефоны, цены, фото/видео).
   ========================================================================== */
(() => {
  'use strict';

  /* ===================== CONFIG: ваши данные ===================== */
  const CONFIG = {
    phones: { sofia: '+79938869953', ekaterina: '+79517616206' },
    instagram: 'uyut_u_konnogo_dvora_',
    vk: 'https://vk.ru/ukd_rest',

    // Цены в рублях. weekday: null — значит «цена уточняется».
    // Когда узнаете цену будней — впишите число, например: weekday: 12000
    prices: {
      weekday: null,       // Будни (вс–чт), за сутки для 4 гостей
      weekend: 17000,      // Пятница и суббота, за сутки для 4 гостей
      includedGuests: 4,   // сколько гостей входит в цену
      extraGuest: 2000,    // доплата за каждого следующего (за сутки)
      sauna: 5000,
      chan: 5000,
      chanDecor: 2000,
      broom: 500,
      deposit: 5000
    },

    // ФОТО И ВИДЕО. Когда будут файлы — положите их в папку media
    // и впишите имя файла напротив нужного места, например: 'hero': 'media/hero.mp4'
    // Пустые кавычки '' — значит «пока заглушка».
    media: {
      'hero': '',          // главный экран (видео или фото) — в арке
      'house-night': '',   // дом вечером
      'terrace': '',       // терраса
      'interior': '',      // спальня / интерьер
      'horse': '',         // лошади
      'ride': '',          // прогулка верхом
      'map': ''            // карта или фото дороги
    }
  };

  /* ===================== помощники ===================== */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const rub = n => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, '\u00a0') + '\u00a0₽';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad = n => String(n).padStart(2, '0');

  /* ===================== 1. Запуск ===================== */
  const fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise(r => setTimeout(r, 1400))]).then(() => {
    requestAnimationFrame(() => document.body.classList.add('is-loaded'));
  });

  /* ===================== 2. Появление блоков + цифры ===================== */
  function countUp(el) {
    const to = +el.dataset.count; if (!to) return;
    if (reduce) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1300;
    const tick = t => {
      const k = clamp((t - t0) / dur, 0, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    el.textContent = '0';
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      $$('[data-count]', e.target).forEach(countUp);
      io.unobserve(e.target);
    }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
    $$('.rv').forEach(el => io.observe(el));
  } else {
    $$('.rv').forEach(el => el.classList.add('is-in'));
  }

  /* ===================== 3. Прокрутка: тропа, меню, фон ===================== */
  const stages = $$('.stage');
  const trailLinks = $$('.trail a');
  const menuLinks = $$('.menu a');
  const topbar = $('.topbar');
  const tbN = $('[data-tb-n]'), tbT = $('[data-tb-t]'), tbP = $('[data-tb-p]');
  let tops = [], docH = 1, vh = 1, ticking = false, lastIdx = -1;

  function measure() {
    vh = innerHeight;
    docH = Math.max(1, root.scrollHeight);
    tops = stages.map(s => s.getBoundingClientRect().top + scrollY);
  }
  function onScroll() {
    const y = scrollY;
    const max = Math.max(1, docH - vh);
    const p = clamp(y / max, 0, 1);
    root.style.setProperty('--p', p.toFixed(4));
    topbar.classList.toggle('is-solid', y > 24);

    const probe = y + vh * .4;
    let i = 0;
    for (let k = 0; k < tops.length; k++) if (probe >= tops[k]) i = k;
    const next = tops[i + 1] !== undefined ? tops[i + 1] : docH;
    let frac = clamp((probe - tops[i]) / Math.max(1, next - tops[i]), 0, 1);
    let rp = (i + frac) / Math.max(1, tops.length - 1);
    if (y + vh >= docH - 6) { i = tops.length - 1; rp = 1; }
    root.style.setProperty('--rp', clamp(rp, 0, 1).toFixed(4));

    if (i !== lastIdx) {
      lastIdx = i;
      trailLinks.forEach((a, k) => a.classList.toggle('is-act', k === i));
      const id = stages[i] ? stages[i].id : '';
      menuLinks.forEach(a => a.classList.toggle('is-act', a.getAttribute('href') === '#' + id));
      if (tbN && stages[i]) {
        tbN.textContent = stages[i].dataset.n;
        tbT.textContent = stages[i].dataset.title;
      }
    }
    root.style.setProperty('--tb', p.toFixed(4));
    if (tbP) tbP.textContent = Math.round(p * 100) + '%';
    ticking = false;
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { measure(); req(); buildLights(); sizeScene(); });
  addEventListener('load', () => { measure(); req(); });
  measure(); onScroll();
  if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); req(); }).observe(document.body);

  /* ===================== 4. Меню на телефоне ===================== */
  const burger = $('.burger'), sheet = $('#sheet');
  function setMenu(open) {
    if (!burger || !sheet) return;
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (open) {
      sheet.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('is-open')));
      document.body.style.overflow = 'hidden';
    } else {
      sheet.classList.remove('is-open');
      document.body.style.overflow = '';
      setTimeout(() => { if (!sheet.classList.contains('is-open')) sheet.hidden = true; }, 400);
    }
  }
  if (burger) {
    burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
    $$('a', sheet).forEach(a => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  }

  /* ===================== 5. Курсор, магнит, параллакс ===================== */
  if (fine && !reduce) {
    const cur = $('.cursor'); let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy, on = false;
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      if (!on) { on = true; cur.classList.add('is-on'); cx = tx; cy = ty; }
    }, { passive: true });
    document.addEventListener('mouseleave', () => { on = false; cur.classList.remove('is-on'); });
    (function loop() {
      cx += (tx - cx) * .2; cy += (ty - cy) * .2;
      cur.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener('mouseover', e => {
      cur.classList.toggle('is-hot', !!e.target.closest('a,button,label,[data-magnet]'));
    });

    $$('[data-magnet]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.translate = `${((e.clientX - r.left) / r.width - .5) * 14}px ${((e.clientY - r.top) / r.height - .5) * 10}px`;
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });

    const hero = $('.hero');
    if (hero) hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      hero.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    });
  }

  /* ===================== 6. Гирлянда над главным экраном ===================== */
  const lightsBox = $('.lights');
  function buildLights() {
    if (!lightsBox) return;
    const W = lightsBox.clientWidth, H = lightsBox.clientHeight;
    if (!W) return;
    const swags = Math.max(2, Math.round(W / 430));
    const sw = W / swags, sag = Math.min(H * .5, 46);
    let wire = '', bulbs = '', n = 0;
    for (let s = 0; s < swags; s++) {
      const x0 = s * sw, x1 = x0 + sw, y0 = 6, cxm = x0 + sw / 2, cym = y0 + sag * 2;
      wire += `M${x0} ${y0}Q${cxm} ${cym} ${x1} ${y0}`;
      const count = Math.max(5, Math.round(sw / 38));
      for (let k = 1; k < count; k++) {
        const t = k / count, u = 1 - t;
        const x = u * u * x0 + 2 * u * t * cxm + t * t * x1;
        const y = u * u * y0 + 2 * u * t * cym + t * t * y0;
        bulbs += `<circle cx="${x.toFixed(1)}" cy="${(y + 5).toFixed(1)}" r="3.2" style="--i:${n++}"/>`;
      }
    }
    lightsBox.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path class="wire" d="${wire}"/><g>${bulbs}</g></svg>`;
  }
  buildLights();

  /* ===================== 7. Калькулятор стоимости ===================== */
  const calc = $('[data-calc]');
  const P = CONFIG.prices;
  // цены в левой таблице — из CONFIG
  const wk = $('[data-price="weekday"]'), we = $('[data-price="weekend"]');
  if (wk) wk.textContent = P.weekday ? rub(P.weekday) : 'уточняйте';
  if (we) we.textContent = rub(P.weekend);

  if (calc) {
    const inEl = calc.elements.in, outEl = calc.elements.out, decor = calc.elements.decor;
    const rowsEl = $('[data-rows]', calc), totEl = $('[data-tot]', calc), totL = $('[data-tot-l]', calc), hint = $('[data-hint]', calc);
    const vals = {};
    $$('.step', calc).forEach(st => {
      const key = st.dataset.step, min = +st.dataset.min, max = +st.dataset.max;
      vals[key] = +st.dataset.val;
      const out = $('output', st);
      st.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        vals[key] = clamp(vals[key] + (+b.dataset.dir), min, max);
        out.textContent = vals[key];
        update();
      });
    });

    const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const parse = s => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
    const ru = d => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
    const plural = (n, a, b, c) => { const m = n % 100, k = n % 10; return (m > 10 && m < 20) ? c : k === 1 ? a : (k > 1 && k < 5) ? b : c; };

    // даты по умолчанию: ближайшие пятница → воскресенье
    const today = new Date(); today.setHours(0, 0, 0, 0);
    inEl.min = iso(today);
    const fri = new Date(today); fri.setDate(fri.getDate() + ((5 - fri.getDay() + 7) % 7 || 7));
    const sun = new Date(fri); sun.setDate(sun.getDate() + 2);
    inEl.value = iso(fri); outEl.value = iso(sun); outEl.min = iso(new Date(fri.getTime() + 864e5));

    inEl.addEventListener('change', () => {
      const a = parse(inEl.value); if (!a) return update();
      const min = new Date(a); min.setDate(min.getDate() + 1);
      outEl.min = iso(min);
      const b = parse(outEl.value);
      if (!b || b <= a) outEl.value = iso(min);
      update();
    });
    outEl.addEventListener('change', update);
    decor.addEventListener('change', update);

    let state = null;
    function compute() {
      const a = parse(inEl.value), b = parse(outEl.value);
      if (!a || !b || b <= a) return null;
      let weekend = 0, weekday = 0;
      for (let d = new Date(a); d < b; d.setDate(d.getDate() + 1)) {
        const w = d.getDay(); (w === 5 || w === 6) ? weekend++ : weekday++;
      }
      const nights = weekend + weekday, g = vals.guests;
      const rows = []; let sum = 0, unknown = false;
      if (weekend) { const v = weekend * P.weekend; sum += v; rows.push([`Пт и сб · ${weekend} ${plural(weekend, 'ночь', 'ночи', 'ночей')} × ${rub(P.weekend)}`, rub(v)]); }
      if (weekday) {
        if (P.weekday) { const v = weekday * P.weekday; sum += v; rows.push([`Будни · ${weekday} ${plural(weekday, 'ночь', 'ночи', 'ночей')} × ${rub(P.weekday)}`, rub(v)]); }
        else { unknown = true; rows.push([`Будни · ${weekday} ${plural(weekday, 'ночь', 'ночи', 'ночей')}`, 'уточняйте']); }
      }
      const extra = Math.max(0, g - P.includedGuests);
      if (extra) { const v = extra * P.extraGuest * nights; sum += v; rows.push([`Доп. ${extra} ${plural(extra, 'гость', 'гостя', 'гостей')} × ${nights} ${plural(nights, 'ночь', 'ночи', 'ночей')}`, rub(v)]); }
      if (vals.sauna) { const v = vals.sauna * P.sauna; sum += v; rows.push([`Баня × ${vals.sauna}`, rub(v)]); }
      if (vals.chan) { const v = vals.chan * P.chan; sum += v; rows.push([`Чан × ${vals.chan}`, rub(v)]); }
      if (decor.checked) { sum += P.chanDecor; rows.push(['Украшение чана', rub(P.chanDecor)]); }
      if (vals.broom) { const v = vals.broom * P.broom; sum += v; rows.push([`Веник × ${vals.broom}`, rub(v)]); }
      return { a, b, nights, weekend, weekday, g, rows, sum, unknown };
    }
    function update() {
      state = compute();
      rowsEl.innerHTML = '';
      if (!state) {
        totEl.textContent = '—'; totL.textContent = 'Итого';
        hint.textContent = 'Выберите даты заезда и выезда.';
        return;
      }
      state.rows.forEach(([l, v], i) => {
        const li = document.createElement('li'); li.style.animationDelay = (i * .04) + 's';
        li.innerHTML = `<span></span><b></b>`; li.firstChild.textContent = l; li.lastChild.textContent = v;
        rowsEl.appendChild(li);
      });
      totEl.textContent = (state.unknown && !state.sum) ? 'по запросу' : rub(state.sum);
      totL.textContent = state.unknown ? 'Итого без будних ночей' : 'Итого';
      hint.textContent = `${state.nights} ${plural(state.nights, 'ночь', 'ночи', 'ночей')} · заезд с 15:00, выезд до 12:00. ` +
        `Залог ${rub(P.deposit)} вносится при заселении и возвращается после проверки дома.` +
        (state.unknown ? ' Цену будних дней уточните у администратора.' : '');
    }

    function requestText() {
      if (!state) return 'Здравствуйте! Хочу забронировать дом «Уют у Конного Двора». Подскажите, пожалуйста, свободные даты.';
      const extras = [];
      if (vals.sauna) extras.push(`баня × ${vals.sauna}`);
      if (vals.chan) extras.push(`чан × ${vals.chan}`);
      if (decor.checked) extras.push('украшение чана');
      if (vals.broom) extras.push(`веник × ${vals.broom}`);
      return [
        'Здравствуйте! Хочу забронировать дом «Уют у Конного Двора».',
        `Заезд: ${ru(state.a)} (с 15:00)`,
        `Выезд: ${ru(state.b)} (до 12:00)`,
        `Гостей: ${state.g}`,
        extras.length ? `Дополнительно: ${extras.join(', ')}` : null,
        `Предварительный расчёт: ${state.unknown && !state.sum ? 'будни — по запросу' : rub(state.sum) + (state.unknown ? ' + будние ночи' : '')}`,
        'Подскажите, пожалуйста, свободны ли эти даты?'
      ].filter(Boolean).join('\n');
    }

    let toastT;
    function toast(msg) {
      const t = $('.toast'); t.textContent = msg; t.classList.add('is-on');
      clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), 3200);
    }
    async function copy(text) {
      try { await navigator.clipboard.writeText(text); return true; }
      catch (e) {
        try {
          const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
          document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok;
        } catch (e2) { return false; }
      }
    }
    $('[data-act="copy"]', calc).addEventListener('click', async () => {
      if (!state) return toast('Сначала выберите даты');
      toast((await copy(requestText())) ? 'Заявка скопирована — отправьте её в сообщения' : 'Не удалось скопировать');
    });
    $('[data-act="ig"]', calc).addEventListener('click', async () => {
      if (await copy(requestText())) toast('Заявка скопирована — вставьте её в чат');
    });
    update();
  }

  /* ===================== 8. Фото и видео ===================== */
  function mountMedia() {
    const videos = [];
    Object.entries(CONFIG.media).forEach(([slot, src]) => {
      if (!src) return;
      const box = $(`[data-slot="${slot}"]`); if (!box) return;
      let el;
      if (/\.(mp4|webm|mov)(\?|$)/i.test(src)) {
        el = document.createElement('video');
        el.muted = true; el.loop = true; el.autoplay = true; el.playsInline = true;
        el.setAttribute('muted', ''); el.setAttribute('playsinline', ''); el.preload = 'auto';
        el.src = src; videos.push(el);
      } else {
        el = document.createElement('img'); el.src = src; el.alt = ''; el.loading = 'lazy'; el.decoding = 'async';
      }
      box.appendChild(el); box.classList.add('has-media');
    });
    // Если телефон/режим энергосбережения не дал запустить видео — запускаем при первом касании
    const kick = () => videos.forEach(v => v.play().catch(() => {}));
    videos.forEach(v => v.play().catch(() => {}));
    if (videos.length) ['pointerdown', 'touchstart', 'keydown', 'scroll'].forEach(ev => addEventListener(ev, kick, { once: true, passive: true }));
  }
  mountMedia();

  /* ===================== 9. Фон: снег и светлячки (canvas) ===================== */
  const cv = $('#scene'); const ctx = cv && cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, parts = [], sprites = {}, quality = 1, running = true;
  function makeSprite(rgb, blur) {
    // blur 0 — резкая точка, 1 — мягкое пятно (размытие «вне фокуса»)
    const S = 64, c = document.createElement('canvas'); c.width = c.height = S;
    const g = c.getContext('2d'), r = S / 2;
    const gr = g.createRadialGradient(r, r, 0, r, r, r);
    const hard = .15 + (1 - blur) * .6;
    gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(hard, `rgba(${rgb},${.9 - blur * .5})`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    return c;
  }
  function initSprites() {
    sprites = { snow: [0, .5, 1].map(b => makeSprite('223,233,245', b)), warm: [0, .6, 1].map(b => makeSprite('255,176,92', b)) };
  }
  function spawn(i, n) {
    const warm = i % 7 === 0; // каждая седьмая частица — тёплый светлячок
    const z = Math.random();
    return {
      warm, z,
      x: Math.random() * W, y: Math.random() * H,
      r: warm ? 3 + z * 8 : .8 + z * 3.2,
      vy: warm ? -(.1 + Math.random() * .25) : .25 + z * .9,
      vx: (Math.random() - .5) * .3, ph: Math.random() * 6.28, sp: .4 + Math.random() * .8,
      a: warm ? .35 + Math.random() * .5 : .25 + z * .6,
      s: z < .33 ? 0 : z < .66 ? 1 : 2
    };
  }
  function sizeScene() {
    if (!cv) return;
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const base = W < 700 ? 46 : 110;
    const n = Math.round(base * quality);
    parts = Array.from({ length: n }, (_, i) => spawn(i, n));
    if (reduce) draw(0, true);
  }
  let last = 0, slow = 0, frames = 0;
  function draw(t, still) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const dt = still ? 0 : Math.min(48, t - last) / 16.7; last = t;
    const sy = scrollY;
    for (const p of parts) {
      if (!still) {
        p.ph += .01 * p.sp * dt;
        p.y += p.vy * dt; p.x += (p.vx + Math.sin(p.ph) * (p.warm ? .35 : .25)) * dt;
        if (p.vy > 0 && p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
        if (p.vy < 0 && p.y < -20) { p.y = H + 20; p.x = Math.random() * W; }
        if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
      }
      const yy = ((p.y - sy * p.z * .12) % (H + 40) + (H + 40)) % (H + 40) - 20;
      const tw = p.warm ? .6 + .4 * Math.sin(p.ph * 3) : 1;
      ctx.globalAlpha = p.a * tw;
      const sp = (p.warm ? sprites.warm : sprites.snow)[p.s], d = p.r * 2 * (p.s === 2 ? 1.6 : 1);
      ctx.drawImage(sp, p.x - d / 2, yy - d / 2, d, d);
    }
    ctx.globalAlpha = 1;
  }
  function frame(t) {
    if (!running) return;
    const t0 = performance.now();
    draw(t);
    // если слабый телефон — уменьшаем число частиц
    frames++;
    if (performance.now() - t0 > 6) slow++;
    if (frames === 90) { if (slow > 40 && quality > .3) { quality *= .5; sizeScene(); } frames = 0; slow = 0; }
    requestAnimationFrame(frame);
  }
  if (cv && ctx) {
    initSprites(); sizeScene();
    if (reduce) { draw(0, true); }
    else {
      requestAnimationFrame(frame);
      document.addEventListener('visibilitychange', () => {
        running = !document.hidden;
        if (running) { last = performance.now(); requestAnimationFrame(frame); }
      });
    }
  }
})();