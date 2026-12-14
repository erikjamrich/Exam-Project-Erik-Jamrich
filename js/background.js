/* ==========================================================================
   BACKGROUND EFFECTS: coffee splashes, floating beans, steam and bubbles.
   This file only BUILDS the shapes. The movement is in css/style.css
   (section "background effects"). The sand waves are separate (css only).
   ========================================================================== */

const effects = document.getElementById("effects");

/* ---------- helper: random numbers that stay the same for the same seed ----------
   (so every splash keeps its own shape instead of changing on each page load) */
function seededRandom(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- one coffee splash, drawn as an SVG picture ----------
   seed  = which shape you get   |   delay = seconds before its first splash */
function makeSplash(seed, delay) {
  const rand = seededRandom(seed);
  const round = n => n.toFixed(1);
  let core = "";    // the puddle + streaks (they pop in together)
  let drops = "";   // the little droplets (they fly outwards)

  // 1. PUDDLE: 14 points in a rough circle around the centre (70,70),
  //    joined with smooth curves so the edge looks wobbly
  const points = [];
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    const radius = 14 + rand() * 8;
    points.push([70 + Math.cos(angle) * radius, 70 + Math.sin(angle) * radius]);
  }
  const middle = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const first = middle(points[13], points[0]);
  let path = `M${round(first[0])} ${round(first[1])}`;
  points.forEach(function (p, i) {
    const m = middle(p, points[(i + 1) % 14]);
    path += ` Q${round(p[0])} ${round(p[1])} ${round(m[0])} ${round(m[1])}`;
  });
  core += `<path d="${path} Z" fill="#6b4226"/>`;

  // 2. STREAKS: 11 pointy spikes shooting out of the puddle,
  //    each one with a droplet that flies off its tip
  for (let i = 0; i < 11; i++) {
    const degrees = (i / 11) * 360 + (rand() - 0.5) * 18;   // direction
    const length = 22 + rand() * 26;
    const width = 3 + rand() * 3.2;
    const top = 62;                                          // where the spike starts
    core += `<path transform="rotate(${round(degrees)} 70 70)" fill="#7a4e2d" d="M${70 - width} ${top} Q${70 - width / 2} ${top - length / 2} 70 ${top - length} Q${70 + width / 2} ${top - length / 2} ${70 + width} ${top} Z"/>`;

    if (rand() < 0.85) {
      const distance = length + 14 + rand() * 16;
      const radians = (degrees * Math.PI) / 180;
      const x = Math.sin(radians) * distance;
      const y = -Math.cos(radians) * distance;
      drops += `<circle class="splash-drop" cx="70" cy="70" r="${round(1.6 + rand() * 2.6)}" fill="#7a4e2d" style="--x:${round(x)}px; --y:${round(y)}px; animation-delay:${delay}s"/>`;
    }
  }

  // 3. EXTRA TINY DROPLETS scattered further out
  for (let i = 0; i < 7; i++) {
    const angle = rand() * Math.PI * 2;
    const distance = 48 + rand() * 20;
    drops += `<circle class="splash-drop" cx="70" cy="70" r="${round(1 + rand() * 1.6)}" fill="#8b5e3c" style="--x:${round(Math.cos(angle) * distance)}px; --y:${round(Math.sin(angle) * distance)}px; animation-delay:${delay}s"/>`;
  }

  // 4. A small light shine on the puddle so it looks wet
  core += `<ellipse cx="65" cy="64" rx="5.5" ry="3" fill="#c49a6c" opacity=".55" transform="rotate(-25 65 64)"/>`;

  return `<svg viewBox="0 0 140 140"><g class="splash-core" style="animation-delay:${delay}s">${core}</g>${drops}</svg>`;
}

/* ---------- place the splashes: [left %, top %, size px, shape seed, delay s] ---------- */
const splashList = [
  [3, 45, 110, 3, 0],
  [84, 12, 120, 11, 2.3],
  [88, 58, 95, 19, 4.6],
  [30, 72, 80, 23, 5.8],
  [58, 8, 70, 31, 1.2]
];
let splashes = "";
splashList.forEach(function (s) {
  splashes += `<div class="splash" style="left:${s[0]}%; top:${s[1]}%; width:${s[2]}px">${makeSplash(s[3], s[4])}</div>`;
});

/* ---------- floating coffee beans (9 of them, each with its own speed) ---------- */
const beanShape = `<svg width="18" height="12" viewBox="0 0 16 11"><ellipse cx="8" cy="5.5" rx="7.5" ry="5" fill="#7a4e2d"/><path d="M2 8 Q8 3 14 3" stroke="#e8dcc0" fill="none" stroke-width="1"/></svg>`;
let beans = "";
for (let i = 0; i < 9; i++) {
  beans += `<div class="bean" style="left:${6 + i * 11}%; animation-duration:${13 + (i % 4) * 3}s; animation-delay:-${i * 2.3}s">${beanShape}</div>`;
}

/* ---------- steam wisps (3) ---------- */
const steamShape = `<svg width="22" height="60" viewBox="0 0 22 60"><path d="M11 58 q-9 -10 0 -20 t0 -20 t0 -16" fill="none" stroke="#b9a37c" stroke-width="3" stroke-linecap="round"/></svg>`;
let steam = "";
for (let i = 0; i < 3; i++) {
  steam += `<div class="steam" style="left:${22 + i * 26}%; animation-delay:-${i * 1.7}s">${steamShape}</div>`;
}

/* ---------- bubbles (8, different sizes) ---------- */
let bubbles = "";
for (let i = 0; i < 8; i++) {
  const size = 7 + (i % 3) * 4;
  bubbles += `<div class="bubble" style="left:${10 + i * 11}%; width:${size}px; height:${size}px; animation-duration:${8 + (i % 3) * 2}s; animation-delay:-${i * 1.4}s"></div>`;
}

/* ---------- put everything on the page (one layer per effect) ---------- */
effects.innerHTML =
  `<div class="fx-layer fx-splashes">${splashes}</div>` +
  `<div class="fx-layer">${beans}</div>` +
  `<div class="fx-layer">${steam}</div>` +
  `<div class="fx-layer">${bubbles}</div>`;
