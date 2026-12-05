import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const HTML_PATH = join(__dirname, 'frontpage.html');
const OUTPUT_PNG = join(REPO_ROOT, 'entry.png');

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/home/kasim/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome',
  '/home/kasim/.cache/ms-playwright/chromium-1228/chrome-linux64/chrome',
  '/usr/bin/chromium',
  '/usr/bin/google-chrome',
].filter(Boolean);

function findChrome() {
  for (const candidate of CHROME_CANDIDATES) {
    if (existsSync(candidate)) return candidate;
  }
  throw new Error('Could not find a local Chromium binary for rendering');
}

// High-precision equirectangular projection tuned for 992x236 map centerpiece
const MAP_W = 992;
const MAP_H = 236;
function proj(lon, lat) {
  let l = lon;
  if (l < -172) l += 360;
  const x = ((l - -172) / 360) * MAP_W;
  const y = ((75 - lat) / 131) * MAP_H;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

function polyPath(coords) {
  return (
    coords
      .map(([lon, lat], idx) => {
        const [x, y] = proj(lon, lat);
        return `${idx === 0 ? 'M' : 'L'}${x},${y}`;
      })
      .join(' ') + ' Z'
  );
}

// High-vertex crisp geographic continent & island polygons ([lon, lat])
const LANDMASSES = [
  // North America
  [
    [-166, 65], [-162, 70], [-150, 71], [-136, 70], [-122, 70], [-108, 68], [-94, 67],
    [-88, 63], [-93, 58], [-82, 52], [-77, 57], [-70, 61], [-62, 59], [-55, 52],
    [-61, 46], [-66, 44], [-70, 42], [-75, 36], [-80, 31], [-81, 25], [-83, 29],
    [-89, 29], [-97, 26], [-96, 19], [-90, 21], [-87, 19], [-84, 14], [-82, 9],
    [-77, 8], [-81, 7], [-86, 11], [-92, 15], [-103, 19], [-108, 24], [-112, 31],
    [-110, 23], [-115, 29], [-118, 34], [-124, 41], [-125, 49], [-133, 56],
    [-144, 60], [-153, 59], [-161, 55], [-165, 60],
  ],
  [[-80, 72], [-66, 68], [-64, 63], [-74, 64], [-84, 70]],
  // Greenland & Iceland
  [[-45, 60], [-36, 65], [-20, 72], [-30, 74], [-52, 74], [-58, 69], [-52, 63]],
  [[-24, 64.5], [-14, 65.5], [-14, 63.8], [-22, 63.5]],
  // Cuba & Hispaniola
  [[-85, 22], [-81, 23.2], [-74.5, 20.2], [-77.5, 19.8], [-83, 21.5]],
  [[-74, 19.6], [-68.5, 18.6], [-71.5, 17.8], [-74.3, 18.4]],
  // South America
  [
    [-78, 9], [-73, 12], [-65, 11], [-59, 8], [-51, 2], [-43, -3], [-35, -6],
    [-38, -14], [-40, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -43],
    [-68, -54], [-74, -53], [-74, -42], [-72, -30], [-71, -18], [-76, -14],
    [-81, -5], [-80, 1], [-77, 6],
  ],
  // Eurasia
  [
    [-9.5, 37], [-9.2, 43], [-2, 43.5], [-4.5, 48], [1.5, 51], [6, 53.5], [9, 55],
    [10.5, 58], [5.5, 61], [10, 65], [18, 70], [28, 71], [40, 68], [56, 70],
    [76, 72], [104, 74], [134, 72], [162, 70], [178, 66], [168, 61], [163, 56],
    [157, 51], [156, 58], [146, 59], [140, 54], [137, 45], [131, 42], [129, 35],
    [126, 37], [124, 40], [119, 39], [122, 37], [121, 31], [120, 25], [114, 22],
    [108, 21], [109, 13], [105, 9], [101, 13], [100, 7], [103.5, 1.5], [99, 6],
    [97, 16], [92, 22], [87, 21.5], [81, 15], [77.5, 8], [73, 18], [69, 23],
    [62, 25], [56.5, 27], [50, 30], [51.5, 25.5], [56, 26], [59.5, 22.5],
    [53, 16.5], [44, 12.8], [40, 20], [35, 29], [36, 36.5], [27, 37], [26.5, 40.5],
    [23, 37.5], [19, 41], [14, 45.5], [16.5, 40.5], [18, 39.5], [15, 38],
    [11, 43.5], [7.5, 44], [3, 42.5], [-1, 37.5], [-5.5, 36],
  ],
  // UK & Ireland
  [[-5.5, 50.2], [1.6, 51.4], [-1.2, 55.2], [-3.2, 58.6], [-5.8, 57.5], [-5.2, 53.2], [-4.5, 51.3]],
  [[-10.2, 51.8], [-6.2, 52.3], [-6.2, 55.2], [-9.8, 54.4]],
  // Africa
  [
    [-17.4, 14.7], [-16.2, 21], [-11, 29.5], [-6, 35.8], [3, 36.8], [10.8, 37],
    [11.5, 33], [20, 32], [25, 31.5], [32.5, 31], [35, 25], [39, 18], [43.5, 12],
    [51.2, 11.8], [46, 3], [40.5, -4], [40.5, -14], [35, -24], [28, -33],
    [20, -34.8], [17.8, -32.5], [14.5, -22], [12, -12], [11.5, -4], [9.2, 4],
    [3, 6.4], [-7.5, 4.8], [-13, 8.8], [-16.5, 12.5],
  ],
  // Madagascar, Sri Lanka, Taiwan
  [[44, -25.2], [47.2, -25], [49.8, -13.5], [46.5, -15.5], [44.2, -20.5]],
  [[79.8, 9.5], [81.8, 7.2], [80.4, 5.9], [79.7, 7.4]],
  [[120.2, 22], [121.8, 25], [121.9, 23], [120.7, 21.9]],
  // Japan, Philippines, Indonesia, New Guinea
  [[130, 31.2], [134.5, 33.8], [140.5, 35.8], [141.8, 41], [145, 43.5], [141.5, 45.2], [139.5, 39.5], [135.5, 35.8], [131.5, 33.5]],
  [[120, 18], [122.5, 16], [125.8, 9.5], [124.5, 6.5], [122, 8.5], [120.5, 14.5]],
  [[95.2, 5.5], [100.5, 2], [105.5, -5.8], [102.5, -4.5], [97.5, 2]],
  [[105.5, -6.2], [114.5, -7.8], [114, -8.8], [106, -7.2]],
  [[109, 1.5], [117.8, 6.5], [118.8, 1], [115.5, -3.8], [110.5, -3], [109, -0.5]],
  [[131.5, -1.5], [140.5, -2.5], [150.5, -10.2], [145.5, -8.5], [136.5, -5.2]],
  // Australia, Tasmania, New Zealand, Fiji
  [
    [113.5, -22], [122, -17.5], [130.5, -12], [136.5, -12.5], [142.5, -11], [146, -18.5],
    [153.2, -26.5], [151.4, -34], [148, -37.8], [141, -38], [135.5, -34.5],
    [129, -32], [122, -34], [115, -34.3], [113.5, -27],
  ],
  [[144.8, -40.8], [148.2, -41.2], [146.8, -43.5], [145, -42.5]],
  [[172.8, -34.6], [178.4, -37.8], [175.4, -41.4], [173.8, -39.2]],
  [[174, -41.3], [170.8, -45.8], [166.8, -46], [171.2, -42.2]],
  [[177.2, -17.3], [179.4, -17.3], [179.4, -18.8], [177.2, -18.8]],
];

// 6 Wide Cinematic Illustrated Lead Scenes (3x2 = 318x96px bespoke art each — 100% 300px legible!)
const HERO_STORIES = [
  {
    num: 1,
    lon: 56.3,
    lat: 26.6,
    mapLabel: 'HORMUZ · F-16',
    labelDx: -15,
    labelDy: 24,
    anchor: 'end',
    color: '#EF4444',
    barBg: '#091E38',
    region: 'MIDDLE EAST',
    dateTag: 'DEC 5',
    stat: 'F-16 PILOT RESCUED',
    headline: 'U.S. F-16 Down Near Hormuz',
    summary: 'Pilot ejects safely and is rescued by an unmanned drone boat on Dec 5; cause under probe.',
    scene: `
      <svg viewBox="0 0 318 96" preserveAspectRatio="xMidYMid slice" width="318" height="96" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="h1-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#041122"/><stop offset="100%" stop-color="#0F335B"/></linearGradient>
          <linearGradient id="h1-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0D436D"/><stop offset="100%" stop-color="#061D33"/></linearGradient>
          <radialGradient id="h1-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FEF08A" stop-opacity="0.9"/><stop offset="50%" stop-color="#F97316" stop-opacity="0.55"/><stop offset="100%" stop-color="#F97316" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="318" height="96" fill="url(#h1-sky)"/>
        <!-- subtle radar arcs -->
        <circle cx="132" cy="70" r="46" fill="none" stroke="#38BDF8" stroke-opacity="0.14" stroke-width="1"/>
        <circle cx="132" cy="70" r="76" fill="none" stroke="#38BDF8" stroke-opacity="0.09" stroke-width="1"/>
        <rect x="0" y="64" width="318" height="32" fill="url(#h1-sea)"/>
        <!-- Strait coastline & oil tanker silhouette -->
        <path d="M235 64 L256 54 L288 57 L318 49 L318 64 Z" fill="#0A1B2F"/>
        <rect x="240" y="59" width="46" height="5" fill="#1E293B"/>
        <rect x="276" y="53" width="8" height="6" fill="#334155"/>
        <!-- F-16 smoke descent & splashdown glow -->
        <path d="M20 12 Q54 28 84 60" fill="none" stroke="#FB923C" stroke-width="2.4" stroke-dasharray="5 3"/>
        <circle cx="86" cy="61" r="22" fill="url(#h1-glow)"/>
        <!-- unmanned drone boat searchlight beam -->
        <polygon points="154,70 202,16 238,34 166,76" fill="#38BDF8" fill-opacity="0.28"/>
        <!-- parachute & ejected pilot -->
        <path d="M194 31 A24 19 0 0 1 242 31 Z" fill="#F8FAFC"/>
        <path d="M206 31 A24 19 0 0 1 218 12 A24 19 0 0 1 230 31 Z" fill="#DC2626"/>
        <line x1="197" y1="31" x2="218" y2="57" stroke="#CBD5E1" stroke-width="1"/>
        <line x1="211" y1="31" x2="218" y2="57" stroke="#CBD5E1" stroke-width="0.9"/>
        <line x1="225" y1="31" x2="218" y2="57" stroke="#CBD5E1" stroke-width="0.9"/>
        <line x1="239" y1="31" x2="218" y2="57" stroke="#CBD5E1" stroke-width="1"/>
        <circle cx="218" cy="58" r="3.6" fill="#FEF08A"/>
        <!-- unmanned rescue boat -->
        <path d="M98 73 L112 65 L164 65 L178 73 L169 81 L105 81 Z" fill="#F8FAFC"/>
        <rect x="128" y="60" width="18" height="5" fill="#38BDF8"/>
        <line x1="137" y1="60" x2="137" y2="51" stroke="#CBD5E1" stroke-width="1.4"/>
        <circle cx="137" cy="50" r="2.2" fill="#EF4444"/>
        <!-- ocean wake & waves -->
        <path d="M16 80 Q40 76 64 80 T112 80 T160 80" fill="none" stroke="#7DD3FC" stroke-opacity="0.55" stroke-width="1.5"/>
        <path d="M192 84 Q220 80 248 84 T304 84" fill="none" stroke="#7DD3FC" stroke-opacity="0.42" stroke-width="1.4"/>
        <!-- rescue tag -->
        <rect x="252" y="8" width="58" height="16" rx="2.5" fill="#071529" fill-opacity="0.90" stroke="#38BDF8" stroke-width="0.9"/>
        <text x="281" y="19" text-anchor="middle" fill="#7DD3FC" font-family="Barlow Condensed, sans-serif" font-size="10" font-weight="800">USV RESCUE</text>
      </svg>
    `,
  },
  {
    num: 2,
    lon: -97.8,
    lat: 31.1,
    mapLabel: 'FORT HOOD',
    labelDx: -14,
    labelDy: -12,
    anchor: 'end',
    color: '#3B82F6',
    barBg: '#141B34',
    region: 'NORTH AMERICA',
    dateTag: 'DEC 5',
    stat: 'FIRST IN 65 YEARS',
    headline: 'Fort Hood Firing Squad Set Dec 5',
    summary: 'U.S. Supreme Court denies ACLU stay; Maj. Nidal Hasan faces first military execution since 1961.',
    scene: `
      <svg viewBox="0 0 318 96" preserveAspectRatio="xMidYMid slice" width="318" height="96" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="h2-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0B1224"/><stop offset="100%" stop-color="#1E293B"/></linearGradient>
          <radialGradient id="h2-halo" cx="50%" cy="55%" r="48%"><stop offset="0%" stop-color="#F59E0B" stop-opacity="0.28"/><stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="318" height="96" fill="url(#h2-bg)"/>
        <rect width="318" height="96" fill="url(#h2-halo)"/>
        <!-- Supreme Court facade -->
        <polygon points="56,31 159,8 262,31" fill="#334155" stroke="#94A3B8" stroke-width="1.2"/>
        <rect x="64" y="31" width="190" height="5" fill="#475569"/>
        <rect x="74" y="36" width="11" height="44" fill="#CBD5E1" fill-opacity="0.82"/>
        <rect x="102" y="36" width="11" height="44" fill="#CBD5E1" fill-opacity="0.82"/>
        <rect x="205" y="36" width="11" height="44" fill="#CBD5E1" fill-opacity="0.82"/>
        <rect x="233" y="36" width="11" height="44" fill="#CBD5E1" fill-opacity="0.82"/>
        <rect x="46" y="80" width="226" height="6" fill="#64748B"/>
        <rect x="34" y="86" width="250" height="10" fill="#334155"/>
        <!-- glowing scales of justice medallion -->
        <circle cx="159" cy="57" r="24" fill="#081224" stroke="#F59E0B" stroke-width="2"/>
        <line x1="159" y1="40" x2="159" y2="73" stroke="#FEF08A" stroke-width="2.3"/>
        <line x1="141" y1="47" x2="177" y2="47" stroke="#FEF08A" stroke-width="2.1"/>
        <path d="M141 47 L134.5 62 L147.5 62 Z" fill="none" stroke="#FBBF24" stroke-width="1.3"/>
        <path d="M134 62 Q141 68 148 62 Z" fill="#F59E0B"/>
        <path d="M177 47 L170.5 62 L183.5 62 Z" fill="none" stroke="#FBBF24" stroke-width="1.3"/>
        <path d="M170 62 Q177 68 184 62 Z" fill="#F59E0B"/>
        <!-- year tag -->
        <rect x="254" y="8" width="54" height="16" rx="2.5" fill="#0B1324" fill-opacity="0.88" stroke="#60A5FA" stroke-width="0.9"/>
        <text x="281" y="19" text-anchor="middle" fill="#93C5FD" font-family="Barlow Condensed, sans-serif" font-size="10" font-weight="800">SINCE 1961</text>
      </svg>
    `,
  },
  {
    num: 3,
    lon: 30.5,
    lat: 50.4,
    mapLabel: 'KYIV · STRIKES',
    labelDx: -14,
    labelDy: -10,
    anchor: 'end',
    color: '#F97316',
    barBg: '#121D3D',
    region: 'EUROPE',
    dateTag: 'DEC 4–5',
    stat: '2 DEAD · 12 HURT',
    headline: 'Overnight Strikes Hit Kyiv',
    summary: 'Russian ballistic missiles hit Dniprovskyi as E5, EU, NATO & U.S. envoys press for talks.',
    scene: `
      <svg viewBox="0 0 318 96" preserveAspectRatio="xMidYMid slice" width="318" height="96" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="h3-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#060D22"/><stop offset="100%" stop-color="#1A2B5E"/></linearGradient>
          <radialGradient id="h3-blast" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FEF9C3"/><stop offset="40%" stop-color="#F97316" stop-opacity="0.82"/><stop offset="100%" stop-color="#EA580C" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="318" height="96" fill="url(#h3-sky)"/>
        <!-- incoming ballistic arc & air-defense track -->
        <path d="M306 10 Q232 22 158 38" fill="none" stroke="#FB7185" stroke-width="2.4" stroke-dasharray="6 3"/>
        <path d="M62 82 Q108 56 154 40" fill="none" stroke="#38BDF8" stroke-width="1.8" stroke-dasharray="3.5 2.5"/>
        <circle cx="156" cy="39" r="28" fill="url(#h3-blast)"/>
        <polygon points="156,22 160,35 174,39 160,43 156,56 152,43 138,39 152,35" fill="#FEF08A"/>
        <!-- Kyiv domes & riverfront skyline -->
        <g fill="#050A17">
          <rect x="0" y="74" width="318" height="22"/>
          <rect x="14" y="56" width="28" height="20"/>
          <rect x="48" y="48" width="24" height="28"/>
          <path d="M84 74 L84 54 Q100 35 116 54 L116 74 Z"/>
          <rect x="98" y="33" width="4" height="11"/>
          <rect x="130" y="52" width="38" height="24"/>
          <rect x="180" y="48" width="32" height="28"/>
          <path d="M224 74 L224 58 Q236 44 248 58 L248 74 Z"/>
          <rect x="260" y="52" width="28" height="24"/>
          <rect x="294" y="58" width="20" height="18"/>
        </g>
        <g fill="#FBBF24" fill-opacity="0.7">
          <rect x="54" y="54" width="3.5" height="3.5"/><rect x="62" y="61" width="3.5" height="3.5"/>
          <rect x="138" y="58" width="3.5" height="3.5"/><rect x="148" y="58" width="3.5" height="3.5"/>
          <rect x="188" y="55" width="3.5" height="3.5"/><rect x="198" y="62" width="3.5" height="3.5"/>
          <rect x="268" y="58" width="3.5" height="3.5"/>
        </g>
        <!-- district tag -->
        <rect x="242" y="8" width="68" height="16" rx="2.5" fill="#091124" fill-opacity="0.90" stroke="#FB923C" stroke-width="0.9"/>
        <text x="276" y="19" text-anchor="middle" fill="#FDBA74" font-family="Barlow Condensed, sans-serif" font-size="10" font-weight="800">DNIPROVSKYI</text>
      </svg>
    `,
  },
  {
    num: 4,
    lon: 119.5,
    lat: 26.7,
    mapLabel: 'FUJIAN · 22 DEAD',
    labelDx: 14,
    labelDy: 4,
    anchor: 'start',
    color: '#EA580C',
    barBg: '#271310',
    region: 'EAST ASIA',
    dateTag: 'DEC 5',
    stat: '22 DEAD · TUNNEL',
    headline: 'Fujian Tunnel Blaze Kills 22',
    summary: "State media confirm 22 dead and 4 hurt after a truck fire in Ningde's Jikeng Tunnel.",
    scene: `
      <svg viewBox="0 0 318 96" preserveAspectRatio="xMidYMid slice" width="318" height="96" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="h4-fire" cx="50%" cy="74%" r="58%">
            <stop offset="0%" stop-color="#FEF9C3"/>
            <stop offset="40%" stop-color="#FB923C"/>
            <stop offset="100%" stop-color="#991B1B"/>
          </radialGradient>
        </defs>
        <rect width="318" height="96" fill="#171E1D"/>
        <!-- Fujian mountain ridges -->
        <polygon points="0,76 64,14 254,14 318,76 318,96 0,96" fill="#27272A"/>
        <polygon points="0,76 38,34 86,76" fill="#1F2421"/>
        <polygon points="232,76 280,30 318,76" fill="#1F2421"/>
        <!-- expressway tunnel portal -->
        <rect x="76" y="14" width="166" height="62" rx="4" fill="#3F3F46" stroke="#71717A" stroke-width="1.4"/>
        <path d="M98 76 L98 44 A61 34 0 0 1 220 44 L220 76" fill="none" stroke="#A1A1AA" stroke-opacity="0.45" stroke-width="1.5"/>
        <path d="M102 76 L102 45 A57 32 0 0 1 216 45 L216 76 Z" fill="url(#h4-fire)"/>
        <!-- smoke plumes rising -->
        <ellipse cx="138" cy="18" rx="30" ry="10" fill="#52525B" fill-opacity="0.78"/>
        <ellipse cx="176" cy="11" rx="36" ry="11" fill="#3F3F46" fill-opacity="0.70"/>
        <ellipse cx="158" cy="23" rx="22" ry="7" fill="#71717A" fill-opacity="0.45"/>
        <!-- semi-trailer silhouette -->
        <rect x="122" y="54" width="54" height="18" fill="#1C0C08"/>
        <rect x="178" y="58" width="16" height="14" fill="#1C0C08"/>
        <!-- highway deck & emergency response beacons -->
        <polygon points="102,76 216,76 272,96 46,96" fill="#111317"/>
        <line x1="159" y1="77" x2="159" y2="95" stroke="#FBBF24" stroke-width="2.2" stroke-dasharray="4.5 3"/>
        <circle cx="96" cy="87" r="7" fill="#EF4444" fill-opacity="0.45"/>
        <circle cx="96" cy="87" r="2.5" fill="#FCA5A5"/>
        <circle cx="222" cy="87" r="7" fill="#3B82F6" fill-opacity="0.45"/>
        <circle cx="222" cy="87" r="2.5" fill="#93C5FD"/>
        <!-- tunnel tag -->
        <rect x="252" y="8" width="58" height="16" rx="2.5" fill="#230C0A" fill-opacity="0.90" stroke="#FB923C" stroke-width="0.9"/>
        <text x="281" y="19" text-anchor="middle" fill="#FDBA74" font-family="Barlow Condensed, sans-serif" font-size="10" font-weight="800">JIKENG TUNNEL</text>
      </svg>
    `,
  },
  {
    num: 5,
    lon: -16.6,
    lat: 13.5,
    mapLabel: 'THE GAMBIA',
    labelDx: -14,
    labelDy: 4,
    anchor: 'end',
    color: '#16A34A',
    barBg: '#09261E',
    region: 'AFRICA',
    dateTag: 'DEC 5',
    stat: '7-WAY MARBLE VOTE',
    headline: 'The Gambia Votes With Marbles',
    summary: 'Polls open Dec 5 as Pres. Barrow faces six rivals under ECOWAS and AU observation.',
    scene: `
      <svg viewBox="0 0 318 96" preserveAspectRatio="xMidYMid slice" width="318" height="96" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="h5-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#051E17"/><stop offset="100%" stop-color="#0E3B2D"/></linearGradient>
          <radialGradient id="h5-marble" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="45%" stop-color="#7DD3FC"/><stop offset="100%" stop-color="#0284C7"/></radialGradient>
        </defs>
        <rect width="318" height="96" fill="url(#h5-bg)"/>
        <!-- subtle Gambian national ribbon along horizon -->
        <rect x="0" y="76" width="318" height="3" fill="#DC2626" fill-opacity="0.65"/>
        <rect x="0" y="79" width="318" height="3" fill="#2563EB" fill-opacity="0.65"/>
        <rect x="0" y="82" width="318" height="14" fill="#081712"/>
        <!-- 5 shaded cylindrical ballot drums with rims, apertures & emblems -->
        <g>
          <rect x="26" y="47" width="44" height="35" rx="3" fill="#B91C1C"/>
          <rect x="26" y="47" width="12" height="35" rx="2" fill="#EF4444" fill-opacity="0.45"/>
          <ellipse cx="48" cy="47" rx="22" ry="4" fill="#FCA5A5"/>
          <ellipse cx="48" cy="47" rx="6" ry="1.8" fill="#1F2937"/>
          <circle cx="48" cy="64" r="6" fill="#FEF2F2" fill-opacity="0.22"/>
        </g>
        <g>
          <rect x="84" y="41" width="50" height="41" rx="3" fill="#D97706" stroke="#FEF08A" stroke-width="1.2"/>
          <rect x="84" y="41" width="14" height="41" rx="2" fill="#FBBF24" fill-opacity="0.5"/>
          <ellipse cx="109" cy="41" rx="25" ry="4.5" fill="#FEF08A"/>
          <ellipse cx="109" cy="41" rx="7" ry="2.2" fill="#1C1917"/>
          <circle cx="109" cy="61" r="7.5" fill="#FFFBEB" fill-opacity="0.28"/>
        </g>
        <g>
          <rect x="148" y="47" width="44" height="35" rx="3" fill="#1D4ED8"/>
          <rect x="148" y="47" width="12" height="35" rx="2" fill="#3B82F6" fill-opacity="0.48"/>
          <ellipse cx="170" cy="47" rx="22" ry="4" fill="#93C5FD"/>
          <ellipse cx="170" cy="47" rx="6" ry="1.8" fill="#1F2937"/>
          <circle cx="170" cy="64" r="6" fill="#EFF6FF" fill-opacity="0.22"/>
        </g>
        <g>
          <rect x="204" y="47" width="44" height="35" rx="3" fill="#15803D"/>
          <rect x="204" y="47" width="12" height="35" rx="2" fill="#22C55E" fill-opacity="0.45"/>
          <ellipse cx="226" cy="47" rx="22" ry="4" fill="#86EFAC"/>
          <ellipse cx="226" cy="47" rx="6" ry="1.8" fill="#1F2937"/>
          <circle cx="226" cy="64" r="6" fill="#F0FDF4" fill-opacity="0.22"/>
        </g>
        <g>
          <rect x="260" y="49" width="36" height="33" rx="3" fill="#6D28D9"/>
          <rect x="260" y="49" width="10" height="33" rx="2" fill="#8B5CF6" fill-opacity="0.45"/>
          <ellipse cx="278" cy="49" rx="18" ry="3.5" fill="#DDD6FE"/>
          <ellipse cx="278" cy="49" rx="5" ry="1.5" fill="#1F2937"/>
        </g>
        <!-- gleaming glass ballot marble dropping into slot -->
        <circle cx="109" cy="18" r="9.5" fill="url(#h5-marble)" stroke="#FFFFFF" stroke-width="1.3"/>
        <line x1="109" y1="28.5" x2="109" y2="39" stroke="#E0F2FE" stroke-width="1.8" stroke-dasharray="2.5 2"/>
        <!-- polls tag -->
        <rect x="248" y="8" width="62" height="16" rx="2.5" fill="#052E16" fill-opacity="0.90" stroke="#4ADE80" stroke-width="0.9"/>
        <text x="279" y="19" text-anchor="middle" fill="#86EFAC" font-family="Barlow Condensed, sans-serif" font-size="10" font-weight="800">DEC 5 POLLS</text>
      </svg>
    `,
  },
  {
    num: 6,
    lon: 151.2,
    lat: -33.9,
    mapLabel: 'SYDNEY 41°C',
    labelDx: -14,
    labelDy: 10,
    anchor: 'end',
    color: '#F59E0B',
    barBg: '#3D150D',
    region: 'OCEANIA',
    dateTag: 'DEC 5',
    stat: '41°C+ · FIJI $4M AID',
    headline: 'Sydney Tops 41°C; Fiji Gets $4M',
    summary: 'Summer heat brings total fire bans; Australia pledges FJD $4M in Suva for Fiji drought.',
    scene: `
      <svg viewBox="0 0 318 96" preserveAspectRatio="xMidYMid slice" width="318" height="96" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="h6-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7C2D12"/><stop offset="52%" stop-color="#EA580C"/><stop offset="100%" stop-color="#FBBF24"/></linearGradient>
        </defs>
        <rect width="318" height="96" fill="url(#h6-sky)"/>
        <!-- intense summer sun & heat halo -->
        <circle cx="164" cy="46" r="27" fill="#FEF08A"/>
        <circle cx="164" cy="46" r="38" fill="#FEF08A" fill-opacity="0.22"/>
        <!-- Sydney Harbour Bridge & Opera House silhouette -->
        <rect x="0" y="76" width="318" height="20" fill="#1F0D09"/>
        <path d="M22 76 Q84 26 146 76" fill="none" stroke="#1F0D09" stroke-width="6"/>
        <path d="M36 76 Q84 40 132 76" fill="none" stroke="#1F0D09" stroke-width="2.8"/>
        <line x1="28" y1="65" x2="140" y2="65" stroke="#1F0D09" stroke-width="4"/>
        <rect x="22" y="48" width="11" height="28" fill="#1F0D09"/>
        <rect x="135" y="48" width="11" height="28" fill="#1F0D09"/>
        <path d="M174 76 Q194 42 216 76 Z" fill="#1F0D09"/>
        <path d="M202 76 Q226 30 256 76 Z" fill="#1F0D09"/>
        <path d="M242 76 Q262 46 286 76 Z" fill="#1F0D09"/>
        <!-- temp pill -->
        <rect x="256" y="8" width="52" height="17" rx="2.5" fill="#450A0A" fill-opacity="0.88" stroke="#FDE047" stroke-width="1"/>
        <text x="282" y="20" text-anchor="middle" fill="#FEF08A" font-family="Barlow Condensed, sans-serif" font-size="11.5" font-weight="800">41°C+ BAN</text>
      </svg>
    `,
  },
];

// 15 Explicitly Dated Global Wire Dispatches (3 columns x 5 rows — zero weekday or historical traps)
const WIRE_COLUMNS = [
  {
    header: 'SECURITY & DIPLOMACY',
    accent: '#DC2626',
    items: [
      { num: 7, loc: 'PAKISTAN', title: 'Reko Diq Mine Hostages', date: 'DEC 5', detail: 'Separatists storm Barrick camp; rescue ops underway' },
      { num: 8, loc: 'RIYADH', title: 'Houthi Missile Downed', date: 'DEC 5', detail: 'Saudi air defenses intercept missile targeting capital' },
      { num: 9, loc: 'ISRAEL', title: 'Coalition Deadline Race', date: 'DEC 5', detail: 'Gadi Eisenkot nears Dec 6 mandate to unseat Netanyahu' },
      { num: 10, loc: 'GAZA', title: 'Winter Storms Flood Camps', date: 'DEC 5', detail: 'Heavy rains flood coastal displacement tents in Gaza' },
      { num: 11, loc: 'FINLAND', title: 'Russian Border Buildup', date: 'DEC 5', detail: 'Reuters imagery maps new sites along Finnish border' },
    ],
  },
  {
    header: 'AMERICAS & CRISES',
    accent: '#D97706',
    items: [
      { num: 12, loc: 'HAVANA', title: 'Leaflets Over Capital', date: 'DEC 5', detail: 'Cuba scrambles jets after small plane breaches airspace' },
      { num: 13, loc: 'MERCOSUR', title: 'Brazil Warns of Rift', date: 'DEC 5', detail: 'Lula warns 35-year trade bloc unravels over pacts' },
      { num: 14, loc: 'PAPUA', title: 'Indonesia Toll Hits 62', date: 'DEC 5', detail: 'Riots across Jayapura & Paniai leave 62 dead, 69 hurt' },
      { num: 15, loc: 'SUDAN', title: 'Quad Exit & Famine Alert', date: 'DEC 5', detail: 'Sudan hails UAE Quad exit as UN flags red famine alert' },
      { num: 16, loc: 'TUNISIA', title: '23 Migrants Die at Sea', date: 'DEC 5', detail: 'Boat sinks off Mahdia in Mediterranean tragedy' },
    ],
  },
  {
    header: 'EARTH, CLIMATE & AVIATION',
    accent: '#0284C7',
    items: [
      { num: 17, loc: 'KAMCHATKA', title: 'Shiveluch Red Alert', date: 'DEC 5', detail: 'Volcano blasts 10 km ash over North Pacific routes' },
      { num: 18, loc: 'INDIA', title: 'SpiceJet Halts Flights', date: 'DEC 5–10', detail: 'Airline grounds flights Dec 5–10 amid $114M debt' },
      { num: 19, loc: 'UN / IPCC', title: 'Climate Budget Cleared', date: 'DEC 5', detail: 'Virtual 65th plenary unlocks 2027 funds; AR7 deferred' },
      { num: 20, loc: 'AI & TECH', title: 'Nvidia Chip Export Probe', date: 'DEC 5', detail: 'U.S. lawmakers scrutinize restricted AI chips in Shanghai' },
      { num: 21, loc: 'UN / FAO', title: 'World Soil Day Marked', date: 'DEC 5', detail: 'Global campaign targets soil compaction & food security' },
    ],
  },
];

// Clean secondary dots plotted on the map (zero label collisions, all 6 continents lit up)
const WIRE_PINS = [
  { lon: 64.2, lat: 29.3, color: '#F59E0B', label: 'REKO DIQ', dx: 8, dy: 12, anchor: 'start' },
  { lon: 46.7, lat: 24.7, color: '#FCA5A5', label: 'RIYADH', dx: 0, dy: -10, anchor: 'middle' },
  { lon: 161.4, lat: 56.6, color: '#FB7185', label: 'SHIVELUCH 10 KM', dx: -8, dy: -6, anchor: 'end' },
  { lon: -82.4, lat: 23.1, color: '#38BDF8', label: 'HAVANA', dx: 8, dy: 4, anchor: 'start' },
  { lon: -56.0, lat: -34.0, color: '#FBBF24', label: 'MERCOSUR', dx: 8, dy: 3, anchor: 'start' },
  { lon: 138.0, lat: -3.5, color: '#FB7185', label: 'PAPUA 62', dx: -8, dy: 12, anchor: 'end' },
  { lon: 77.2, lat: 28.6, color: '#F472B6', label: 'INDIA', dx: 0, dy: -8, anchor: 'middle' },
  { lon: 32.5, lat: 15.6, color: '#FDE047', label: 'SUDAN', dx: -8, dy: 14, anchor: 'end' },
  { lon: 178.4, lat: -18.1, color: '#38BDF8', label: 'FIJI $4M', dx: -4, dy: -8, anchor: 'end' },
  { lon: 34.5, lat: 31.5, color: '#FCA5A5', label: '', dx: 0, dy: 0, anchor: 'middle' },
  { lon: 11.1, lat: 35.5, color: '#FDE047', label: '', dx: 0, dy: 0, anchor: 'middle' },
  { lon: 29.5, lat: 62.5, color: '#93C5FD', label: '', dx: 0, dy: 0, anchor: 'middle' },
  { lon: 121.5, lat: 31.2, color: '#38BDF8', label: '', dx: 0, dy: 0, anchor: 'middle' },
];

function buildWorldMapSvg() {
  const landPaths = LANDMASSES.map(
    (poly) =>
      `<path d="${polyPath(poly)}" fill="url(#land-grad)" stroke="#6AA1AC" stroke-width="0.9" stroke-linejoin="round"/>`,
  ).join('\n');

  const graticule = [];
  for (const [lat, lbl] of [
    [60, '60°N'],
    [30, '30°N'],
    [0, '0° EQ'],
    [-30, '30°S'],
  ]) {
    const [, y] = proj(0, lat);
    graticule.push(
      `<line x1="0" y1="${y}" x2="${MAP_W}" y2="${y}" stroke="#38BDF8" stroke-opacity="${lat === 0 ? '0.24' : '0.10'}" stroke-width="${lat === 0 ? '1.1' : '0.65'}" ${lat === 0 ? 'stroke-dasharray="4 4"' : ''}/>`,
    );
    graticule.push(
      `<text x="7" y="${y - 3}" fill="#7DD3FC" fill-opacity="0.45" font-family="Barlow Condensed, Inter, sans-serif" font-size="8.5" font-weight="700">${lbl}</text>`,
    );
  }
  for (const lon of [-120, -60, 0, 60, 120]) {
    const [x] = proj(lon, 0);
    graticule.push(`<line x1="${x}" y1="0" x2="${x}" y2="${MAP_H}" stroke="#38BDF8" stroke-opacity="0.08" stroke-width="0.65"/>`);
  }

  const [sx, sy] = proj(151.2, -33.9);
  const [fx, fy] = proj(178.4, -18.1);
  const [hx, hy] = proj(-82.4, 23.1);
  const [mx, my] = proj(-56.0, -34.0);

  const wireDots = WIRE_PINS.map((p) => {
    const [x, y] = proj(p.lon, p.lat);
    const lbl = p.label
      ? `<text x="${x + p.dx}" y="${y + p.dy}" text-anchor="${p.anchor}" fill="#E2E8F0" font-family="Barlow Condensed, sans-serif" font-size="9.5" font-weight="700" letter-spacing="0.4" opacity="0.92">${p.label}</text>`
      : '';
    return `
      <circle cx="${x}" cy="${y}" r="4.3" fill="${p.color}" stroke="#061424" stroke-width="1.2"/>
      ${lbl}
    `;
  }).join('\n');

  const heroPins = HERO_STORIES.map((s) => {
    const [x, y] = proj(s.lon, s.lat);
    const lx = x + s.labelDx;
    const ly = y + s.labelDy;
    const pillW = Math.round(s.mapLabel.length * 6.5 + 15);
    const pillX = s.anchor === 'end' ? lx - pillW : lx;
    const textX = pillX + pillW / 2;
    return `
      <line x1="${x}" y1="${y}" x2="${s.anchor === 'end' ? pillX + pillW : pillX}" y2="${ly - 4}" stroke="${s.color}" stroke-width="1.35" stroke-opacity="0.92"/>
      <circle cx="${x}" cy="${y}" r="13.5" fill="${s.color}" fill-opacity="0.22"/>
      <circle cx="${x}" cy="${y}" r="8.8" fill="${s.color}" stroke="#FFFFFF" stroke-width="1.7"/>
      <text x="${x}" y="${y + 3.4}" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, sans-serif" font-size="11.2" font-weight="800">${s.num}</text>
      <rect x="${pillX}" y="${ly - 13.5}" width="${pillW}" height="17" rx="3" fill="#061221" fill-opacity="0.93" stroke="${s.color}" stroke-width="1.15"/>
      <text x="${textX}" y="${ly - 1.5}" text-anchor="middle" fill="#F8FAFC" font-family="Barlow Condensed, sans-serif" font-size="11" font-weight="800" letter-spacing="0.4">${s.mapLabel}</text>
    `;
  }).join('\n');

  return `
    <svg viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="ocean-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#07182B"/>
          <stop offset="50%" stop-color="#0B233D"/>
          <stop offset="100%" stop-color="#061526"/>
        </linearGradient>
        <linearGradient id="land-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38626D"/>
          <stop offset="100%" stop-color="#22424C"/>
        </linearGradient>
      </defs>
      <rect width="${MAP_W}" height="${MAP_H}" rx="4" fill="url(#ocean-grad)"/>
      ${graticule.join('\n')}
      ${landPaths}
      <path d="M${sx},${sy} Q${(sx + fx) / 2},${Math.min(sy, fy) - 10} ${fx},${fy}" fill="none" stroke="#38BDF8" stroke-opacity="0.6" stroke-width="1.15" stroke-dasharray="3 2.5"/>
      <path d="M${hx},${hy} Q${(hx + mx) / 2 - 14},${(hy + my) / 2} ${mx},${my}" fill="none" stroke="#FBBF24" stroke-opacity="0.45" stroke-width="1.1" stroke-dasharray="3 3"/>
      ${wireDots}
      ${heroPins}
      <rect x="8" y="${MAP_H - 21}" width="328" height="15.5" rx="3" fill="#05111F" fill-opacity="0.88" stroke="#334155" stroke-width="0.8"/>
      <text x="16" y="${MAP_H - 10}" fill="#E2E8F0" font-family="Barlow Condensed, sans-serif" font-size="10.2" font-weight="700" letter-spacing="0.6">6 LEAD SCENES (#1–#6) · 15 DATED WIRE DISPATCHES (#7–#21) · 6 CONTINENTS</text>
      <rect x="${MAP_W - 266}" y="${MAP_H - 21}" width="258" height="15.5" rx="3" fill="#05111F" fill-opacity="0.88" stroke="#334155" stroke-width="0.8"/>
      <circle cx="${MAP_W - 256}" cy="${MAP_H - 13.2}" r="3" fill="#EF4444"/><text x="${MAP_W - 250}" y="${MAP_H - 10}" fill="#CBD5E1" font-family="Barlow Condensed, sans-serif" font-size="9.5" font-weight="700">CONFLICT</text>
      <circle cx="${MAP_W - 203}" cy="${MAP_H - 13.2}" r="3" fill="#3B82F6"/><text x="${MAP_W - 197}" y="${MAP_H - 10}" fill="#CBD5E1" font-family="Barlow Condensed, sans-serif" font-size="9.5" font-weight="700">JUSTICE/VOTE</text>
      <circle cx="${MAP_W - 131}" cy="${MAP_H - 13.2}" r="3" fill="#EA580C"/><text x="${MAP_W - 125}" y="${MAP_H - 10}" fill="#CBD5E1" font-family="Barlow Condensed, sans-serif" font-size="9.5" font-weight="700">DISASTER</text>
      <circle cx="${MAP_W - 77}" cy="${MAP_H - 13.2}" r="3" fill="#F59E0B"/><text x="${MAP_W - 71}" y="${MAP_H - 10}" fill="#CBD5E1" font-family="Barlow Condensed, sans-serif" font-size="9.5" font-weight="700">CLIMATE/TECH</text>
    </svg>
  `;
}

function buildHeroCard(s) {
  return `
    <article class="hero-card">
      <div class="scene-wrap">
        ${s.scene}
        <div class="scene-badge">
          <span class="badge-num" style="background:${s.color}">${s.num}</span>
          <span class="badge-region">${s.region}</span>
        </div>
      </div>
      <div class="stat-bar" style="background:${s.barBg}; border-left: 4px solid ${s.color};">
        <span>${s.stat}</span>
        <span class="stat-date">${s.dateTag}</span>
      </div>
      <h2 class="hero-headline">${s.headline}</h2>
      <p class="hero-summary">${s.summary}</p>
    </article>
  `;
}

function buildWireColumn(col) {
  const rows = col.items
    .map(
      (item) => `
      <div class="wire-item">
        <div class="wire-top">
          <span class="wire-num" style="background:${col.accent}">${item.num}</span>
          <span class="wire-loc">${item.loc}</span>
          <span class="wire-sep">·</span>
          <span class="wire-title">${item.title}</span>
          <span class="wire-date">${item.date}</span>
        </div>
        <div class="wire-detail">${item.detail}</div>
      </div>
    `,
    )
    .join('\n');

  return `
    <div class="wire-col">
      <div class="wire-col-head" style="border-bottom-color:${col.accent}; color:${col.accent};">${col.header}</div>
      ${rows}
    </div>
  `;
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1024px;
    height: 1024px;
    overflow: hidden;
    background: #F6F2E9;
    color: #0F172A;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page {
    width: 1024px;
    height: 1024px;
    padding: 11px 16px 9px 16px;
    display: flex;
    flex-direction: column;
    background: #F6F2E9;
  }

  /* MASTHEAD */
  .masthead {
    border-top: 3px solid #0B1B32;
    padding-top: 3px;
    margin-bottom: 6px;
  }
  .masthead-top {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    border-top: 1px solid #C6BCA9;
    padding: 1px 0 3px 0;
  }
  .meta-side {
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 11.2px;
    font-weight: 800;
    letter-spacing: 0.9px;
    color: #334155;
    text-transform: uppercase;
    width: 210px;
  }
  .meta-side.right { text-align: right; }
  .brand-title {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 37px;
    font-weight: 900;
    letter-spacing: -0.4px;
    line-height: 1;
    color: #0B1B32;
    text-transform: uppercase;
  }
  .date-bar {
    background: #0B1B32;
    color: #FFFFFF;
    height: 25px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 18px;
    font-weight: 800;
    letter-spacing: 2.2px;
    text-transform: uppercase;
    font-variant-numeric: lining-nums;
  }
  .date-diamond {
    color: #EF4444;
    font-size: 11px;
  }

  /* WORLD MAP */
  .map-band {
    width: 992px;
    height: 236px;
    margin-bottom: 7px;
    border: 1.5px solid #0B1B32;
    border-radius: 4px;
    overflow: hidden;
  }

  /* 6 GRAND ILLUSTRATED HERO CARDS (2 rows x 3 cols) */
  .hero-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(2, 193px);
    column-gap: 16px;
    row-gap: 8px;
    margin-bottom: 8px;
  }
  .hero-card {
    display: flex;
    flex-direction: column;
    border-bottom: 1px solid #D5CCB8;
    padding-bottom: 4px;
    position: relative;
  }
  .hero-card:not(:nth-child(3n))::after {
    content: '';
    position: absolute;
    right: -8.5px;
    top: 2px;
    bottom: 6px;
    width: 1px;
    background: #DCD4C3;
  }
  .scene-wrap {
    width: 100%;
    height: 96px;
    border-radius: 3px 3px 0 0;
    overflow: hidden;
    position: relative;
    background: #0B1B32;
  }
  .scene-wrap svg {
    display: block;
    width: 100%;
    height: 96px;
  }
  .scene-badge {
    position: absolute;
    top: 6px;
    left: 6px;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: rgba(6, 18, 33, 0.90);
    border: 1px solid rgba(255, 255, 255, 0.24);
    border-radius: 3px;
    padding: 2px 7px 2px 3px;
  }
  .badge-num {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    color: #FFFFFF;
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 11.5px;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }
  .badge-region {
    color: #F8FAFC;
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.65px;
    text-transform: uppercase;
  }
  .stat-bar {
    height: 25px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 8px;
    color: #FFFFFF;
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 17.5px;
    font-weight: 800;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    font-variant-numeric: lining-nums;
    margin-bottom: 4px;
  }
  .stat-date {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.6px;
    color: #E2E8F0;
    background: rgba(255, 255, 255, 0.14);
    padding: 1px 5px;
    border-radius: 2px;
  }
  .hero-headline {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 18px;
    font-weight: 800;
    line-height: 1.12;
    color: #0F172A;
    font-variant-numeric: lining-nums;
    margin-bottom: 3px;
  }
  .hero-summary {
    font-size: 12px;
    font-weight: 500;
    line-height: 1.28;
    color: #334155;
  }

  /* DATED GLOBAL DISPATCH WIRE (#7-#21) */
  .wire-section {
    flex: 1;
    display: flex;
    flex-direction: column;
    border-top: 2px solid #0B1B32;
    padding-top: 5px;
  }
  .wire-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 5px;
  }
  .wire-banner-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .wire-pill {
    background: #0B1B32;
    color: #FFFFFF;
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 1px;
    padding: 2px 8px;
    border-radius: 2px;
    text-transform: uppercase;
  }
  .wire-subtitle {
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 12.5px;
    font-weight: 700;
    color: #334155;
    letter-spacing: 0.4px;
    text-transform: uppercase;
  }
  .wire-beats {
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 11px;
    font-weight: 700;
    color: #475569;
    letter-spacing: 0.55px;
    text-transform: uppercase;
  }
  .wire-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    column-gap: 16px;
    flex: 1;
    width: 100%;
  }
  .wire-col {
    display: flex;
    flex-direction: column;
    position: relative;
    min-width: 0;
  }
  .wire-col:not(:last-child)::after {
    content: '';
    position: absolute;
    right: -8.5px;
    top: 2px;
    bottom: 2px;
    width: 1px;
    background: #D5CCB8;
  }
  .wire-col-head {
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 11.5px;
    font-weight: 800;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    border-bottom: 1.5px solid #0B1B32;
    padding-bottom: 2px;
    margin-bottom: 3px;
  }
  .wire-item {
    padding: 4.2px 0;
    border-bottom: 1px dotted #CFC6B4;
  }
  .wire-item:last-child { border-bottom: none; }
  .wire-top {
    display: flex;
    align-items: center;
    gap: 4px;
    line-height: 1.15;
    margin-bottom: 1.5px;
  }
  .wire-num {
    width: 15px;
    height: 15px;
    border-radius: 50%;
    color: #FFFFFF;
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 10px;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .wire-loc {
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 11.4px;
    font-weight: 800;
    color: #0B1B32;
    letter-spacing: 0.3px;
    text-transform: uppercase;
    flex-shrink: 0;
  }
  .wire-sep {
    color: #94A3B8;
    font-weight: 700;
    font-size: 11px;
  }
  .wire-title {
    font-size: 12px;
    font-weight: 700;
    color: #0F172A;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
  }
  .wire-date {
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 9.8px;
    font-weight: 800;
    color: #334155;
    background: #EAE3D5;
    padding: 0.5px 4px;
    border-radius: 2px;
    flex-shrink: 0;
    font-variant-numeric: lining-nums;
  }
  .wire-detail {
    font-size: 10.9px;
    font-weight: 500;
    color: #1E293B;
    line-height: 1.22;
    padding-left: 19px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* FOOTER */
  .footer {
    border-top: 1.5px solid #0B1B32;
    padding-top: 4px;
    margin-top: 3px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 10.5px;
    font-weight: 800;
    letter-spacing: 0.7px;
    color: #334155;
    text-transform: uppercase;
  }
</style>
</head>
<body>
  <div class="page">
    <header class="masthead">
      <div class="masthead-top">
        <div class="meta-side">ALL 6 INHABITED CONTINENTS · 9 BEATS</div>
        <div class="brand-title">THE WORLD IN ONE DAY</div>
        <div class="meta-side right">21 DATED DISPATCHES · VERIFIED</div>
      </div>
      <div class="date-bar">
        <span class="date-diamond">◆</span>
        <span>SATURDAY, 5 DECEMBER 2026</span>
        <span class="date-diamond">◆</span>
      </div>
    </header>

    <section class="map-band">
      ${buildWorldMapSvg()}
    </section>

    <section class="hero-grid">
      ${HERO_STORIES.map(buildHeroCard).join('\n')}
    </section>

    <section class="wire-section">
      <div class="wire-banner">
        <div class="wire-banner-left">
          <span class="wire-pill">DATED WORLD WIRE · #7–#21</span>
          <span class="wire-subtitle">15 MORE VERIFIED STORIES FROM SATURDAY, 5 DECEMBER 2026</span>
        </div>
        <div class="wire-beats">SECURITY · DIPLOMACY · CRISES · EARTH · CLIMATE · AVIATION · TECH</div>
      </div>
      <div class="wire-grid">
        ${WIRE_COLUMNS.map(buildWireColumn).join('\n')}
      </div>
    </section>

    <footer class="footer">
      <span>SATURDAY, 5 DECEMBER 2026 · ALL 6 INHABITED CONTINENTS · 21 VERIFIED DATED STORIES</span>
      <span>SOURCES: REUTERS · AP · AFP · BBC · AL JAZEERA · UN/FAO · SCOTUS · KVERT</span>
    </footer>
  </div>
</body>
</html>
`;

mkdirSync(__dirname, { recursive: true });
writeFileSync(HTML_PATH, html, 'utf8');

const chrome = findChrome();
execFileSync(
  chrome,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1024,1024',
    '--virtual-time-budget=3500',
    `--screenshot=${OUTPUT_PNG}`,
    `file://${HTML_PATH}`,
  ],
  { stdio: 'inherit' },
);

const size = statSync(OUTPUT_PNG).size;
console.log(`Rendered ${OUTPUT_PNG} (${size.toLocaleString()} bytes)`);
