/* ═══════════════════════════════════════════════════
   VALENTINE'S WEBSITE — script-hardcoded.js
   ✏️ Things you can easily edit are marked with ✏️
═══════════════════════════════════════════════════ */

/* ─────────────────────────────────────────────────
   ✏️ POLAROID DATA WITH HARDCODED IMAGES
   Edit the caption text, rotation, and IMAGE URL for each
   polaroid zone. Zones: hero-l, hero-r, photo-l,
   photo-r, q-l, q-r. Each zone can have 1–2 frames.
   Format: [zoneId, rotation, caption, animDelay, imageURL]
───────────────────────────────────────────────── */
const POLAROID_DATA = [
  ['pz-hero-l',  '-5deg',  'us 💕',       0.1,  'photo1.jpeg'],
  ['pz-hero-r',  '4deg',   ' ♥',    0.2,  'photo2.jpeg'],
  ['pz-photo-l', '6deg',   'always dudu and bubu 🌹',   0.15, 'duduandbubu.png'],
  ['pz-photo-r', '-4deg',  'forever LAB💖',  0.1,  'photo3.jpeg'],
  ['pz-q-l',     '-6deg',  'US IN LAB 💗',  0.2,  'pibbles.png'],
  ['pz-q-r',     '5deg',   'US ✨',    0.1,  'polarbears.jpeg'],
];

/* ─────────────────────────────────────────────────
   ✏️ NO BUTTON TOAST MESSAGES
   These show when she tries to click "No".
   Add or edit as many as you like!
───────────────────────────────────────────────── */
const NO_MSGS = [
  'nope, not an option! 😄',
  'try again, silly 💕',
  'nice try… wrong answer!',
  "haha, I'm faster than you 😂",
  'still a no to "no"!',
  "you can't escape love 💖",
  'not in a million years! 🌹',
  'the answer is always yes 💗',
];


/* ═══════════════════════════════════════════════════
   CANVAS SETUP
═══════════════════════════════════════════════════ */
const bgCanvas = document.getElementById('bgCanvas');
const bgCtx    = bgCanvas.getContext('2d');
const fxCanvas = document.getElementById('fxCanvas');
const fxCtx    = fxCanvas.getContext('2d');

function resize() {
  bgCanvas.width = fxCanvas.width   = window.innerWidth;
  bgCanvas.height = fxCanvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);


/* ═══════════════════════════════════════════════════
   HEART & SPARKLE DRAWING UTILITIES
═══════════════════════════════════════════════════ */
const TWO_PI = Math.PI * 2;
const DEG    = Math.PI / 180;

/** Draw a parametric heart path centred at (cx, cy) */
function heartPath(ctx, cx, cy, size) {
  ctx.beginPath();
  for (let i = 0; i <= 360; i++) {
    const t  = i * DEG;
    const st = Math.sin(t);
    const x  = 16 * st * st * st;
    const y  = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
    const s  = size / 17;
    if (i === 0) ctx.moveTo(cx + x*s, cy + y*s);
    else         ctx.lineTo(cx + x*s, cy + y*s);
  }
  ctx.closePath();
}

function fillHeart(ctx, cx, cy, size, color, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle   = color;
  heartPath(ctx, cx, cy, size);
  ctx.fill();
  ctx.restore();
}

function glowHeart(ctx, cx, cy, size, color, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur  = size * 2;
  ctx.globalAlpha = alpha * 0.4;
  ctx.fillStyle   = color;
  heartPath(ctx, cx, cy, size);
  ctx.fill();
  ctx.shadowBlur  = 0;
  ctx.globalAlpha = alpha;
  ctx.fill();
  ctx.restore();
}

function drawSparkle(ctx, x, y, r, color, alpha) {
  if (alpha <= 0 || r <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth   = Math.max(0.5, r * 0.18);
  ctx.lineCap     = 'round';
  for (let a = 0; a < 4; a++) {
    const ang = a * Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(ang)*r, y + Math.sin(ang)*r);
    ctx.lineTo(x - Math.cos(ang)*r, y - Math.sin(ang)*r);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.4, r * 0.14), 0, TWO_PI);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}


/* ═══════════════════════════════════════════════════
   BACKGROUND FLOATING HEARTS & SPARKLES
═══════════════════════════════════════════════════ */
const COLORS = [
  '#e8436a','#f9c0cb','#ffb7c5','#e8956d',
  '#f07090','#ffd6e0','#c0254d','#ff8fa3'
];

class BgParticle {
  constructor(initial) { this.reset(initial); }
  reset(initial) {
    this.x     = Math.random() * window.innerWidth;
    this.y     = initial ? Math.random() * window.innerHeight : window.innerHeight + 40;
    this.size  = 3 + Math.random() * 14;
    this.speed = 0.25 + Math.random() * 0.7;
    this.drift = (Math.random() - 0.5) * 0.45;
    this.maxA  = 0.04 + Math.random() * 0.18;
    this.alpha = this.maxA;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.angle = 0;
    this.spin  = (Math.random() - 0.5) * 0.022;
    this.phase = Math.random() * TWO_PI;
    this.phSpd = 0.018 + Math.random() * 0.035;
    this.type  = Math.random() < 0.28 ? 'sparkle' : 'heart';
    this.glow  = Math.random() < 0.25;
  }
  update() {
    this.y    -= this.speed;
    this.x    += this.drift;
    this.angle += this.spin;
    this.phase += this.phSpd;
    this.alpha = this.maxA * (0.6 + 0.4 * Math.sin(this.phase));
    if (this.y < -50) this.reset(false);
  }
  draw() {
    if (this.type === 'sparkle') {
      drawSparkle(bgCtx, this.x, this.y, this.size * 0.55, this.color, this.alpha);
    } else {
      bgCtx.save();
      bgCtx.translate(this.x, this.y);
      bgCtx.rotate(this.angle);
      if (this.glow) glowHeart(bgCtx, 0, 0, this.size, this.color, this.alpha);
      else           fillHeart(bgCtx, 0, 0, this.size, this.color, this.alpha);
      bgCtx.restore();
    }
  }
}

const bgParts = [];
for (let i = 0; i < 90; i++) bgParts.push(new BgParticle(true));

(function animateBg() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  bgParts.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(animateBg);
})();


/* ═══════════════════════════════════════════════════
   CUSTOM HEART CURSOR (smooth lerp follow)
═══════════════════════════════════════════════════ */
const curEl = document.getElementById('cur');
let mx = -200, my = -200, cxPos = -200, cyPos = -200;

document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

(function lerpCursor() {
  cxPos += (mx - cxPos) * 0.2;
  cyPos += (my - cyPos) * 0.2;
  curEl.style.left = cxPos + 'px';
  curEl.style.top  = cyPos + 'px';
  requestAnimationFrame(lerpCursor);
})();


/* ═══════════════════════════════════════════════════
   FX PARTICLES — cursor trail & click burst
═══════════════════════════════════════════════════ */
const fxParts = [];
let lastTrail = 0;

class TrailPart {
  constructor(x, y) {
    this.x     = x + (Math.random() - 0.5) * 10;
    this.y     = y + (Math.random() - 0.5) * 10;
    this.vx    = (Math.random() - 0.5) * 1.1;
    this.vy    = -(0.6 + Math.random() * 1.8);
    this.size  = 2 + Math.random() * 8;
    this.alpha = 0.6 + Math.random() * 0.4;
    this.decay = 0.02 + Math.random() * 0.018;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.angle = 0;
    this.spin  = (Math.random() - 0.5) * 0.12;
    this.type  = Math.random() < 0.35 ? 'sparkle' : 'heart';
    this.glow  = Math.random() < 0.35;
  }
  update() {
    this.x += this.vx; this.y += this.vy;
    this.vy += 0.035;  this.angle += this.spin;
    this.alpha -= this.decay;
  }
  draw() {
    if (this.alpha <= 0) return;
    if (this.type === 'sparkle') {
      drawSparkle(fxCtx, this.x, this.y, this.size * 0.6, this.color, this.alpha);
    } else {
      fxCtx.save();
      fxCtx.translate(this.x, this.y); fxCtx.rotate(this.angle);
      if (this.glow) glowHeart(fxCtx, 0, 0, this.size, this.color, this.alpha);
      else           fillHeart(fxCtx, 0, 0, this.size, this.color, this.alpha);
      fxCtx.restore();
    }
  }
  get dead() { return this.alpha <= 0; }
}

class BurstPart {
  constructor(x, y, angle) {
    this.x = x; this.y = y;
    const spd = 4 + Math.random() * 7;
    this.vx    = Math.cos(angle) * spd;
    this.vy    = Math.sin(angle) * spd - 2;
    this.size  = 5 + Math.random() * 11;
    this.alpha = 1;
    this.decay = 0.022 + Math.random() * 0.012;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.angle = 0;
    this.spin  = (Math.random() - 0.5) * 0.14;
    this.glow  = Math.random() < 0.45;
  }
  update() {
    this.x += this.vx; this.y += this.vy;
    this.vy += 0.18;   this.vx *= 0.97;
    this.angle += this.spin; this.alpha -= this.decay;
  }
  draw() {
    if (this.alpha <= 0) return;
    fxCtx.save();
    fxCtx.translate(this.x, this.y); fxCtx.rotate(this.angle);
    if (this.glow) glowHeart(fxCtx, 0, 0, this.size, this.color, this.alpha);
    else           fillHeart(fxCtx, 0, 0, this.size, this.color, this.alpha);
    fxCtx.restore();
  }
  get dead() { return this.alpha <= 0; }
}

/* Spawn trail particles as the mouse moves */
document.addEventListener('mousemove', e => {
  const now = Date.now();
  if (now - lastTrail > 35) {
    lastTrail = now;
    const count = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < count; i++) fxParts.push(new TrailPart(e.clientX, e.clientY));
  }
});

/* Burst on every click */
document.addEventListener('click', e => {
  for (let i = 0; i < 16; i++)
    fxParts.push(new BurstPart(e.clientX, e.clientY, (i / 16) * TWO_PI));
});

(function animateFx() {
  fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  for (let i = fxParts.length - 1; i >= 0; i--) {
    const p = fxParts[i]; p.update(); p.draw();
    if (p.dead) fxParts.splice(i, 1);
  }
  requestAnimationFrame(animateFx);
})();


/* ═══════════════════════════════════════════════════
   CELEBRATION BURST (when she clicks Yes)
═══════════════════════════════════════════════════ */
let celebrating    = false;
const celParts     = [];
let celAnimFrame   = null;

class CelPart {
  constructor() {
    this.x = window.innerWidth / 2;
    this.y = window.innerHeight / 2;
    const a = Math.random() * TWO_PI, spd = 4 + Math.random() * 14;
    this.vx    = Math.cos(a) * spd;
    this.vy    = Math.sin(a) * spd - 7;
    this.size  = 7 + Math.random() * 22;
    this.alpha = 1;
    this.decay = 0.006 + Math.random() * 0.01;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.angle = Math.random() * TWO_PI;
    this.spin  = (Math.random() - 0.5) * 0.08;
    this.glow  = Math.random() < 0.5;
    this.type  = Math.random() < 0.25 ? 'sparkle' : 'heart';
  }
  update() {
    this.x += this.vx; this.y += this.vy;
    this.vy += 0.14;   this.vx *= 0.995;
    this.angle += this.spin; this.alpha -= this.decay;
  }
  draw() {
    if (this.alpha <= 0) return;
    if (this.type === 'sparkle') {
      drawSparkle(fxCtx, this.x, this.y, this.size * 0.7, this.color, this.alpha);
    } else {
      fxCtx.save();
      fxCtx.translate(this.x, this.y); fxCtx.rotate(this.angle);
      if (this.glow) glowHeart(fxCtx, 0, 0, this.size, this.color, this.alpha);
      else           fillHeart(fxCtx, 0, 0, this.size, this.color, this.alpha);
      fxCtx.restore();
    }
  }
  get dead() { return this.alpha <= 0; }
}

function launchCelebration() {
  celebrating = true;

  // Multiple waves of hearts
  const wave = (n, delay) =>
    setTimeout(() => { for (let i = 0; i < n; i++) celParts.push(new CelPart()); }, delay);
  wave(200, 0);
  wave(160, 380);
  wave(120, 760);
  wave(80,  1200);

  // Rain hearts from the top for 7 seconds
  const rStart = Date.now();
  (function rain() {
    if (!celebrating || Date.now() - rStart > 7000) return;
    const p = new BgParticle(false);
    p.y     = -20;
    p.x     = Math.random() * window.innerWidth;
    p.speed = 1.2 + Math.random() * 2.5;
    p.maxA  = 0.55 + Math.random() * 0.45;
    p.alpha = p.maxA;
    p.size  = 7 + Math.random() * 20;
    bgParts.push(p);
    setTimeout(rain, 45);
  })();

  // Animate celebration particles on the fx canvas
  if (celAnimFrame) cancelAnimationFrame(celAnimFrame);
  (function animateCel() {
    if (!celebrating) return;
    for (let i = celParts.length - 1; i >= 0; i--) {
      const p = celParts[i]; p.update(); p.draw();
      if (p.dead) celParts.splice(i, 1);
    }
    celAnimFrame = requestAnimationFrame(animateCel);
  })();
}

function closeCelebration() {
  document.getElementById('celebration').classList.remove('show');
  celebrating = false;
  celParts.length = 0;
}


/* ═══════════════════════════════════════════════════
   WEB AUDIO — no external sound files needed
═══════════════════════════════════════════════════ */
let audioCtx = null;

function getAC() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch(e) {}
  }
  return audioCtx;
}

/** Descending "wrong" buzz played when No is hovered */
function playNo() {
  const ac = getAC(); if (!ac) return;
  try {
    [280, 185, 120].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.connect(g); g.connect(ac.destination);
      o.type = 'sawtooth'; o.frequency.value = f;
      const t = ac.currentTime + i * 0.09;
      g.gain.setValueAtTime(0.1, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.start(t); o.stop(t + 0.22);
    });
  } catch(e) {}
}

/** Ascending C major arpeggio played when Yes is clicked */
function playYes() {
  const ac = getAC(); if (!ac) return;
  try {
    [261.63, 329.63, 392, 523.25, 659.25, 1046.5].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.connect(g); g.connect(ac.destination);
      o.type = i > 3 ? 'triangle' : 'sine'; o.frequency.value = f;
      const t = ac.currentTime + i * 0.11;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(i < 4 ? 0.22 : 0.15, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
      o.start(t); o.stop(t + 1.2);
    });
    // Warm bass pad underneath
    const pad = ac.createOscillator(), pg = ac.createGain();
    pad.connect(pg); pg.connect(ac.destination);
    pad.type = 'sine'; pad.frequency.value = 130.81;
    pg.gain.setValueAtTime(0, ac.currentTime);
    pg.gain.linearRampToValueAtTime(0.15, ac.currentTime + 0.15);
    pg.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 1.8);
    pad.start(); pad.stop(ac.currentTime + 1.9);
  } catch(e) {}
}


/* ═══════════════════════════════════════════════════
   YES BUTTON
═══════════════════════════════════════════════════ */
document.getElementById('btnYes').addEventListener('click', () => {
  playYes();
  document.getElementById('celebration').classList.add('show');
  launchCelebration();
});


/* ═══════════════════════════════════════════════════
   NO BUTTON — runs away whenever hovered
═══════════════════════════════════════════════════ */
const btnNo  = document.getElementById('btnNo');
const toast  = document.getElementById('no-toast');
let noCount  = 0;
let noTimer  = null;
let noFixed  = false;

function runAway() {
  noCount++;
  playNo();

  // Make it position:fixed so it can roam the whole screen
  if (!noFixed) {
    const r = btnNo.getBoundingClientRect();
    btnNo.style.position = 'fixed';
    btnNo.style.left     = r.left + 'px';
    btnNo.style.top      = r.top  + 'px';
    btnNo.style.margin   = '0';
    noFixed = true;
  }

  // Jump to a random position on screen
  const bw = btnNo.offsetWidth, bh = btnNo.offsetHeight, pad = 60;
  const px = pad + Math.random() * (window.innerWidth  - bw - pad * 2);
  const py = pad + Math.random() * (window.innerHeight - bh - pad * 2);
  btnNo.style.transition = 'left 0.18s ease, top 0.18s ease';
  btnNo.style.left = px + 'px';
  btnNo.style.top  = py + 'px';

  // Show a cheeky toast message
  toast.textContent = NO_MSGS[noCount % NO_MSGS.length];
  toast.classList.add('show');
  clearTimeout(noTimer);
  noTimer = setTimeout(() => toast.classList.remove('show'), 2200);

  // Small burst at cursor position
  for (let i = 0; i < 8; i++)
    fxParts.push(new BurstPart(mx, my, (i / 8) * TWO_PI));
}

btnNo.addEventListener('mouseenter', runAway);
btnNo.addEventListener('touchstart', e => { e.preventDefault(); runAway(); }, { passive: false });


/* ═══════════════════════════════════════════════════
   SIDE POLAROID FRAMES — built dynamically with hardcoded images
═══════════════════════════════════════════════════ */
POLAROID_DATA.forEach(([zoneId, rot, cap, transDelay, imageURL], idx) => {
  const zone = document.getElementById(zoneId);
  if (!zone) return;

  // Even-indexed zones get 2 polaroids, odd get 1
 const count = 1;


  for (let i = 0; i < count; i++) {
    const uniqueRot = i === 0 ? rot : `${parseInt(rot) * -1 + (i % 2 === 0 ? 2 : -2)}deg`;

    const pol = document.createElement('div');
    pol.className = 'polaroid';
    pol.style.setProperty('--rot', uniqueRot);
    pol.style.transitionDelay = `${transDelay + i * 0.12}s`;

    pol.innerHTML = `
      <img src="${imageURL}" class="polaroid-img" alt="memory">
      <div class="polaroid-caption">${cap}</div>
    `;

    zone.appendChild(pol);
  }
});


/* ═══════════════════════════════════════════════════
   SCROLL REVEAL (adds .vis class when in view)
═══════════════════════════════════════════════════ */
const revEls = ['qe', 'qt', 'qhr', 'btnRow']
  .map(id => document.getElementById(id))
  .filter(Boolean);

const revPols = document.querySelectorAll('.polaroid');

const revObserver = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('vis'); });
}, { threshold: 0.15 });

revEls.forEach(el => revObserver.observe(el));
revPols.forEach(el => revObserver.observe(el));