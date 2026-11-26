// Doodle Crew Footer — Wild Earth Australia Architectural Implementation
// Adapted from components/ui/doodle-crew-footer.tsx with pure client-side ES6 engine

export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

export const layoutWord = (advances, tracking, fontSize) => {
  const x = [];
  const w = [];
  let at = 0;
  const gap = (Number.isFinite(tracking) ? tracking : 0) * fontSize;
  for (let i = 0; i < advances.length; i++) {
    const a = Number.isFinite(advances[i]) && advances[i] > 0 ? advances[i] : 0;
    x.push(at);
    w.push(a);
    at += a + (i < advances.length - 1 ? gap : 0);
  }
  return { x, w, width: Math.max(0, at) };
};

export const seatPoint = (seat, letterX, letterW, cap, offset, scale) => {
  const x = letterX + letterW * (0.5 + (Number.isFinite(offset) ? offset : 0));
  if (seat === "top") return { x, y: -cap };
  if (seat === "behind") return { x, y: -cap + 30 * scale };
  return { x, y: 0 };
};

export const lookAt = (ex, ey, tx, ty, max, reach) => {
  const dx = tx - ex;
  const dy = ty - ey;
  const d = Math.hypot(dx, dy);
  if (!Number.isFinite(d) || d < 1e-6 || max <= 0) return { x: 0, y: 0 };
  const k = (max * Math.min(1, d / Math.max(1e-6, reach))) / d;
  return { x: dx * k, y: dy * k };
};

export const stepFloater = (f, dt, t, w, h, px, py, radius, rand) => {
  const step = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.05);
  const m = 40;
  if (f.pop > 0) {
    f.pop -= step;
    if (f.pop <= 0) {
      f.pop = 0;
      f.x = rand() * w;
      f.y = -m;
      f.vx = 0;
      f.vy = f.fall;
    }
    return f;
  }
  const sway = Math.sin(t * 0.7 + f.phase) * 14;
  if (Number.isFinite(px) && Number.isFinite(py) && radius > 0) {
    const dx = f.x - px;
    const dy = f.y - py;
    const d = Math.hypot(dx, dy);
    if (d < radius && d > 0.01) {
      const k = (1 - d / radius) * (1 - d / radius) * 2400;
      f.vx += (dx / d) * k * step;
      f.vy += (dy / d) * k * step;
      f.vr += (dx > 0 ? 1 : -1) * k * 0.004 * step;
    }
  }
  const ease = Math.min(1, step * 2.4);
  f.vx += (sway - f.vx) * ease;
  f.vy += (f.fall - f.vy) * ease;
  f.vr += (Math.sin(f.phase * 3) * 18 - f.vr) * Math.min(1, step * 0.8);
  f.x += f.vx * step;
  f.y += f.vy * step;
  f.rot = (f.rot + f.vr * step) % 360;
  if (f.y > h + m) {
    f.y = -m;
    f.x = rand() * w;
  } else if (f.y < -m * 3) {
    f.y = h + m;
  }
  if (f.x < -m) f.x = w + m;
  else if (f.x > w + m) f.x = -m;
  return f;
};

export const timeline = (letters, crew, words, actions) => {
  const L = Math.max(0, Math.floor(letters) || 0);
  const C = Math.max(0, Math.floor(crew) || 0);
  const W = Math.max(0, Math.floor(words) || 0);
  const A = Math.max(0, Math.floor(actions) || 0);
  const letter = (i) => 160 + i * 80;
  const crewStart = letter(Math.max(0, L - 1)) + 420;
  const member = (j) => crewStart + j * 130;
  const doodles = crewStart + Math.max(0, C - 1) * 130 * 0.5;
  const copy = crewStart + 260;
  const word = (k) => copy + k * 45;
  const actionsStart = word(W) + 120;
  const action = (k) => actionsStart + k * 110;
  const total = Math.max(
    member(Math.max(0, C - 1)) + 720,
    action(Math.max(0, A - 1)) + 600,
    letter(Math.max(0, L - 1)) + 560
  );
  return { ground: 60, letter, crewStart, member, doodles, word, action, total };
};

const ART = {
  yeti: {
    k: 1,
    box: { l: -72, r: 60, t: -140, b: 6 },
    seat: "front",
    eyes: [
      { x: -15, y: -86, r: 8, pupil: 3.6, max: 3.6 },
      { x: 13, y: -88, r: 8, pupil: 3.6, max: 3.6 },
    ],
    bodySvg: (hatch) => `
      <ellipse class="dcf-shadow" cx="0" cy="2" rx="54" ry="5" />
      <path d="M-40 -92 C-62 -92 -70 -76 -68 -56 L-66 -30 C-64 -18 -54 -16 -44 -20 Z" />
      <path d="M-40 -92 C-62 -92 -70 -76 -68 -56 L-66 -30 C-64 -18 -54 -16 -44 -20 Z" fill="${hatch}" stroke="none" />
      <path class="n" d="M-67 -64 C-58 -59 -50 -59 -43 -64" />
      <path d="M-30 -104 C-40 -112 -44 -124 -40 -138 C-32 -129 -22 -122 -13 -114 Z" />
      <path d="M18 -114 C26 -124 36 -130 47 -133 C45 -120 41 -110 32 -101 Z" />
      <path class="n" d="M-38 -124 L-28 -119 M39 -125 L33 -116" />
      <path d="M-44 -2 C-54 -28 -54 -66 -42 -90 C-32 -110 -14 -118 2 -118 C22 -118 40 -108 48 -88 C58 -64 58 -28 48 -2 C30 4 -26 4 -44 -2 Z" />
      <path d="M40 -96 C54 -66 54 -30 46 -4 C40 -2 34 -1 30 0 C40 -30 42 -64 33 -101 Z" fill="${hatch}" stroke="none" />
      <path class="n" d="M-7 -117 C-5 -126 1 -128 3 -120 C5 -127 11 -126 11 -116" />
      <path class="n thin" d="M-14 -24 l-3 4 M8 -40 l3 4 M14 -46 l3 3 M20 -30 l3 3" />
      <path class="n" d="M-48 -62 C-22 -50 10 -32 49 -26 M-50 -52 C-24 -40 8 -22 49 -16" />
      <rect x="-12" y="-46" width="15" height="13" rx="2.5" transform="rotate(26 -4.5 -39.5)" />
      <path d="M-46 -60 C-62 -50 -63 -29 -51 -19 C-45 -15 -38 -19 -40 -28 C-43 -36 -40 -46 -36 -52" />
      <path d="M46 -58 C61 -46 61 -26 51 -18 C45 -14 38 -18 40 -26 C43 -34 41 -44 37 -50" />
      <path d="M-37 -2 C-41 -14 -23 -19 -16 -7 C-14 0 -26 4 -37 -2 Z" />
      <path d="M37 -2 C41 -14 23 -19 16 -7 C14 0 26 4 37 -2 Z" />
      <path class="n thin" d="M-30 -4 l1 -4 M-24 -3 l1 -4 M30 -4 l-1 -4 M24 -3 l-1 -4" />
      <path class="n" d="M-23 -98 L-9 -96 M6 -98 L20 -100" />
      <path class="n" d="M-12 -70 C-6 -64 6 -64 12 -71" />
      <path d="M3 -66.5 L5.5 -60 L8 -67.5 Z" />
    `
  },
  kid: {
    k: 1.28,
    box: { l: -30, r: 30, t: -88, b: 42 },
    seat: "top",
    eyes: [
      { x: -6, y: -58, r: 0, pupil: 2.5, max: 1.8 },
      { x: 6.5, y: -58, r: 0, pupil: 2.5, max: 1.8 },
    ],
    bodySvg: (hatch) => `
      <path d="M-15 -6 L-3 -6 C-3 8 -5 20 -6 30 L-15 30 C-15 18 -16 6 -15 -6 Z" />
      <path d="M3 -6 L15 -6 C17 6 19 16 22 27 L12 30 C10 18 6 6 3 -6 Z" />
      <path d="M3 -6 L15 -6 C17 6 19 16 22 27 L12 30 C10 18 6 6 3 -6 Z" fill="${hatch}" stroke="none" />
      <path class="k" d="M-17 30 C-20 34 -20 40 -14 41 L-2 41 C2 40 0 34 -5 30 Z" />
      <path class="k" d="M11 29 C8 34 10 40 16 40 L26 38 C29 36 27 30 22 27 Z" />
      <path d="M-20 -4 C-22 -20 -18 -38 -10 -44 L10 -44 C18 -38 22 -20 20 -4 Z" />
      <path class="n thick" d="M-19.5 -14 L19.5 -14 M-18.5 -26 L18.5 -26 M-14 -36 L14 -36" />
      <path class="n" d="M-18 -36 C-28 -28 -30 -14 -26 -5" />
      <circle cx="-26" cy="-3" r="4" />
      <path class="n" d="M18 -36 C27 -30 30 -18 28 -7" />
      <circle cx="28" cy="-4" r="4" />
      <circle cx="-17" cy="-58" r="4" />
      <circle cx="17" cy="-58" r="4" />
      <circle cx="0" cy="-60" r="17" />
      <path class="n thin" d="M-11 -52 l2 -2 M-8 -52 l2 -2 M8 -52 l2 -2 M11 -52 l2 -2" />
      <path class="n" d="M-5 -50 C-2 -47 2 -47 5 -50" />
      <path d="M-15 -70 C-14 -87 14 -87 15 -70 Z" />
      <path d="M-27 -68 C-16 -75 16 -75 27 -68 C18 -63 -18 -63 -27 -68 Z" />
      <path class="n thick" d="M-14.5 -74 C-6 -77 6 -77 14.5 -74" />
    `
  },
  bird: {
    k: 1.22,
    box: { l: -34, r: 30, t: -62, b: 2 },
    seat: "top",
    eyes: [
      { x: 3, y: -30, r: 4.6, pupil: 2.3, max: 2 },
      { x: 12, y: -31, r: 4.6, pupil: 2.3, max: 2 },
    ],
    idle: "dcf-peck",
    bodySvg: (hatch) => `
      <path class="n" d="M-5 0 L-5 -7 M-9 0 L-1 0 M5 0 L5 -7 M1 0 L9 0" />
      <path d="M-17 -16 C-26 -18 -31 -14 -33 -9 C-26 -10 -20 -8 -15 -10 Z" />
      <path d="M-18 -14 C-20 -30 -10 -40 2 -40 C16 -40 22 -28 20 -16 C18 -6 8 -4 0 -4 C-10 -4 -17 -8 -18 -14 Z" />
      <path d="M-11 -25 C-3 -26 1 -18 -3 -13 C-9 -12 -15 -17 -11 -25 Z" fill="${hatch}" />
      <path class="o" d="M19 -30 L29 -27 L19 -23 Z" />
      <path class="a" d="M-3 -38 L4 -59 L12 -37 Z" />
      <path class="n thin" d="M-1 -44 L10 -46 M1 -51 L8 -52" />
      <circle cx="4" cy="-60" r="2.8" />
    `
  },
  cat: {
    k: 1.06,
    box: { l: -30, r: 52, t: -110, b: 4 },
    seat: "front",
    eyes: [{ x: 10, y: -76, r: 6, pupil: 2.8, max: 2.6 }],
    bodySvg: (hatch) => `
      <ellipse class="dcf-shadow" cx="4" cy="2" rx="32" ry="4" />
      <g class="dcf-tail">
        <path d="M18 -4 C42 -4 52 -24 46 -44 C44 -51 36 -53 34 -46 C40 -30 34 -16 16 -14 Z" />
        <path class="n thin" d="M40 -16 l5 4 M45 -30 l6 1 M43 -42 l6 -3" />
      </g>
      <path d="M-22 0 C-28 -18 -24 -42 -14 -52 L14 -52 C24 -42 28 -18 22 0 C10 3 -10 3 -22 0 Z" />
      <path d="M14 -46 C24 -36 26 -16 22 0 C18 1 14 2 12 2 C16 -14 16 -32 10 -46 Z" fill="${hatch}" stroke="none" />
      <path class="n" d="M-8 -30 L-9 -1 M8 -30 L9 -1" />
      <path d="M-16 1 C-16 -5 -3 -5 -3 1 Z M3 1 C3 -5 16 -5 16 1 Z" />
      <path class="a" d="M-18 -55 C-6 -49 6 -49 18 -55 L17 -46 C6 -40 -6 -40 -17 -46 Z" />
      <path class="a" d="M9 -45 L18 -32 L6 -37 Z" />
      <path d="M-22 -86 L-25 -107 L-7 -96 Z" />
      <path d="M8 -96 L23 -108 L22 -86 Z" />
      <path class="n thin" d="M-20 -92 L-21 -101 M18 -101 L18 -92" />
      <path d="M-26 -70 C-28 -88 -16 -98 0 -98 C16 -98 28 -88 26 -70 C24 -56 12 -50 0 -50 C-12 -50 -24 -56 -26 -70 Z" />
      <path class="n thin" d="M-4 -97 L-3 -90 M3 -97 L3 -91" />
      <path class="n" d="M-26 -80 C-14 -83 4 -87 25 -93" />
      <ellipse class="k" cx="-10" cy="-76" rx="7.5" ry="6.5" />
      <path class="k" d="M-2.5 -68 L2.5 -68 L0 -64.5 Z" />
      <path class="n" d="M0 -64.5 C-1 -60.5 -5 -60.5 -6 -62.5 M0 -64.5 C1 -60.5 5 -60.5 6 -62.5" />
      <path class="n thin" d="M-15 -66 L-29 -68 M-15 -63 L-28 -59 M15 -66 L29 -68 M15 -63 L28 -59" />
    `
  },
  ghost: {
    k: 1.3,
    box: { l: -26, r: 26, t: -70, b: 0 },
    seat: "behind",
    eyes: [
      { x: -8, y: -44, r: 6.5, pupil: 3.2, max: 3 },
      { x: 9, y: -44, r: 6.5, pupil: 3.2, max: 3 },
    ],
    idle: "dcf-bob",
    bodySvg: (hatch) => `
      <path d="M-23 -14 L-23 -40 C-23 -59 -12 -67 0 -67 C12 -67 23 -59 23 -40 L23 -14 C12 -10 -12 -10 -23 -14 Z" />
      <path d="M13 -61 C21 -54 23 -46 23 -36 L23 -15 L15 -13 L15 -36 C15 -46 15 -54 13 -61 Z" fill="${hatch}" stroke="none" />
      <path class="n thin" d="M-16 -56 C-12 -61 -6 -63 -2 -63" />
      <path class="k" d="M-5 -33 C-3 -27 4 -27 6 -33 Z" />
      <path class="n thin" d="M-17 -35 l3 -2 M-14 -34 l3 -2 M14 -35 l3 -2 M17 -34 l3 -2" />
    `,
    frontSvg: () => `
      <path d="M-25 -32 C-27 -38 -21 -42 -17 -38 C-15 -42 -10 -41 -10 -36 L-11 -30 C-15 -28 -22 -28 -25 -32 Z" />
      <path d="M25 -32 C27 -38 21 -42 17 -38 C15 -42 10 -41 10 -36 L11 -30 C15 -28 22 -28 25 -32 Z" />
    `
  },
  mushroom: {
    k: 1.12,
    box: { l: -27, r: 27, t: -56, b: 4 },
    seat: "front",
    eyes: [
      { x: -4.5, y: -16, r: 0, pupil: 1.9, max: 1.3 },
      { x: 4.5, y: -16, r: 0, pupil: 1.9, max: 1.3 },
    ],
    idle: "dcf-sway",
    bodySvg: (hatch) => `
      <ellipse class="dcf-shadow" cx="0" cy="2" rx="18" ry="3" />
      <path class="n" d="M-10 -15 L-17 -9 M10 -15 L17 -11" />
      <path d="M-10 0 C-12 -10 -10 -22 -8 -28 L8 -28 C10 -22 12 -10 10 0 C4 2 -4 2 -10 0 Z" />
      <path d="M5 -27 C9 -20 11 -10 10 0 C8 1 6 1.5 4 1.5 C6 -8 6 -18 2 -27 Z" fill="${hatch}" stroke="none" />
      <path class="r" d="M-25 -28 C-27 -45 -12 -55 0 -55 C12 -55 27 -45 25 -28 C14 -23 -14 -23 -25 -28 Z" />
      <circle cx="-12" cy="-40" r="4.2" />
      <circle cx="6" cy="-46" r="3.4" />
      <circle cx="15" cy="-34" r="3" />
      <circle cx="-2" cy="-33" r="2.4" />
      <path class="n" d="M-2 -10 C-1 -8 1 -8 2 -10" />
    `
  }
};

const renderDoodleSvg = (kind) => {
  switch (kind) {
    case "shirt":
    case "sandwich":
      return `
        <g class="dcf-clothes">
          <path fill="#38bdf8" stroke="currentColor" stroke-width="1.8" d="M-5 -11 C-2 -9 2 -9 5 -11 L12 -6 L9 -1 L7 -3 L7 12 L-7 12 L-7 -3 L-9 -1 L-12 -6 Z" />
          <path fill="none" stroke="currentColor" stroke-width="1.2" d="M-5 -11 C-2 -8 2 -8 5 -11" />
          <text x="0" y="5" font-size="13" text-anchor="middle" dominant-baseline="middle" style="user-select:none;">👕</text>
        </g>
      `;
    case "jacket":
      return `
        <g class="dcf-clothes">
          <path fill="#ea580c" stroke="currentColor" stroke-width="1.8" d="M-6 -12 C-2 -10 2 -10 6 -12 L13 -6 L10 0 L8 -2 L8 12 L-8 12 L-8 -2 L-10 0 L-13 -6 Z" />
          <path fill="none" stroke="currentColor" stroke-width="1.2" d="M0 -10 L0 12" />
          <text x="0" y="5" font-size="13" text-anchor="middle" dominant-baseline="middle" style="user-select:none;">🧥</text>
        </g>
      `;
    case "boot":
      return `
        <g class="dcf-clothes">
          <path fill="#78350f" stroke="currentColor" stroke-width="1.6" d="M-8 8 L8 8 L9 13 L-9 13 Z" />
          <text x="0" y="4" font-size="14" text-anchor="middle" dominant-baseline="middle" style="user-select:none;">🥾</text>
        </g>
      `;
    case "backpack":
      return `
        <g class="dcf-clothes">
          <rect x="-8" y="-9" width="16" height="20" rx="4" fill="#0284c7" stroke="currentColor" stroke-width="1.6" />
          <text x="0" y="4" font-size="13" text-anchor="middle" dominant-baseline="middle" style="user-select:none;">🎒</text>
        </g>
      `;
    case "cap":
      return `
        <g class="dcf-clothes">
          <text x="0" y="3" font-size="15" text-anchor="middle" dominant-baseline="middle" style="user-select:none;">🧢</text>
        </g>
      `;
    case "flame":
      return `
        <path fill="#ea580c" d="M0 14 C-9 14 -12 6 -10 0 C-8 -5 -4 -6 -4 -12 C1 -9 3 -5 2 -1 C4 -3 5 -6 5 -8 C10 -3 11 4 8 9 C6 12 3 14 0 14 Z" />
        <path fill="#fbbf24" d="M0 11.5 C-4 11.5 -6 8 -5 5 C-4 2 -1 1 -1 -3 C2 -1 4 3 3 6 C4 5 5 4 5 3 C7 6 5 11.5 0 11.5 Z" />
      `;
    case "star":
      return `<path fill="#f59e0b" d="M0 -13 L3.6 -4.4 L13 -4 L5.8 2.2 L8.2 12 L0 6.6 L-8.2 12 L-5.8 2.2 L-13 -4 L-3.6 -4.4 Z" />`;
    case "heart":
      return `<path fill="#f43f5e" d="M0 11 C-6 6 -13 1 -13 -5 C-13 -10 -8 -13 -4 -11 C-2 -10 -1 -8 0 -6 C1 -8 2 -10 4 -11 C8 -13 13 -10 13 -5 C13 1 6 6 0 11 Z" />`;
    case "bolt":
      return `<path fill="#f59e0b" d="M3 -14 L-8 2 L-1 2 L-4 14 L8 -3 L1 -3 Z" />`;
    case "sparkle":
      return `<path fill="#8fdcff" d="M0 -13 C1 -4 4 -1 13 0 C4 1 1 4 0 13 C-1 4 -4 1 -13 0 C-4 -1 -1 -4 0 -13 Z" />`;
    default:
      return `<circle cx="0" cy="0" r="6" fill="#ea580c" />`;
  }
};

export function initDoodleCrewFooter(containerId = "footer") {
  const mount = document.getElementById(containerId);
  if (!mount) return;

  const wordmark = "WILDEARTH";
  const brand = "Wild Earth Australia";
  const blurb = "Australia's premier specialist outdoor store since 2004. Flagship superstores in Burleigh Heads & Brisbane Skygate.";
  const tagline = "Engineered for Extreme Australian Wilderness & Everyday Adventure.";
  const copyright = "© 2026 Wild Earth Australia Pty Ltd. All Rights Reserved. ABN 77 124 163 214.";

  const columns = [
    {
      title: "Wild Earth",
      links: [
        { label: "About Us", href: "#" },
        { label: "Trail Blog & Guides", href: "#articles-section" },
        { label: "Events & Workshops", href: "#" },
        { label: "Sustainability & B-Corp", href: "#" },
        { label: "Wild Chats Podcast", href: "#" },
        { label: "Careers at Wild Earth", href: "#" }
      ]
    },
    {
      title: "Customer Service",
      links: [
        { label: "Contact Support", href: "#stores-section" },
        { label: "Shipping & Delivery", href: "#" },
        { label: "80-Day Returns Policy", href: "#" },
        { label: "Warranty Claims", href: "#" },
        { label: "Price Match Promise", href: "#" },
        { label: "Size Guides & Chart", href: "#" }
      ]
    },
    {
      title: "Popular Departments",
      links: [
        { label: "Hiking Tents", href: "#products-section" },
        { label: "Expedition Backpacks", href: "#products-section" },
        { label: "Rain Jackets", href: "#products-section" },
        { label: "Trail Footwear", href: "#products-section" },
        { label: "Down Sleeping Bags", href: "#products-section" },
        { label: "LED Headlamps", href: "#products-section" }
      ]
    },
    {
      title: "Top Brands",
      links: [
        { label: "Patagonia", href: "#products-section" },
        { label: "Sea to Summit", href: "#products-section" },
        { label: "Arc'teryx", href: "#products-section" },
        { label: "Mont Adventure Equipment", href: "#products-section" },
        { label: "Osprey", href: "#products-section" },
        { label: "Salomon", href: "#products-section" }
      ]
    }
  ];

  const actions = [
    { label: "Shop Outerwear & Gear 👕", href: "#products-section", icon: "shirt", variant: "solid" },
    { label: "Visit QLD Flagship Stores 🥾", href: "#stores-section", icon: "boot", variant: "outline" }
  ];

  const legal = [
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Service", href: "#" },
    { label: "Returns Policy", href: "#" },
    { label: "Click & Collect Terms", href: "#" }
  ];

  const socials = [
    { label: "Facebook", href: "https://www.facebook.com/WildEarthAustralia" },
    { label: "Instagram", href: "https://www.instagram.com/wildearthaustralia" },
    { label: "YouTube", href: "https://www.youtube.com/wildearthaustralia" }
  ];

  const crew = [
    { kind: "yeti", letter: 0, seat: "front", offset: -0.32, name: "Bruno", says: "Packed your waterproofs & thermals?" },
    { kind: "bird", letter: 1, seat: "top", offset: 0.02, name: "Pip", says: "Toll free expert advice: 1800 841 847!" },
    { kind: "mushroom", letter: 3, seat: "front", offset: 0.12, scale: 0.95, name: "Morel", says: "Good boots take you to great places." },
    { kind: "kid", letter: 5, seat: "top", offset: -0.05, name: "Juno", says: "Best view of the Australian trail from up here!" },
    { kind: "ghost", letter: 7, seat: "behind", offset: 0, name: "Boo", says: "Leave no trace on the trails!" },
    { kind: "cat", letter: 8, seat: "front", offset: 0.42, flip: true, name: "Patch", says: "GORE-TEX shell tested and approved." }
  ];

  const doodles = [
    "shirt", "jacket", "boot", "backpack", "cap", "flame", "star", "heart", "bolt", "sparkle", "shirt", "boot", "backpack", "jacket"
  ];

  const uid = "we-dcf";
  const FONT_SIZE = 200;
  const chars = Array.from(wordmark);
  const advances = chars.map((c) => (c === " " ? 0.3 : /[IJ1]/.test(c) ? 0.42 : /[MW]/.test(c) ? 0.98 : 0.76) * FONT_SIZE);
  const cap = 0.73 * FONT_SIZE;
  const layout = layoutWord(advances, -0.02, FONT_SIZE);

  const placed = crew.map((m, i) => {
    const art = ART[m.kind];
    const li = clamp(Math.floor(m.letter) || 0, 0, chars.length - 1);
    const scale = (cap / 144) * art.k * (m.scale || 1);
    const seat = m.seat || art.seat;
    const p = seatPoint(seat, layout.x[li], layout.w[li], cap, m.offset || 0, scale);
    return { i, m, art, seat, scale, ...p, flip: m.flip ? -1 : 1 };
  });

  let l = 0, r = layout.width, t = -cap, b = 30;
  for (const p of placed) {
    const bx = p.flip > 0 ? [p.art.box.l, p.art.box.r] : [-p.art.box.r, -p.art.box.l];
    l = Math.min(l, p.x + bx[0] * p.scale);
    r = Math.max(r, p.x + bx[1] * p.scale);
    t = Math.min(t, p.y + p.art.box.t * p.scale);
    b = Math.max(b, p.y + p.art.box.b * p.scale);
  }
  const pad = 24;
  const view = { x: l - pad, y: t - pad, w: r - l + pad * 2, h: b - t + pad * 2 };

  const words = tagline.split(/\s+/).filter(Boolean);
  const tl = timeline(chars.length, placed.length, words.length, actions.length);

  // Ground line
  const x0 = view.x + 6;
  const x1 = view.x + view.w - 6;
  let groundD = "M" + x0.toFixed(1) + " 6";
  const nSeg = 14;
  for (let k = 1; k <= nSeg; k++) {
    const x = x0 + ((x1 - x0) * k) / nSeg;
    groundD += " Q" + (x - (x1 - x0) / nSeg / 2).toFixed(1) + " " + (6 + (hash(k * 3.1) - 0.5) * 5).toFixed(1) + " " + x.toFixed(1) + " " + (6 + (hash(k * 7.7) - 0.5) * 2).toFixed(1);
  }
  let tuftsD = "";
  for (let k = 0; k < 22; k++) {
    const x = x0 + 20 + hash(k * 11.3) * (x1 - x0 - 40);
    const s = 0.7 + hash(k * 5.9) * 0.6;
    tuftsD += "M" + x.toFixed(1) + " 6 l" + (2 * s).toFixed(1) + " " + (-9 * s).toFixed(1) + " M" + (x + 3 * s).toFixed(1) + " 6 l" + (1 * s).toFixed(1) + " " + (-12 * s).toFixed(1) + " M" + (x + 6 * s).toFixed(1) + " 6 l" + (-1 * s).toFixed(1) + " " + (-7 * s).toFixed(1) + " ";
  }
  const pebbles = Array.from({ length: 9 }, (_, k) => ({
    x: x0 + 40 + hash(k * 17.1) * (x1 - x0 - 80),
    y: 14 + hash(k * 2.3) * 8,
    r: 2 + hash(k * 9.4) * 2.6
  }));

  const hatchId = uid + "-hatch";

  // Build the complete markup
  mount.innerHTML = `
    <footer class="dcf" id="dcf-root" data-play="0" data-interactive="1" style="--dcf-bg:#020617;--dcf-ink:#f8fafc;--dcf-accent:#ea580c;--dcf-serif:'Plus Jakarta Sans',sans-serif;--dcf-display:'Plus Jakarta Sans',sans-serif;">
      <!-- TOP NAVIGATION & BRAND INFO -->
      <div class="dcf-top dcf-rise" style="--d:0ms;">
        <div class="dcf-brand">
          <span class="dcf-logo" aria-hidden="true">
            <svg viewBox="-60 -150 120 120" width="32" height="32">
              <g class="dcf-art">
                <path d="M-30 -104 C-40 -112 -44 -124 -40 -138 C-32 -129 -22 -122 -13 -114 Z" />
                <path d="M18 -114 C26 -124 36 -130 47 -133 C45 -120 41 -110 32 -101 Z" />
                <path d="M-44 -30 C-54 -56 -54 -70 -42 -90 C-32 -110 -14 -118 2 -118 C22 -118 40 -108 48 -88 C58 -68 56 -54 48 -30 Z" />
                <circle class="k" cx="-15" cy="-84" r="5.5" />
                <circle class="k" cx="13" cy="-86" r="5.5" />
                <path class="n" d="M-12 -66 C-6 -60 6 -60 12 -67" />
              </g>
            </svg>
          </span>
          <span class="dcf-brandname">${brand}</span>
        </div>
        <p class="dcf-blurb">${blurb}</p>
        <nav class="dcf-cols" aria-label="Footer Navigation">
          ${columns.map(col => `
            <div class="dcf-col">
              <h3 class="dcf-coltitle">${col.title}</h3>
              <ul>
                ${col.links.map(l => `
                  <li>
                    <a class="dcf-link" href="${l.href || '#'}">
                      <span>${l.label}</span>
                      <svg class="dcf-squiggle" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
                        <path pathLength="1" d="M1 5 C10 1 16 7 25 4 S40 1 50 4 S66 7 75 4 S90 1 99 4" />
                      </svg>
                    </a>
                  </li>
                `).join('')}
              </ul>
            </div>
          `).join('')}
        </nav>
      </div>

      <!-- DOODLE CREW WORLD & WORDMARK CANVAS -->
      <div class="dcf-world" id="dcf-world">
        <div class="dcf-stage">
          <h2 class="dcf-sr">${wordmark} — Wild Earth Doodle Crew</h2>
          <svg class="dcf-svg" id="dcf-svg" viewBox="${view.x.toFixed(1)} ${view.y.toFixed(1)} ${view.w.toFixed(1)} ${view.h.toFixed(1)}" role="group" aria-label="${wordmark} — meet the crew">
            <defs>
              <pattern id="${hatchId}" width="4.6" height="4.6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
                <line x1="0" y1="0" x2="0" y2="4.6" style="stroke:var(--dcf-ink);" stroke-width="1.25" />
              </pattern>
              ${[0, 1, 2].map(k => `
                <filter id="${uid}-boil${k}" x="-10%" y="-10%" width="120%" height="120%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="${k * 7 + 3}" result="n" />
                  <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
                </filter>
              `).join('')}
              <filter id="${uid}-ink" x="-4%" y="-6%" width="108%" height="112%">
                <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="11" result="edge" />
                <feDisplacementMap in="SourceGraphic" in2="edge" scale="5" xChannelSelector="R" yChannelSelector="G" result="rough" />
                <feTurbulence type="fractalNoise" baseFrequency="0.018 0.32" numOctaves="2" seed="4" result="streak" />
                <feColorMatrix in="streak" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -16 5.6" result="streakA" />
                <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="1" seed="9" result="speck" />
                <feColorMatrix in="speck" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -24 7.0" result="speckA" />
                <feComposite in="streakA" in2="speckA" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="holes" />
                <feComposite in="rough" in2="holes" operator="out" />
              </filter>
            </defs>

            <!-- Ground line & behind characters -->
            <g class="dcf-layer-behind">
              <g class="dcf-ground">
                <path class="dcf-draw" pathLength="1" d="${groundD}" style="--d:${tl.ground}ms;" />
                <path class="dcf-tufts dcf-fade" d="${tuftsD}" style="--d:${tl.ground + 500}ms;" />
                ${pebbles.map(pb => `
                  <ellipse class="dcf-pebble dcf-fade" cx="${pb.x}" cy="${pb.y}" rx="${pb.r * 1.5}" ry="${pb.r}" style="--d:${tl.ground + 600}ms;" />
                `).join('')}
              </g>
              ${placed.filter(p => p.seat === "behind").map(p => `
                <g class="dcf-crew-member" data-crew-idx="${p.i}" transform="translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${(p.scale * p.flip).toFixed(4)} ${p.scale.toFixed(4)})">
                  <g class="dcf-arrive dcf-arrive-${p.seat}" style="--d:${tl.member(p.i)}ms;">
                    <g class="dcf-hopper" id="dcf-hopper-${p.i}">
                      <g class="dcf-art ${p.art.idle || ''}">
                        ${p.art.bodySvg(`url(#${hatchId})`)}
                        ${p.art.eyes.map((eye, e) => `
                          <g class="dcf-eye-blink" data-eye-b="${p.i}-${e}">
                            ${eye.r > 0 ? `<circle cx="${eye.x}" cy="${eye.y}" r="${eye.r}" />` : ''}
                            <g class="dcf-eye-pupil" data-eye-p="${p.i}-${e}">
                              <circle class="k" cx="${eye.x}" cy="${eye.y}" r="${eye.pupil}" />
                              <circle class="dcf-glint" cx="${eye.x + eye.pupil * 0.35}" cy="${eye.y - eye.pupil * 0.4}" r="${eye.pupil * 0.32}" />
                            </g>
                          </g>
                        `).join('')}
                      </g>
                    </g>
                  </g>
                </g>
              `).join('')}
            </g>

            <!-- Wordmark Letters Stamped with Dry-Brush Ink -->
            ${chars.map((c, i) => `
              <g class="dcf-letter" style="--d:${tl.letter(i)}ms; --r:${((hash(i * 2.3) - 0.5) * 9).toFixed(2)}deg;">
                <g class="dcf-glyph">
                  <text x="${layout.x[i]}" y="0" font-size="${FONT_SIZE}" font-weight="900" filter="url(#${uid}-ink)">
                    ${c}
                  </text>
                </g>
                <path class="dcf-dust" d="M${layout.x[i] - 6} -6 l-16 -6 M${layout.x[i] - 4} -16 l-12 -12 M${layout.x[i] + layout.w[i] + 6} -6 l16 -6 M${layout.x[i] + layout.w[i] + 4} -16 l12 -12" />
              </g>
            `).join('')}

            <!-- Front characters & top sitters -->
            <g class="dcf-layer-front">
              ${placed.filter(p => p.seat === "behind" && p.art.frontSvg).map(p => `
                <g transform="translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${(p.scale * p.flip).toFixed(4)} ${p.scale.toFixed(4)})">
                  <g class="dcf-arrive dcf-arrive-${p.seat}" style="--d:${tl.member(p.i)}ms;">
                    <g class="dcf-hopper" id="dcf-hopper-front-${p.i}">
                      <g class="dcf-art ${p.art.idle || ''}">
                        ${p.art.frontSvg()}
                      </g>
                    </g>
                  </g>
                </g>
              `).join('')}
              ${placed.filter(p => p.seat !== "behind").map(p => `
                <g class="dcf-crew-member" data-crew-idx="${p.i}" transform="translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${(p.scale * p.flip).toFixed(4)} ${p.scale.toFixed(4)})">
                  <g class="dcf-arrive dcf-arrive-${p.seat}" style="--d:${tl.member(p.i)}ms;">
                    <g class="dcf-hopper" id="dcf-hopper-${p.i}">
                      <g class="dcf-art ${p.art.idle || ''}">
                        ${p.art.bodySvg(`url(#${hatchId})`)}
                        ${p.art.eyes.map((eye, e) => `
                          <g class="dcf-eye-blink" data-eye-b="${p.i}-${e}">
                            ${eye.r > 0 ? `<circle cx="${eye.x}" cy="${eye.y}" r="${eye.r}" />` : ''}
                            <g class="dcf-eye-pupil" data-eye-p="${p.i}-${e}">
                              <circle class="k" cx="${eye.x}" cy="${eye.y}" r="${eye.pupil}" />
                              <circle class="dcf-glint" cx="${eye.x + eye.pupil * 0.35}" cy="${eye.y - eye.pupil * 0.4}" r="${eye.pupil * 0.32}" />
                            </g>
                          </g>
                        `).join('')}
                      </g>
                    </g>
                  </g>
                </g>
              `).join('')}
            </g>

            <!-- Clickable Interactive Hit Targets -->
            ${placed.map(p => {
              const bx = p.flip > 0 ? [p.art.box.l, p.art.box.r] : [-p.art.box.r, -p.art.box.l];
              const top = p.art.box.t;
              const bottom = p.seat === "behind" ? -30 : p.art.box.b;
              return `
                <rect class="dcf-hit" data-poke="${p.i}"
                  x="${p.x + bx[0] * p.scale}"
                  y="${p.y + top * p.scale}"
                  width="${(bx[1] - bx[0]) * p.scale}"
                  height="${(bottom - top) * p.scale}"
                  rx="12" role="button" tabindex="0"
                  aria-label="${p.m.name || p.m.kind}: ${p.m.says || ''}" />
              `;
            }).join('')}
          </svg>

          <!-- Speech Talk Bubbles -->
          <div class="dcf-bubbles" id="dcf-bubbles" aria-live="polite"></div>
        </div>

        <!-- Floating Doodles with Clothes Emojis 👕, 🧥, 🥾, 🎒, 🧢 in place of burgers -->
        <div class="dcf-doodles" id="dcf-doodles-wrap"></div>
      </div>

      <!-- TRUST & AWARDS + PAYMENT METHODS (Exact from Wild Earth Australia) -->
      <div class="dcf-trust-section dcf-rise" style="--d:100ms;">
        <div class="dcf-trust-container">
          <!-- Awards & Certifications Block -->
          <div class="dcf-awards-group" aria-label="Awards and Certifications">
            <span class="dcf-trust-label">Industry Awards & Recognition</span>
            <div class="dcf-awards-list">
              <div class="dcf-award-badge" title="Gold Coast Business Excellence Awards 2023 Supreme Winner Business of the Year">
                <img src="assets/images/footer/gcb-award.webp" alt="Gold Coast Business Excellence Awards 2023 Supreme Winner" class="dcf-award-img" loading="lazy" />
              </div>
              <div class="dcf-award-badge" title="Top 100 Retailer Power Retail">
                <img src="assets/images/footer/top-100-retailer.webp" alt="Power Retail Top 100 Retailer" class="dcf-award-img" loading="lazy" />
              </div>
              <div class="dcf-award-badge" title="Rainforest Rescue — Protect Rainforests Forever">
                <img src="assets/images/footer/rainforest-rescue.webp" alt="Rainforest Rescue — Protect Rainforests Forever" class="dcf-award-img" loading="lazy" />
              </div>
              <div class="dcf-award-badge" title="Certified B Corporation">
                <img src="assets/images/footer/b-corp.webp" alt="Certified B Corporation" class="dcf-award-img dcf-bcorp" loading="lazy" />
              </div>
            </div>
          </div>

          <!-- Accepted Payment Methods Block -->
          <div class="dcf-payments-group" aria-label="Accepted Payment Methods">
            <span class="dcf-trust-label">Accepted Payment Methods</span>
            <div class="dcf-payments-list">
              <span class="dcf-payment-pill" title="Stripe">
                <img src="assets/images/footer/stripe.png" alt="Stripe" class="dcf-pay-img" loading="lazy" />
              </span>
              <span class="dcf-payment-pill" title="Apple Pay">
                <img src="assets/images/footer/applepay.svg" alt="Apple Pay" class="dcf-pay-img" loading="lazy" />
              </span>
              <span class="dcf-payment-pill" title="Google Pay">
                <img src="assets/images/footer/googlepay.svg" alt="Google Pay" class="dcf-pay-img" loading="lazy" />
              </span>
              <span class="dcf-payment-pill" title="American Express">
                <img src="assets/images/footer/americanexpress.svg" alt="American Express" class="dcf-pay-img" loading="lazy" />
              </span>
              <span class="dcf-payment-pill" title="Mastercard">
                <img src="assets/images/footer/mastercard.svg" alt="Mastercard" class="dcf-pay-img" loading="lazy" />
              </span>
              <span class="dcf-payment-pill" title="Visa">
                <img src="assets/images/footer/visa.svg" alt="Visa" class="dcf-pay-img" loading="lazy" />
              </span>
              <span class="dcf-payment-pill" title="Afterpay">
                <img src="assets/images/footer/afterpay.svg" alt="Afterpay" class="dcf-pay-img" loading="lazy" />
              </span>
              <span class="dcf-payment-pill" title="Zip Pay">
                <img src="assets/images/footer/zip.svg" alt="Zip Pay" class="dcf-pay-img" loading="lazy" />
              </span>
              <span class="dcf-payment-pill" title="PayPal">
                <img src="assets/images/footer/paypal.svg" alt="PayPal" class="dcf-pay-img" loading="lazy" />
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- BOTTOM BAR: COPYRIGHT, SOCIALS & BACK TO TOP -->
      <div class="dcf-bar dcf-rise" style="--d:120ms;">
        <p class="dcf-copy">${copyright}</p>
        <ul class="dcf-inline">
          ${legal.map(l => `
            <li><a class="dcf-link" href="${l.href || '#'}"><span>${l.label}</span></a></li>
          `).join('')}
        </ul>
        <ul class="dcf-inline dcf-socials">
          ${socials.map(s => `
            <li><a class="dcf-link" href="${s.href || '#'}" target="_blank" rel="noopener"><span>${s.label}</span></a></li>
          `).join('')}
        </ul>
        <button type="button" class="dcf-totop" id="dcf-totop-btn">
          <span>Back to top</span>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M12 20 C11 14 12.5 9 12 4 M6 10 C8 8 10 6 12 4 C14 6 16 8 18.5 9.5" />
          </svg>
        </button>
      </footer>
  `;

  // Initialize interactive features
  const root = document.getElementById("dcf-root");
  const svg = document.getElementById("dcf-svg");
  const world = document.getElementById("dcf-world");
  const bubblesWrap = document.getElementById("dcf-bubbles");
  const doodlesWrap = document.getElementById("dcf-doodles-wrap");
  const toTopBtn = document.getElementById("dcf-totop-btn");

  if (toTopBtn) {
    toTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Floating Doodles setup with Clothes Emojis
  const doodleItems = doodles.map((kind, k) => ({
    kind,
    size: 26 + hash(k * 4.7) * 14,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    rot: (hash(k * 1.7) - 0.5) * 50,
    vr: (hash(k * 6.1) - 0.5) * 30,
    fall: 9 + hash(k * 2.9) * 16,
    phase: hash(k * 8.3) * Math.PI * 2,
    pop: 0
  }));

  doodlesWrap.innerHTML = doodleItems.map((d, k) => `
    <div class="dcf-doodle" id="dcf-doodle-${k}" style="width:${d.size}px; height:${d.size}px; margin-left:-${d.size/2}px; margin-top:-${d.size/2}px;">
      <span class="dcf-doodle-in" style="--d:${tl.doodles + k * 70}ms;">
        <svg viewBox="-16 -16 32 32" width="${d.size}" height="${d.size}">
          ${renderDoodleSvg(d.kind)}
        </svg>
      </span>
    </div>
  `).join('');

  const doodleEls = doodleItems.map((_, k) => document.getElementById(`dcf-doodle-${k}`));

  doodleEls.forEach((el, k) => {
    if (el) {
      el.addEventListener("pointerdown", () => {
        if (doodleItems[k].pop <= 0) {
          doodleItems[k].pop = 1.4;
        }
      });
    }
  });

  const sim = {
    w: 0,
    h: 0,
    px: NaN,
    py: NaN,
    inside: false,
    visible: false,
    gaze: [],
    seed: 1,
    start: 0,
    play: false
  };

  const resizeDoodles = () => {
    if (!world) return;
    const rect = world.getBoundingClientRect();
    const ow = sim.w, oh = sim.h;
    sim.w = rect.width;
    sim.h = rect.height;

    if (!ow) {
      doodleItems.forEach((f, k) => {
        f.x = (0.04 + 0.92 * ((k + hash(k * 9.1) * 0.8) / Math.max(1, doodleItems.length))) * sim.w;
        f.y = (0.02 + hash(k * 3.3) * 0.56) * sim.h;
      });
    } else if (ow && oh) {
      doodleItems.forEach((f) => {
        f.x *= sim.w / ow;
        f.y *= sim.h / oh;
      });
    }
  };
  resizeDoodles();
  window.addEventListener("resize", resizeDoodles);

  // Storyboard trigger via IntersectionObserver
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        sim.visible = e.isIntersecting;
        if (e.isIntersecting && !sim.play) {
          sim.play = true;
          sim.start = performance.now();
          root.setAttribute("data-play", "1");
        }
      }
    }, { threshold: [0, 0.05], rootMargin: "60px 0px" });
    io.observe(root);
  } else {
    sim.visible = true;
    sim.play = true;
    sim.start = performance.now();
    root.setAttribute("data-play", "1");
  }

  // Fallback safety timeout if observer didn't trigger in headless or fast navigation
  setTimeout(() => {
    if (!sim.play && root) {
      sim.visible = true;
      sim.play = true;
      sim.start = performance.now();
      root.setAttribute("data-play", "1");
    }
  }, 1800);

  // Pointer interactions
  root.addEventListener("pointermove", (e) => {
    sim.px = e.clientX;
    sim.py = e.clientY;
    sim.inside = true;
  });
  root.addEventListener("pointerleave", () => {
    sim.inside = false;
  });

  // Talking bubbles & hopping
  let talkTimer = null;
  const poke = (c) => {
    const member = placed[c];
    if (!member) return;

    // Hop animation
    const hopper = document.getElementById(`dcf-hopper-${c}`);
    const hopperFront = document.getElementById(`dcf-hopper-front-${c}`);
    if (hopper) {
      hopper.classList.remove("is-hop");
      void hopper.offsetWidth;
      hopper.classList.add("is-hop");
    }
    if (hopperFront) {
      hopperFront.classList.remove("is-hop");
      void hopperFront.offsetWidth;
      hopperFront.classList.add("is-hop");
    }

    // Speech bubble
    const pct = (v, base, span) => (((v - base) / span) * 100).toFixed(3) + "%";
    const isLeft = member.x > view.x + view.w * 0.72;
    bubblesWrap.innerHTML = `
      <div class="dcf-bubble ${isLeft ? 'is-left' : ''}" style="left:${pct(member.x, view.x, view.w)}; top:${pct(member.y + member.art.box.t * member.scale - 6, view.y, view.h)};">
        ${member.m.says || "G'day from Wild Earth!"}
      </div>
    `;

    clearTimeout(talkTimer);
    talkTimer = setTimeout(() => {
      bubblesWrap.innerHTML = "";
    }, 2600);
  };

  root.querySelectorAll("[data-poke]").forEach(el => {
    el.addEventListener("click", () => {
      poke(parseInt(el.getAttribute("data-poke"), 10));
    });
  });

  // Animation Loop (Eyes, Gaze, Boil, Doodles)
  let lastTime = performance.now();
  let boilAt = 0;
  let boil = 0;
  const behindLayer = mount.querySelector(".dcf-layer-behind");
  const frontLayer = mount.querySelector(".dcf-layer-front");

  const rand = () => {
    sim.seed = (sim.seed * 16807) % 2147483647;
    return sim.seed / 2147483647;
  };

  const svgPoint = (svgEl, cx, cy) => {
    const m = svgEl.getScreenCTM();
    if (!m) return null;
    const inv = m.inverse();
    return { x: inv.a * cx + inv.c * cy + inv.e, y: inv.b * cx + inv.d * cy + inv.f };
  };

  function tick(now) {
    requestAnimationFrame(tick);
    if (!sim.visible || document.hidden) {
      lastTime = now;
      return;
    }
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const t = now / 1000;

    // 1. Eyes tracking pointer
    let target = null;
    if (svg && sim.inside) {
      target = svgPoint(svg, sim.px, sim.py);
    }

    for (let c = 0; c < placed.length; c++) {
      const p = placed[c];
      const g = (sim.gaze[c] ||= { x: 0, y: 0, tx: 0, ty: 0, next: 0, blinkAt: t + 1 + hash(c * 3.7) * 3, blink: 0 });

      if (!target && t > g.next) {
        const other = placed[(c + 1 + Math.floor(rand() * Math.max(1, placed.length - 1))) % placed.length];
        if (other && rand() < 0.45) {
          g.tx = other.x;
          g.ty = other.y - 60 * other.scale;
        } else {
          g.tx = p.x + (rand() - 0.5) * 900;
          g.ty = p.y - 80 * p.scale + (rand() - 0.5) * 500;
        }
        g.next = t + 1.4 + rand() * 2.6;
      }

      if (t > g.blinkAt) {
        g.blink = 0.16;
        g.blinkAt = t + 2.2 + rand() * 4;
      }
      g.blink = Math.max(0, g.blink - dt);
      const lid = g.blink > 0 ? 0.12 + (Math.abs(g.blink - 0.08) / 0.08) * 0.88 : 1;

      for (let e = 0; e < p.art.eyes.length; e++) {
        const eye = p.art.eyes[e];
        const ex = p.x + eye.x * p.scale * p.flip;
        const ey = p.y + eye.y * p.scale;
        const tx = target ? target.x : g.tx;
        const ty = target ? target.y : g.ty;
        const o = lookAt(ex, ey, tx, ty, eye.max, 220);

        const key = "_o" + e;
        const prev = g[key] || { x: 0, y: 0 };
        const ease = Math.min(1, dt * (target ? 14 : 6));
        const nx = prev.x + (o.x * p.flip - prev.x) * ease;
        const ny = prev.y + (o.y - prev.y) * ease;
        g[key] = { x: nx, y: ny };

        const pupilEl = mount.querySelector(`[data-eye-p="${p.i}-${e}"]`);
        const blinkEl = mount.querySelector(`[data-eye-b="${p.i}-${e}"]`);
        if (pupilEl) pupilEl.setAttribute("transform", `translate(${nx.toFixed(2)} ${ny.toFixed(2)})`);
        if (blinkEl) blinkEl.setAttribute("transform", `translate(0 ${(eye.y * (1 - lid)).toFixed(2)}) scale(1 ${lid.toFixed(3)})`);
      }
    }

    // 2. Doodles drift and physics
    if (world && doodleItems.length && sim.play) {
      const rect = world.getBoundingClientRect();
      const px = sim.inside ? sim.px - rect.left : NaN;
      const py = sim.inside ? sim.py - rect.top : NaN;
      const k = clamp(sim.w / 1100, 0.5, 1);

      for (let i = 0; i < doodleItems.length; i++) {
        const f = stepFloater(doodleItems[i], dt, t, sim.w, sim.h, px, py, 110, rand);
        const el = doodleEls[i];
        if (!el) continue;

        let sc = k;
        let op = 1;
        if (f.pop > 0) {
          const age = 1.4 - f.pop;
          sc = k * (1 + Math.min(1, age / 0.3) * 0.7);
          op = Math.max(0, 1 - age / 0.3);
        }
        el.style.transform = `translate3d(${f.x.toFixed(1)}px,${f.y.toFixed(1)}px,0) rotate(${f.rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        el.style.opacity = String(op);
      }
    }

    // 3. Line boil at 8fps
    if (now - boilAt > 125) {
      boilAt = now;
      boil = (boil + 1) % 3;
      const f = `url(#${uid}-boil${boil})`;
      if (behindLayer) behindLayer.setAttribute("filter", f);
      if (frontLayer) frontLayer.setAttribute("filter", f);
    }
  }

  requestAnimationFrame(tick);
}
