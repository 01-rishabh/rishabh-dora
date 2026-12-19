/* Rishabh Dora portfolio concept, light edition.
   Everything that moves every frame moves with transform or opacity only. */
const { gsap, ScrollTrigger, Lenis } = window;
gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Phones and tablets: native scrolling is smoother than any JS scroll
const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
// A short haptic tick, on touch devices only (Android; iOS ignores it)
const buzz = (ms) => { if (touch) navigator.vibrate?.(ms); };
const phoneMQ = matchMedia('(max-width: 900px)');

// The mobile address bar resizing the viewport must not recalculate every scroll animation
ScrollTrigger.config({ ignoreMobileResize: true });

/* ---------- Scrolling: Lenis on desktop, native on touch ---------- */
let lenis = null;
let scrollVel = 0;
if (!reduce && !touch) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 });
  lenis.on('scroll', (e) => { ScrollTrigger.update(); scrollVel = e.velocity; });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
} else {
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { scrollVel = s.getVelocity() / 60; } });
}
gsap.ticker.add(() => { scrollVel *= 0.92; });

document.querySelectorAll('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    e.preventDefault();
    if (id.length < 2) return; // placeholder links
    const el = document.querySelector(id);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.2 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }),
);

/* ---------- Light and dark ----------
   The inline script in <head> sets the theme before the first paint. The page opens in light; the
   button flips it, saves the choice, and cross-fades the colours. */
function themeToggle() {
  const root = document.documentElement;
  const btn = document.querySelector('.theme-btn');
  const meta = document.querySelector('meta[name=theme-color]');
  const apply = (t, fade) => {
    if (fade && !reduce) {
      root.classList.add('theme-fade');
      clearTimeout(apply.t);
      apply.t = setTimeout(() => root.classList.remove('theme-fade'), 600);
    }
    root.dataset.theme = t;
    meta.content = t === 'dark' ? '#1d1f22' : '#f4f2ec';
    btn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    dispatchEvent(new Event('themechange'));
  };
  apply(root.dataset.theme === 'dark' ? 'dark' : 'light', false);
  btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch {}
    buzz(6);
    apply(next, true);
  });
}

/* ---------- Top bar: gains a paper background once you leave the top ---------- */
function topBar() {
  ScrollTrigger.create({ start: 40, end: 'max', toggleClass: { targets: '.top', className: 'is-scrolled' } });
}

/* ---------- Endless rows: the hero words and the ticker ----------
   One loop for both. Each drifts slowly and speeds up with the scroll; only while on screen. */
function loopRow(row, base) {
  const set = row.firstElementChild;
  const clone = set.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  row.appendChild(clone);
  if (reduce) return;
  let w = set.offsetWidth;
  let x = 0;
  let inView = false;
  addEventListener('resize', () => { w = set.offsetWidth; });
  document.fonts.ready.then(() => { w = set.offsetWidth; });
  ScrollTrigger.create({ trigger: row, start: 'top bottom', end: 'bottom top', onToggle: (s) => { inView = s.isActive; } });
  gsap.ticker.add((_t, dt) => {
    if (!inView) return;
    x -= (base + Math.min(Math.abs(scrollVel) * 0.012, 0.9)) * dt;
    if (x <= -w) x += w;
    row.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
  });
}

/* ---------- Hero: entrance, then the capsule eases back as you scroll away ---------- */
function hero() {
  if (reduce) return;
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from('.capsule__in', { y: 60, scale: 0.92, opacity: 0, duration: 1.4 })
    .from('.hero__words', { opacity: 0, duration: 1.6 }, '<0.1')
    .from('.top', { y: -16, opacity: 0, duration: 0.9, clearProps: 'transform' }, '<0.2')
    .from('.hero__bar > *', { y: 20, opacity: 0, duration: 0.9, stagger: 0.07 }, '<0.1');
  gsap.to('.capsule__in', {
    scale: 0.9,
    yPercent: -6,
    ease: 'none',
    force3D: true,
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: lenis ? true : 0.3 },
  });
}

/* ---------- Scroll reveals ---------- */
function reveals() {
  if (reduce) return;
  gsap.utils.toArray('.reveal-up').forEach((el) => {
    gsap.from(el, { y: 28, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  // The objects drop onto the mat one by one; the polaroid starts developing
  gsap.from('.pcard', {
    y: -40, opacity: 0, duration: 0.9, ease: 'back.out(1.6)', stagger: 0.09, force3D: true, clearProps: 'transform,opacity',
    scrollTrigger: { trigger: '.mat', start: 'top 72%', once: true, onEnter: () => document.querySelector('.mat').classList.add('is-in') },
  });
  gsap.from('.contact__word', { yPercent: 22, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.contact__stage', start: 'top 80%', once: true } });
}

/* ---------- The console ----------
   Knobs that have never been touched stay still. Hover one (or tap it on a phone) and it fills
   with its colour, the panel below swaps its woven waves for the knob's description, and the knob
   makes one full clockwise turn, then holds still while the cursor stays on it. Once the cursor
   leaves, the colour and description go and the knob keeps turning clockwise at a slow, steady
   pace. Hovering it again pauses the slow spin and gives another full turn. Dragging turns a
   knob by hand. Pads flash and send a ripple through the waves. Per frame, only the spinning
   knobs' transforms and one canvas change, and only while the console is on screen. */
function mixer() {
  const info = document.querySelector('.console__cell--info');
  const title = info.querySelector('.info__title');
  const desc = info.querySelector('.info__desc');
  const IDLE = 16; // slow spin, degrees per second (a full turn in about 22s)
  const knobs = [...document.querySelectorAll('.dial')].map((d, i) => ({
    d,
    i,
    el: d.querySelector('.dial__knob'),
    name: d.querySelector('.dial__label span').innerHTML.replace(/<br\s*\/?>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(),
    text: d.querySelector('.sr-only').textContent,
    colour: getComputedStyle(d).getPropertyValue('--c').trim(),
    angle: 0,
    speed: 0,     // current idle speed, eases towards IDLE
    idle: false,  // true once the knob has been touched and let go
    held: false,  // cursor or finger on it
    turn: null,   // the full-turn tween
  }));

  const paint = (k) => { k.el.style.transform = `rotate(${k.angle.toFixed(2)}deg)`; };

  // Panel: waves by default; a knob's title and description while that knob is in use
  let shown = null;
  let hideT = 0;
  let swapT = 0;
  const show = (k) => {
    clearTimeout(hideT);
    if (shown === k) return;
    knobs.forEach((o) => o.d.classList.toggle('is-on', o === k));
    clearTimeout(swapT);
    if (shown) {
      info.classList.add('is-swapping');
      swapT = setTimeout(() => { title.textContent = k.name; desc.textContent = k.text; info.classList.remove('is-swapping'); }, 160);
    } else {
      title.textContent = k.name;
      desc.textContent = k.text;
    }
    shown = k;
    info.classList.add('is-text');
  };
  const hide = (delay) => {
    clearTimeout(hideT);
    hideT = setTimeout(() => {
      shown = null;
      knobs.forEach((o) => o.d.classList.remove('is-on'));
      info.classList.remove('is-text');
    }, delay);
  };

  // One full clockwise turn from wherever the knob is
  const fullTurn = (k, then) => {
    if (reduce) { then?.(); return; }
    k.turn?.kill();
    k.speed = 0;
    k.turn = gsap.to(k, {
      angle: k.angle + 360,
      duration: 1.3,
      ease: 'power3.inOut',
      onUpdate: () => paint(k),
      onComplete: () => { k.turn = null; then?.(); },
    });
  };
  const release = (k) => { k.held = false; k.idle = true; };

  knobs.forEach((k) => {
    const el = k.el;
    let drag = null;
    // Mouse: colour, description and a full turn on the way in; hold while hovered; idle on the way out
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      k.held = true;
      show(k);
      fullTurn(k);
    });
    el.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse' || drag) return;
      release(k);
      hide(120);
    });

    // Drag to turn by hand (mouse: right or up turns clockwise; touch: sideways, so vertical
    // swipes still scroll). On touch, a tap without dragging gives the full turn.
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button) return;
      show(k);
      drag = { x: e.clientX, y: e.clientY, a: k.angle, mouse: e.pointerType === 'mouse', moved: false, last: 0 };
      try { el.setPointerCapture(e.pointerId); } catch {}
      k.held = true;
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 6) return;
      if (!drag.moved) { drag.moved = true; k.turn?.kill(); k.turn = null; k.speed = 0; k.d.classList.add('is-turning'); }
      k.angle = drag.a + (drag.mouse ? dx - dy : dx) * 0.9;
      paint(k);
      const notch = Math.round(k.angle / 30);
      if (notch !== drag.last) { drag.last = notch; buzz(3); }
    });
    const end = (e) => {
      if (!drag) return;
      const { mouse, moved } = drag;
      drag = null;
      k.d.classList.remove('is-turning');
      if (mouse) {
        // still hovering after a drag: hold; the slow spin starts when the cursor leaves
        if (!el.matches(':hover')) { release(k); hide(120); }
        return;
      }
      if (moved || e.type === 'pointercancel') release(k);
      else { buzz(6); fullTurn(k, () => release(k)); }
      hide(4000); // on a phone the description stays up for a few seconds
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);

    // Keyboard: focus shows the description; Enter or Space gives the full turn
    el.addEventListener('focus', () => show(k));
    el.addEventListener('blur', () => hide(120));
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      k.held = true;
      fullTurn(k, () => release(k));
    });
  });

  // Pads: flash the light, show the name on touch, and send a ripple through the waves
  let pulse = 0;
  document.querySelectorAll('.pad').forEach((p) => {
    // the name tag replaces the browser's own tooltip
    const tip = document.createElement('span');
    tip.className = 'pad__tip';
    tip.setAttribute('aria-hidden', 'true');
    tip.textContent = p.title;
    p.setAttribute('aria-label', p.title);
    p.removeAttribute('title');
    p.appendChild(tip);
    let off = 0;
    let tipOff = 0;
    p.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') {
        document.querySelectorAll('.pad.is-tip').forEach((o) => o.classList.remove('is-tip'));
        p.classList.add('is-tip');
        clearTimeout(tipOff);
        tipOff = setTimeout(() => p.classList.remove('is-tip'), 1400);
      }
      pulse = 1;
      clearTimeout(off);
      p.classList.add('is-hit');
      off = setTimeout(() => p.classList.remove('is-hit'), 140);
      buzz(6);
    });
  });

  // Woven waves: six thin strands of the same wave, a sixth of a cycle apart, flowing slowly to
  // the right and fading out at both ends. Each knob has a coloured marker riding one strand at a
  // fixed spot; its label sits above or below, alternating.
  const canvas = document.querySelector('.weave');
  const ctx = canvas.getContext('2d');
  const STRANDS = 6;
  const MARKS = knobs.map((k, c) => ({ x: [0.14, 0.38, 0.62, 0.86][c], strand: [1, 4, 2, 5][c], up: c % 2 === 1, k }));
  const font = getComputedStyle(document.body).fontFamily;
  let strandColour = '';
  let labelColour = '';
  const readTheme = () => {
    const css = getComputedStyle(document.documentElement);
    strandColour = `rgba(${css.getPropertyValue('--fg-rgb').trim()}, 0.22)`;
    labelColour = css.getPropertyValue('--muted').trim();
    if (reduce) draw(0);
  };
  addEventListener('themechange', readTheme);
  let W = 0, H = 0, dpr = 1;
  const fit = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  };
  fit();
  new ResizeObserver(fit).observe(canvas);

  const draw = (t) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const top = 22;            // room for the upper labels
    const bottom = H - 22;     // and the lower ones
    const mid = (top + bottom) / 2;
    const amp = (bottom - top) / 2 - 6;
    const k = (Math.PI * 2) / Math.max(180, W / 4.2); // about four crossings across the panel
    const flow = t * 0.7;
    const strandY = (s, x) => {
      const ripple = pulse * 0.35 * Math.sin(x * 0.05 - t * 8) * Math.exp(-Math.abs(x - W / 2) / (W * 0.3));
      return mid + amp * (Math.sin(x * k - flow + (s * Math.PI * 2) / STRANDS) * (1 - pulse * 0.2) + ripple);
    };

    // strands
    ctx.lineWidth = 1;
    ctx.strokeStyle = strandColour;
    for (let s = 0; s < STRANDS; s++) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 3) {
        const y = strandY(s, x);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // fade both ends into the panel
    ctx.globalCompositeOperation = 'destination-in';
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.12, 'rgba(0,0,0,1)');
    g.addColorStop(0.88, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';

    // markers and labels
    ctx.font = `500 ${W < 420 ? 10 : 11}px ${font}`;
    ctx.textAlign = 'center';
    MARKS.forEach((m) => {
      const x = m.x * W;
      const y = strandY(m.strand, x);
      ctx.fillStyle = m.k.colour;
      ctx.beginPath();
      ctx.roundRect(x - 4, y - 4, 8, 8, 1.5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(29,31,34,0.18)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = labelColour;
      ctx.textBaseline = m.up ? 'top' : 'bottom';
      ctx.fillText(m.k.name, x, m.up ? 2 : H - 2);
    });
  };

  readTheme();
  if (reduce) { draw(0); return; }
  let inView = false;
  ScrollTrigger.create({ trigger: '.console', start: 'top bottom', end: 'bottom top', onToggle: (s) => { inView = s.isActive; } });
  gsap.ticker.add((time, dtMs) => {
    if (!inView) return;
    const dt = Math.min(dtMs, 50) / 1000;
    knobs.forEach((kn) => {
      if (!kn.idle || kn.held || kn.turn) return;
      kn.speed += (IDLE - kn.speed) * Math.min(1, dt * 1.5); // ease into the slow spin
      kn.angle += kn.speed * dt;
      paint(kn);
    });
    pulse *= 0.94;
    draw(time);
  });
}

/* ---------- How I work: a roadmap that fills as you scroll ----------
   The brass line grows with the scroll (scaleY only), each organisation lights up when the line
   reaches its node, and the counter shows how many stages you have passed, ending at the ongoing one. */
function experience() {
  const list = document.querySelector('.xp-list');
  const items = [...list.querySelectorAll(':scope > .xp')];
  const n = items.length;
  const num = document.querySelector('.xp-count__n > span');
  document.querySelector('.xp-count__of').textContent = `of ${n}`;
  const fill = document.createElement('span');
  fill.className = 'xp-fill';
  fill.setAttribute('aria-hidden', 'true');
  list.prepend(fill);
  // End the line at the last node rather than at the bottom of the last entry
  const last = items[n - 1];
  const setEnd = () => list.style.setProperty('--xp-end', `${list.offsetHeight - last.offsetTop - 12}px`);
  setEnd();
  addEventListener('resize', setEnd);
  document.fonts.ready.then(setEnd);

  if (reduce) {
    items.forEach((it) => it.classList.add('is-on'));
    fill.style.transform = 'scaleY(1)';
    num.textContent = n;
    return;
  }

  // The fill's tip sits at 60% of the screen height; a node lights when it passes that line
  const LINE = 'top 60%';
  gsap.to(fill, {
    scaleY: 1,
    ease: 'none',
    scrollTrigger: { trigger: list, start: LINE, endTrigger: last, end: LINE, scrub: lenis ? true : 0.3 },
  });

  let shown = 0;
  const count = () => {
    const k = items.filter((it) => it.classList.contains('is-on')).length;
    if (k === shown) return;
    const up = k > shown;
    shown = k;
    gsap.fromTo(num, { yPercent: up ? 60 : -60, opacity: 0 }, {
      yPercent: 0, opacity: 1, duration: 0.45, ease: 'expo.out', force3D: true,
      onStart: () => { num.textContent = k; },
    });
  };
  items.forEach((it) => {
    ScrollTrigger.create({
      trigger: it,
      start: LINE,
      onEnter: () => { it.classList.add('is-on'); count(); },
      onLeaveBack: () => { it.classList.remove('is-on'); count(); },
    });
  });
}

/* ---------- The mat: interest cards you can drag around ----------
   Mouse: drag straight away. Touch: a sideways swipe drags at once, holding still for a moment
   picks a card up in any direction, and a vertical swipe still scrolls the page. Cards stay inside the mat; the one you touch comes to the top. */
function mat() {
  const mat = document.querySelector('.mat');
  const cards = [...mat.querySelectorAll('.pcard')];
  const EDGE = 10;  // keep this much mat showing around a card
  const HOLD = 180; // ms: holding still this long picks a card up in any direction
  let z = 10;
  cards.forEach((c) => {
    let ox = 0, oy = 0;   // the card's offset, in screen pixels
    let drag = null;      // the drag in progress
    let press = null;     // a touch that has not become a drag or a scroll yet
    let hold = 0;
    // The offset uses the translate property, which applies outside the card's scale (72% on phones,
    // a little larger while picked up), so the card moves exactly with the finger or mouse.
    const place = () => { c.style.translate = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`; };

    // Start a drag. The limits come from where the card and the mat are on screen right now.
    const begin = (x, y, id) => {
      const m = mat.getBoundingClientRect();
      const r = c.getBoundingClientRect();
      drag = {
        x, y, ox, oy,
        minX: m.left + EDGE - r.left, maxX: m.right - EDGE - r.right,
        minY: m.top + EDGE - r.top, maxY: m.bottom - EDGE - r.bottom,
      };
      press = null;
      c.classList.add('is-drag');
      c.style.zIndex = ++z;
      try { c.setPointerCapture(id); } catch {}
    };
    const move = (x, y) => {
      const d = drag;
      const dx = Math.max(d.minX, Math.min(d.maxX, x - d.x));
      const dy = Math.max(d.minY, Math.min(d.maxY, y - d.y));
      ox = d.ox + dx;
      oy = d.oy + dy;
      place();
    };

    c.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') {
        if (e.button) return;
        e.preventDefault();
        begin(e.clientX, e.clientY, e.pointerId);
        return;
      }
      // Touch: wait to see what the finger does. Sideways starts a drag at once; holding still
      // picks the card up; moving up or down first is a page scroll.
      press = { x: e.clientX, y: e.clientY, id: e.pointerId };
      clearTimeout(hold);
      hold = setTimeout(() => {
        if (!press) return;
        begin(press.x, press.y, press.id);
        buzz(8);
      }, HOLD);
    });
    c.addEventListener('pointermove', (e) => {
      if (drag) { move(e.clientX, e.clientY); return; }
      if (!press) return;
      const dx = e.clientX - press.x;
      const dy = e.clientY - press.y;
      if (Math.hypot(dx, dy) < 6) return;
      clearTimeout(hold);
      if (Math.abs(dx) > Math.abs(dy)) {
        begin(press.x, press.y, press.id);
        buzz(6);
        move(e.clientX, e.clientY);
      } else {
        press = null; // a vertical swipe: let the page scroll
      }
    });
    const end = () => {
      clearTimeout(hold);
      press = null;
      if (!drag) return;
      drag = null;
      c.classList.remove('is-drag');
    };
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    // Once a card is picked up, the finger moves the card, not the page
    c.addEventListener('touchmove', (e) => { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });
    c.addEventListener('contextmenu', (e) => e.preventDefault());
  });
  // Coffee: on touch, a tap (without dragging) stirs the cup; the mouse gets the stir on hover in CSS
  const coffee = mat.querySelector('.pcard--coffee');
  if (coffee) {
    let tap = null;
    let stirT = 0;
    coffee.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') tap = { x: e.clientX, y: e.clientY }; });
    coffee.addEventListener('pointerup', (e) => {
      if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 6) {
        coffee.classList.remove('is-stir');
        void coffee.offsetWidth; // restart the stir
        coffee.classList.add('is-stir');
        clearTimeout(stirT);
        stirT = setTimeout(() => coffee.classList.remove('is-stir'), 1700);
        buzz(5);
      }
      tap = null;
    });
    coffee.addEventListener('pointercancel', () => { tap = null; });
  }
  // Layout changes between phone and desktop: put every card back on its spot
  phoneMQ.addEventListener('change', () => cards.forEach((c) => { c.style.translate = ''; }));
}

/* ---------- Piles on the mat: tap an object to fan its subcards out ----------
   Any .pcard with a .pile inside is a pile: its subcards sit under the object, peeking out.
   A tap or click (without dragging) spreads them in an arc around the object, opening towards the
   middle of the mat and staying inside its edges; the pile comes to the front and the other objects dim. Tapping it again, tapping
   elsewhere, Esc or starting to drag it gathers them back. Keyboard: the small pill toggles it. */
function fanStacks() {
  const mat = document.querySelector('.mat');
  const piles = [...mat.querySelectorAll('.pcard')].filter((p) => p.querySelector('.pile'));
  if (!piles.length) return;
  let open = null;

  const scaleOf = (el) => { const s = parseFloat(getComputedStyle(el).scale); return Number.isFinite(s) && s > 0 ? s : 1; };

  // Spread the subcards on a circle around the object: same distance from its centre, evenly
  // spaced, the first subcard (the favourite) in the middle of the arc, each turned slightly
  // outward like a hand of cards. Cards are never nudged one by one (that breaks the circle):
  // instead the whole arc is turned around the object, starting from the direction of the mat's
  // middle, until all of them fit inside the mat without touching the object or each other.
  // The smallest circle that works wins.
  const fanOut = (card) => {
    const subs = [...card.querySelectorAll('.subcard')];
    const s = scaleOf(card);
    const m = mat.getBoundingClientRect();
    const inset = 12;
    const box = { l: m.left + inset, t: m.top + inset, r: m.right - inset, b: m.bottom - inset - 26 }; // clear of the hint line
    const face = card.firstElementChild.getBoundingClientRect();
    const cx = face.left + face.width / 2;
    const cy = face.top + face.height / 2;
    const toMiddle = Math.atan2((m.top + m.height / 2) - cy, (m.left + m.width / 2) - cx);
    const slots = subs.map((_, i) => (i === 0 ? 0 : i % 2 ? -Math.ceil(i / 2) : Math.ceil(i / 2))); // 0, -1, 1, -2, 2 ...
    const raw = subs.map((sub) => ({ w: sub.offsetWidth * s, h: sub.offsetHeight * s })); // each card's own size
    // the box each card takes up once turned (7 degrees per slot), so the fit check sees the real footprint
    const dims = raw.map((d, i) => {
      const t = Math.abs(slots[i]) * 7 * Math.PI / 180;
      return { w: d.w * Math.cos(t) + d.h * Math.sin(t), h: d.w * Math.sin(t) + d.h * Math.cos(t) };
    });
    const w = Math.max(...dims.map((d) => d.w));
    const h = Math.max(...dims.map((d) => d.h));
    const pad = 6 * s + 2;
    const hits = (p, q) => !(p.r + pad <= q.l || q.r + pad <= p.l || p.b + pad <= q.t || q.b + pad <= p.t);
    const faceBox = { l: face.left, t: face.top, r: face.right, b: face.bottom };
    const fits = (p) => p.l >= box.l && p.r <= box.r && p.t >= box.t && p.b <= box.b;
    const ring = (R, base, step) => slots.map((k, i) => {
      const a = base + k * step;
      const { w: cw, h: ch } = dims[i];
      const x = cx + Math.cos(a) * R - cw / 2; // the card's centre sits on the circle
      const y = cy + Math.sin(a) * R - ch / 2;
      return { l: x, t: y, r: x + cw, b: y + ch };
    });
    const ok = (rs) => rs.every(fits) && !rs.some((p, i) => hits(p, faceBox) || rs.some((q, j) => j > i && hits(p, q)));

    const deg = Math.PI / 180;
    const turns = [0]; // try the arc pointing at the mat's middle first, then turned further each side
    for (let d = 10; d <= 180; d += 10) turns.push(d * deg, -d * deg);
    const steps = [52 * deg, 62 * deg, 74 * deg, 90 * deg, 105 * deg];
    const R0 = Math.min(face.width, face.height) / 2 + Math.min(w, h) / 2 + 6 * s;
    let rects = null;
    search: for (let n = 0; n < 40; n++) {
      const R = R0 + n * (4 * s + 2);
      for (const t of turns) {
        for (const st of steps) {
          const rs = ring(R, toMiddle + t, st);
          if (ok(rs)) { rects = rs; break search; }
        }
      }
    }
    if (!rects) {
      // nothing fits on a clean circle (a very small mat): fall back to a circle squeezed inside
      rects = ring(R0 + 40 * s, toMiddle, 62 * deg).map((p) => {
        const pw = p.r - p.l, ph = p.b - p.t;
        const x = Math.max(box.l, Math.min(box.r - pw, p.l));
        const y = Math.max(box.t, Math.min(box.b - ph, p.t));
        return { l: x, t: y, r: x + pw, b: y + ph };
      });
    }
    subs.forEach((sub, i) => {
      const k = slots[i];
      const now = sub.getBoundingClientRect();
      // where the subcard sits without its current transform
      const restL = now.left - gsap.getProperty(sub, 'x') * s;
      const restT = now.top - gsap.getProperty(sub, 'y') * s;
      // aim the card's centre at the centre of its (turned) box
      const tl = (rects[i].l + rects[i].r) / 2 - raw[i].w / 2;
      const tt = (rects[i].t + rects[i].b) / 2 - raw[i].h / 2;
      gsap.to(sub, {
        x: (tl - restL) / s,
        y: (tt - restT) / s,
        rotation: k * 7, // a slight outward fan
        duration: reduce ? 0 : 0.75,
        delay: reduce ? 0 : Math.abs(k) * 0.07,
        ease: 'back.out(1.4)',
        force3D: true,
      });
    });
  };

  const setOpen = (card, on) => {
    const toggle = card.querySelector('.pile__toggle');
    const pile = card.querySelector('.pile');
    card.classList.toggle('is-open', on);
    toggle?.setAttribute('aria-expanded', String(on));
    pile.setAttribute('aria-hidden', String(!on));
    if (on) {
      if (open && open !== card) setOpen(open, false);
      open = card;
      mat.classList.add('is-focus');
      if (!card.dataset.z) card.dataset.z = card.style.zIndex || 'auto';
      card.style.zIndex = 999;
      fanOut(card);
      buzz(6);
    } else {
      if (open === card) open = null;
      if (!open) mat.classList.remove('is-focus');
      gsap.to(card.querySelectorAll('.subcard'), {
        x: 0, y: 0, rotation: 0, duration: reduce ? 0 : 0.45, stagger: reduce ? 0 : 0.04, ease: 'power3.inOut', force3D: true,
        onComplete: () => {
          if (card.classList.contains('is-open')) return;
          card.style.zIndex = card.dataset.z === 'auto' ? '' : card.dataset.z || '';
          delete card.dataset.z;
        },
      });
    }
  };

  piles.forEach((card) => {
    let down = null;
    card.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, moved: false }; });
    card.addEventListener('pointermove', (e) => {
      if (!down || down.moved) return;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) >= 6) {
        down.moved = true;
        if (card.classList.contains('is-open')) setOpen(card, false); // dragging gathers the pile
      }
    });
    card.addEventListener('pointerup', () => {
      if (down && !down.moved) setOpen(card, !card.classList.contains('is-open'));
      down = null;
    });
    card.addEventListener('pointercancel', () => { down = null; });
    // Keyboard only (a pointer tap already toggled through pointerup)
    card.querySelector('.pile__toggle')?.addEventListener('click', (e) => {
      if (e.detail === 0) setOpen(card, !card.classList.contains('is-open'));
    });
  });

  // Tap anywhere outside the open pile, or press Esc, to gather it
  document.addEventListener('pointerdown', (e) => { if (open && !open.contains(e.target)) setOpen(open, false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) setOpen(open, false); });
  // Leaving the section closes it too
  ScrollTrigger.create({ trigger: mat, start: 'top bottom', end: 'bottom top', onToggle: (st) => { if (!st.isActive && open) setOpen(open, false); } });
}

/* ---------- Contact capsule: tap or click it and the knob slides to the far end ----------
   Once the knob arrives, the link opens (when it points somewhere real). Tapping again while it
   is open slides the knob back. Hovering does nothing. */
function capsuleCta() {
  const cta = document.querySelector('.capsule-cta');
  const knob = cta.querySelector('.capsule-cta__knob');
  const size = () => cta.style.setProperty('--travel', `${cta.clientWidth - knob.offsetWidth - 20}px`);
  size();
  addEventListener('resize', size);
  let go = 0;
  cta.addEventListener('click', (e) => {
    e.preventDefault();
    clearTimeout(go);
    const open = cta.classList.toggle('is-open');
    if (!open) return;
    buzz(8);
    const href = cta.getAttribute('href');
    if (href && href !== '#') go = setTimeout(() => { location.href = href; }, reduce ? 0 : 750);
  });
}

/* ---------- Dock (phones): a soft pill slides under the section in view ---------- */
function dock() {
  const links = [...document.querySelectorAll('.dock a[data-sec]')];
  const pill = document.querySelector('.dock__pill');
  const active = new Set();
  const paint = () => {
    const i = links.findIndex((_, k) => active.has(k));
    links.forEach((l, k) => l.classList.toggle('is-on', k === i));
    pill.style.opacity = i < 0 ? '0' : '1';
    if (i >= 0) pill.style.transform = `translateX(${i * 56}px)`;
  };
  links.forEach((l, k) => {
    ScrollTrigger.create({
      trigger: l.dataset.sec,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => { if (self.isActive) active.add(k); else active.delete(k); paint(); },
    });
  });
  paint();
}

/* ---------- A short haptic tick on tap (Android) ---------- */
function haptics() {
  document.querySelectorAll('.avail, .dock a, .socials a').forEach((el) =>
    el.addEventListener('touchstart', () => buzz(8), { passive: true }));
}

/* ---------- Boot ---------- */
themeToggle();
topBar();
loopRow(document.querySelector('.hero__track'), 0.018);
loopRow(document.querySelector('.ticker__row'), 0.03);
experience(); // sizes its line first so later triggers measure the final page height
mixer();
mat();
fanStacks();
capsuleCta();
dock();
haptics();
reveals();
hero();
document.fonts.ready.then(() => ScrollTrigger.refresh());
addEventListener('load', () => ScrollTrigger.refresh());
phoneMQ.addEventListener('change', () => ScrollTrigger.refresh());
