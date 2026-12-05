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

// Natural-Earth-inspired Robinson-like pseudo-cylindrical projection for organic, museum-grade cartography
const MAP_W = 988;
const MAP_H = 302;
function proj(lon, lat) {
  let l = lon;
  if (l < -172) l += 360;
  const centerLon = 8; // centers Eurasia/Africa/Americas/Pacific gracefully
  const relLon = l - centerLon;
  const latRad = (lat * Math.PI) / 180;
  // Gentle Robinson-style horizontal taper toward poles so continents look refined, not stretched
  const scaleX = 0.84 + 0.16 * Math.cos(latRad * 1.15);
  const normX = (relLon * scaleX + 180) / 360;
  const x = normX * MAP_W;
  const y = ((75 - lat) / 132) * MAP_H;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

// Smooth closed quadratic Bezier curve through polygon midpoints for crisp organic coastlines
function smoothClosedPath(coords) {
  const pts = coords.map(([lon, lat]) => proj(lon, lat));
  const n = pts.length;
  if (n < 3) return '';
  const mid = (a, b) => [Number(((a[0] + b[0]) / 2).toFixed(1)), Number(((a[1] + b[1]) / 2).toFixed(1))];
  const firstMid = mid(pts[n - 1], pts[0]);
  let d = `M${firstMid[0]},${firstMid[1]}`;
  for (let i = 0; i < n; i += 1) {
    const p = pts[i];
    const next = pts[(i + 1) % n];
    const m = mid(p, next);
    d += ` Q${p[0]},${p[1]} ${m[0]},${m[1]}`;
  }
  return `${d} Z`;
}

// Detailed, smooth-splined geographic continent & major island polygons ([lon, lat])
const LANDMASSES = [
  // North America (including Alaska, Hudson Bay, Labrador, Florida, Yucatan, Baja)
  [
    [-166, 65], [-162, 70], [-150, 71], [-136, 70], [-122, 70], [-108, 68], [-94, 67],
    [-88, 63], [-93, 58], [-82, 52], [-77, 57], [-70, 61], [-62, 59], [-55, 52],
    [-61, 46], [-66, 44], [-70, 42], [-75, 36], [-80, 31], [-81, 25], [-83, 29],
    [-89, 29], [-97, 26], [-96, 19], [-90, 21], [-87, 19], [-84, 14], [-82, 9],
    [-77, 8], [-81, 7], [-86, 11], [-92, 15], [-103, 19], [-108, 24], [-112, 31],
    [-110, 23], [-115, 29], [-118, 34], [-124, 41], [-125, 49], [-133, 56],
    [-144, 60], [-153, 59], [-161, 55], [-165, 60],
  ],
  // Baffin & Arctic Canada accents
  [[-80, 72], [-66, 68], [-64, 63], [-74, 64], [-84, 70]],
  // Greenland
  [[-45, 60], [-36, 65], [-20, 72], [-30, 74], [-52, 74], [-58, 69], [-52, 63]],
  // Iceland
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
  // Eurasia (detailed Europe, Iberia, Italy, Greece, Anatolia, Arabia, India, SE Asia, China, Korea, Kamchatka)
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
  // Africa (detailed Maghreb, West bulge, Gulf of Guinea, Horn, Southern Cape)
  [
    [-17.4, 14.7], [-16.2, 21], [-11, 29.5], [-6, 35.8], [3, 36.8], [10.8, 37],
    [11.5, 33], [20, 32], [25, 31.5], [32.5, 31], [35, 25], [39, 18], [43.5, 12],
    [51.2, 11.8], [46, 3], [40.5, -4], [40.5, -14], [35, -24], [28, -33],
    [20, -34.8], [17.8, -32.5], [14.5, -22], [12, -12], [11.5, -4], [9.2, 4],
    [3, 6.4], [-7.5, 4.8], [-13, 8.8], [-16.5, 12.5],
  ],
  // Madagascar
  [[44, -25.2], [47.2, -25], [49.8, -13.5], [46.5, -15.5], [44.2, -20.5]],
  // Sri Lanka & Taiwan
  [[79.8, 9.5], [81.8, 7.2], [80.4, 5.9], [79.7, 7.4]],
  [[120.2, 22], [121.8, 25], [121.9, 23], [120.7, 21.9]],
  // Japan (Honshu/Kyushu/Hokkaido)
  [[130, 31.2], [134.5, 33.8], [140.5, 35.8], [141.8, 41], [145, 43.5], [141.5, 45.2], [139.5, 39.5], [135.5, 35.8], [131.5, 33.5]],
  // Philippines
  [[120, 18], [122.5, 16], [125.8, 9.5], [124.5, 6.5], [122, 8.5], [120.5, 14.5]],
  // Sumatra, Java, Borneo, Sulawesi, New Guinea
  [[95.2, 5.5], [100.5, 2], [105.5, -5.8], [102.5, -4.5], [97.5, 2]],
  [[105.5, -6.2], [114.5, -7.8], [114, -8.8], [106, -7.2]],
  [[109, 1.5], [117.8, 6.5], [118.8, 1], [115.5, -3.8], [110.5, -3], [109, -0.5]],
  [[131.5, -1.5], [140.5, -2.5], [150.5, -10.2], [145.5, -8.5], [136.5, -5.2]],
  // Australia + Tasmania
  [
    [113.5, -22], [122, -17.5], [130.5, -12], [136.5, -12.5], [142.5, -11], [146, -18.5],
    [153.2, -26.5], [151.4, -34], [148, -37.8], [141, -38], [135.5, -34.5],
    [129, -32], [122, -34], [115, -34.3], [113.5, -27],
  ],
  [[144.8, -40.8], [148.2, -41.2], [146.8, -43.5], [145, -42.5]],
  // New Zealand (North & South Islands)
  [[172.8, -34.6], [178.4, -37.8], [175.4, -41.4], [173.8, -39.2]],
  [[174, -41.3], [170.8, -45.8], [166.8, -46], [171.2, -42.2]],
  // Fiji (slightly emphasized for clarity)
  [[177.2, -17.3], [179.4, -17.3], [179.4, -18.8], [177.2, -18.8]],
];

const STORIES = [
  {
    num: 1,
    lon: 56.3,
    lat: 26.6,
    mapLabel: 'HORMUZ',
    labelDx: -19,
    labelDy: 24,
    anchor: 'end',
    pinColor: '#EF4444',
    kicker: 'MIDDLE EAST · GULF & ISRAEL',
    stat: 'F-16 RESCUED',
    barBg: '#091E38',
    accent: '#EF4444',
    headline: ['U.S. F-16 Down Near Hormuz;', 'Israel Coalition Deadline'],
    summary:
      "A U.S. F-16 crashes near Hormuz; a drone boat rescues the ejected pilot as the cause is probed. Israel's Gadi Eisenkot faces a Dec 6 deadline.",
    miniSvg: `
      <svg viewBox="0 0 106 64" width="106" height="64" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="m1-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#051326"/><stop offset="100%" stop-color="#0F2E52"/></linearGradient>
          <linearGradient id="m1-b" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#38BDF8" stop-opacity="0.65"/><stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/></linearGradient>
        </defs>
        <rect width="106" height="64" fill="url(#m1-s)"/>
        <rect x="0" y="43" width="106" height="21" fill="#0A2E50"/>
        <path d="M0 49 Q16 46 32 49 T64 49 T106 49" fill="none" stroke="#38BDF8" stroke-opacity="0.28" stroke-width="1"/>
        <path d="M8 14 Q20 22 30 39" fill="none" stroke="#FB923C" stroke-width="1.5" stroke-dasharray="3 2"/>
        <circle cx="31" cy="40" r="8" fill="#F97316" fill-opacity="0.45"/>
        <polygon points="40,46 66,11 86,23 47,50" fill="url(#m1-b)"/>
        <path d="M58 20 A13 11 0 0 1 84 20 Z" fill="#F8FAFC"/>
        <path d="M65 20 A13 11 0 0 1 71 9 A13 11 0 0 1 77 20 Z" fill="#DC2626"/>
        <line x1="60" y1="20" x2="71" y2="36" stroke="#CBD5E1" stroke-width="0.9"/>
        <line x1="82" y1="20" x2="71" y2="36" stroke="#CBD5E1" stroke-width="0.9"/>
        <circle cx="71" cy="38" r="2.4" fill="#FEF08A"/>
        <path d="M16 49 L23 43 L46 43 L54 49 L48 54 L20 54 Z" fill="#F1F5F9"/>
        <path d="M26 43 L32 39 L40 39 L43 43 Z" fill="#334155"/>
        <path d="M4 54 Q12 51 22 54" fill="none" stroke="#7DD3FC" stroke-width="2"/>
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
    pinColor: '#3B82F6',
    kicker: 'NORTH AMERICA · JUSTICE',
    stat: 'FIRST IN 65 YRS',
    barBg: '#161C33',
    accent: '#3B82F6',
    headline: ['Fort Hood Firing Squad', 'Cleared for Dec 5 Execution'],
    summary:
      'After the U.S. Supreme Court denies an ACLU stay, former Maj. Nidal Hasan is set for a firing squad at Fort Hood—first U.S. military execution since 1961.',
    miniSvg: `
      <svg viewBox="0 0 106 64" width="106" height="64" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="m2-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#111C33"/><stop offset="100%" stop-color="#331422"/></linearGradient></defs>
        <rect width="106" height="64" fill="url(#m2-b)"/>
        <polygon points="10,22 53,6 96,22" fill="#334155" stroke="#94A3B8" stroke-width="1.1"/>
        <rect x="14" y="22" width="78" height="4.5" fill="#475569"/>
        <rect x="20" y="26.5" width="7" height="27" fill="#CBD5E1" fill-opacity="0.78"/>
        <rect x="38" y="26.5" width="7" height="27" fill="#CBD5E1" fill-opacity="0.78"/>
        <rect x="61" y="26.5" width="7" height="27" fill="#CBD5E1" fill-opacity="0.78"/>
        <rect x="79" y="26.5" width="7" height="27" fill="#CBD5E1" fill-opacity="0.78"/>
        <rect x="10" y="53.5" width="86" height="4.5" fill="#64748B"/>
        <circle cx="53" cy="38" r="14.5" fill="#0B1221" stroke="#F59E0B" stroke-width="1.5"/>
        <line x1="53" y1="28" x2="53" y2="48" stroke="#FEF08A" stroke-width="2"/>
        <line x1="42" y1="32" x2="64" y2="32" stroke="#FEF08A" stroke-width="1.8"/>
        <path d="M42 32 L38.5 41 L45.5 41 Z" fill="none" stroke="#FBBF24" stroke-width="1.1"/>
        <path d="M38 41 Q42 45 46 41 Z" fill="#F59E0B"/>
        <path d="M64 32 L60.5 41 L67.5 41 Z" fill="none" stroke="#FBBF24" stroke-width="1.1"/>
        <path d="M60 41 Q64 45 68 41 Z" fill="#F59E0B"/>
      </svg>
    `,
  },
  {
    num: 3,
    lon: 30.5,
    lat: 50.4,
    mapLabel: 'KYIV',
    labelDx: 13,
    labelDy: -8,
    anchor: 'start',
    pinColor: '#F97316',
    kicker: 'EUROPE · WAR & DIPLOMACY',
    stat: '2 DEAD · 12 HURT',
    barBg: '#121D3D',
    accent: '#F97316',
    headline: ['Kyiv Hit Overnight; Allies', 'Press Moscow on Talks'],
    summary:
      "Overnight Russian ballistic strikes hit Kyiv's Dniprovskyi district, killing at least 2 and wounding 12; E5, EU, NATO & U.S. envoys press for talks.",
    miniSvg: `
      <svg viewBox="0 0 106 64" width="106" height="64" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="m3-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#09132B"/><stop offset="100%" stop-color="#221D3A"/></linearGradient>
          <radialGradient id="m3-f" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FEF9C3"/><stop offset="45%" stop-color="#F97316" stop-opacity="0.85"/><stop offset="100%" stop-color="#DC2626" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="106" height="64" fill="url(#m3-s)"/>
        <path d="M12 60 A44 44 0 0 1 94 60" fill="none" stroke="#60A5FA" stroke-opacity="0.24" stroke-width="1" stroke-dasharray="3 3"/>
        <path d="M102 8 Q72 15 44 26" fill="none" stroke="#FB7185" stroke-width="1.8" stroke-dasharray="3.5 2"/>
        <circle cx="43" cy="27" r="14" fill="url(#m3-f)"/>
        <polygon points="43,16 45.5,24.5 54,27 45.5,29.5 43,38 40.5,29.5 32,27 40.5,24.5" fill="#FEF9C3"/>
        <g fill="#070D1D">
          <rect x="0" y="48" width="106" height="16"/>
          <rect x="8" y="36" width="16" height="14"/>
          <path d="M30 48 L30 37 Q39 27 48 37 L48 48 Z"/>
          <line x1="39" y1="25" x2="39" y2="30" stroke="#FBBF24" stroke-width="1.2"/>
          <rect x="55" y="34" width="18" height="16"/>
          <rect x="79" y="39" width="18" height="11"/>
        </g>
      </svg>
    `,
  },
  {
    num: 4,
    lon: 119.5,
    lat: 26.7,
    mapLabel: 'FUJIAN · 22',
    labelDx: 15,
    labelDy: 3,
    anchor: 'start',
    pinColor: '#EA580C',
    kicker: 'EAST ASIA · DISASTER',
    stat: '22 DEAD',
    barBg: '#261412',
    accent: '#EA580C',
    headline: ['Fujian Expressway Tunnel', 'Truck Fire Kills 22 in China'],
    summary:
      "State media confirm 22 dead and 4 hospitalized after a semi-trailer catches fire inside Ningde's Jikeng Tunnel on China's Shenhai Expressway.",
    miniSvg: `
      <svg viewBox="0 0 106 64" width="106" height="64" xmlns="http://www.w3.org/2000/svg">
        <defs><radialGradient id="m4-f" cx="50%" cy="72%" r="60%"><stop offset="0%" stop-color="#FEF9C3"/><stop offset="42%" stop-color="#FB923C"/><stop offset="85%" stop-color="#B91C1C"/><stop offset="100%" stop-color="#1C1917"/></radialGradient></defs>
        <rect width="106" height="64" fill="#17201E"/>
        <path d="M0 50 L24 14 L53 26 L82 12 L106 32 L106 50 Z" fill="#1D2C28"/>
        <rect x="17" y="12" width="72" height="39" rx="3" fill="#3F3F46" stroke="#71717A" stroke-width="1"/>
        <path d="M29 51 L29 33 A24 18 0 0 1 77 33 L77 51 Z" fill="url(#m4-f)"/>
        <rect x="39" y="38" width="23" height="10" fill="#1C0C08"/>
        <rect x="62" y="40" width="7" height="8" fill="#1C0C08"/>
        <polygon points="29,51 77,51 96,64 10,64" fill="#111317"/>
        <line x1="53" y1="52" x2="53" y2="63" stroke="#FBBF24" stroke-width="1.8" stroke-dasharray="3 2.5"/>
        <circle cx="15" cy="56" r="5" fill="#EF4444" fill-opacity="0.45"/><circle cx="15" cy="56" r="2" fill="#EF4444"/>
        <circle cx="91" cy="56" r="5" fill="#3B82F6" fill-opacity="0.45"/><circle cx="91" cy="56" r="2" fill="#60A5FA"/>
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
    pinColor: '#16A34A',
    kicker: 'AFRICA · ELECTIONS',
    stat: '7 CANDIDATES',
    barBg: '#09261E',
    accent: '#16A34A',
    headline: ['The Gambia Votes With', 'Marbles; Barrow Eyes 3rd Term'],
    summary:
      'Polls open Dec 5 in The Gambia; incumbent Adama Barrow faces six rivals (Darboe, Bensouda) under ECOWAS and African Union observation.',
    miniSvg: `
      <svg viewBox="0 0 106 64" width="106" height="64" xmlns="http://www.w3.org/2000/svg">
        <defs><radialGradient id="m5-m" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="48%" stop-color="#BAE6FD"/><stop offset="100%" stop-color="#0284C7"/></radialGradient></defs>
        <rect width="106" height="64" fill="#07231C"/>
        <rect x="0" y="53" width="106" height="11" fill="#0A1B15"/>
        <rect x="9" y="29" width="19" height="25" rx="2" fill="#DC2626" stroke="#FCA5A5" stroke-width="0.7"/>
        <rect x="33" y="25" width="21" height="29" rx="2" fill="#F59E0B" stroke="#FEF08A" stroke-width="1"/>
        <rect x="59" y="29" width="19" height="25" rx="2" fill="#2563EB" stroke="#93C5FD" stroke-width="0.7"/>
        <rect x="82" y="29" width="16" height="25" rx="2" fill="#16A34A" stroke="#86EFAC" stroke-width="0.7"/>
        <rect x="37" y="34" width="13" height="8" rx="1" fill="#FFFBEB"/>
        <circle cx="43.5" cy="12" r="6" fill="url(#m5-m)" stroke="#FFFFFF" stroke-width="1.2"/>
        <line x1="43.5" y1="18.5" x2="43.5" y2="24.5" stroke="#E0F2FE" stroke-width="1.4" stroke-dasharray="2 1.5"/>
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
    pinColor: '#F59E0B',
    kicker: 'OCEANIA · CLIMATE & AID',
    stat: '41°C+ · $4M AID',
    barBg: '#3D150D',
    accent: '#F59E0B',
    headline: ['Sydney Tops 41°C; Australia', 'Pledges FJD $4M for Fiji'],
    summary:
      "Early-summer heat pushes western Sydney past 41°C under fire bans, while Australia pledges FJD $4M in Suva on Dec 5 for Fiji's El Niño drought.",
    miniSvg: `
      <svg viewBox="0 0 106 64" width="106" height="64" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="m6-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6B1D1A"/><stop offset="58%" stop-color="#C2410C"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient>
          <radialGradient id="m6-s" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FEF9C3"/><stop offset="70%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="106" height="64" fill="url(#m6-b)"/>
        <circle cx="52" cy="34" r="22" fill="url(#m6-s)"/>
        <circle cx="52" cy="34" r="13" fill="#FEF08A"/>
        <rect x="0" y="51" width="106" height="13" fill="#1F0D09"/>
        <path d="M6 51 Q30 26 54 51" fill="none" stroke="#1F0D09" stroke-width="3.4"/>
        <line x1="10" y1="44" x2="50" y2="44" stroke="#1F0D09" stroke-width="2.4"/>
        <path d="M60 51 Q70 31 82 51 Z" fill="#1F0D09" stroke="#FDE68A" stroke-opacity="0.5" stroke-width="0.8"/>
        <path d="M74 51 Q86 25 100 51 Z" fill="#1F0D09" stroke="#FDE68A" stroke-opacity="0.6" stroke-width="0.8"/>
      </svg>
    `,
  },
  {
    num: 7,
    lon: 77.2,
    lat: 28.6,
    mapLabel: 'INDIA · SPICEJET',
    labelDx: 8,
    labelDy: 38,
    anchor: 'middle',
    pinColor: '#E11D48',
    kicker: 'SOUTH ASIA · AVIATION',
    stat: 'DEC 5–10 HALT',
    barBg: '#231020',
    accent: '#E11D48',
    headline: ['SpiceJet Grounds Scheduled', 'Flights Through Dec 10'],
    summary:
      'Indian budget airline SpiceJet halts all scheduled flights Dec 5–10 amid fuel dues, a shrunk fleet and a $114M UK court ruling, stranding flyers.',
    miniSvg: `
      <svg viewBox="0 0 106 64" width="106" height="64" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="m7-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#101B2E"/><stop offset="100%" stop-color="#223552"/></linearGradient></defs>
        <rect width="106" height="64" fill="url(#m7-s)"/>
        <rect x="0" y="49" width="106" height="15" fill="#0A101A"/>
        <line x1="6" y1="56" x2="100" y2="56" stroke="#FBBF24" stroke-width="1.8" stroke-dasharray="8 6"/>
        <path d="M18 35 L9 18 L21 18 L32 35 Z" fill="#DC2626"/>
        <path d="M18 34 L82 34 Q91 34 95 40 L18 43 Z" fill="#F1F5F9"/>
        <rect x="20" y="39.5" width="69" height="2.6" fill="#DC2626"/>
        <path d="M84 35.5 L90 35.5 L92 38 L84 38 Z" fill="#0F172A"/>
        <line x1="80" y1="43" x2="80" y2="49" stroke="#94A3B8" stroke-width="1.8"/>
        <line x1="52" y1="43" x2="52" y2="49" stroke="#94A3B8" stroke-width="1.8"/>
        <rect x="86" y="43" width="16" height="5.5" rx="1" fill="#DC2626" stroke="#FEF08A" stroke-width="1"/>
      </svg>
    `,
  },
  {
    num: 8,
    lon: -82.4,
    lat: 23.1,
    mapLabel: 'HAVANA',
    labelDx: 14,
    labelDy: 6,
    anchor: 'start',
    pinColor: '#0284C7',
    kicker: 'LATIN AMERICA · POLITICS',
    stat: 'HAVANA · MERCOSUR',
    barBg: '#092438',
    accent: '#0284C7',
    headline: ['Leaflets Over Havana; Brazil', 'Warns on Mercosur Rift'],
    summary:
      "Cuba condemns an airspace breach after a plane drops leaflets over Havana; Brazil's Lula warns Mercosur is unraveling over bilateral deals.",
    miniSvg: `
      <svg viewBox="0 0 106 64" width="106" height="64" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="m8-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#072238"/><stop offset="100%" stop-color="#0D486A"/></linearGradient>
          <linearGradient id="m8-b" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#FEF08A" stop-opacity="0.5"/><stop offset="100%" stop-color="#FEF08A" stop-opacity="0"/></linearGradient>
        </defs>
        <rect width="106" height="64" fill="url(#m8-s)"/>
        <rect x="0" y="51" width="106" height="13" fill="#041D2F"/>
        <polygon points="82,27 106,18 106,36 82,30" fill="url(#m8-b)"/>
        <polygon points="70,51 74,28 82,28 86,51" fill="#0A1726"/>
        <rect x="72" y="25" width="12" height="4" fill="#FDE047"/>
        <g transform="translate(32, 13) scale(1.1) rotate(-10)">
          <path d="M0 4 L18 1 L22 3.5 L18 6 L0 6 Z" fill="#FFFFFF"/>
          <polygon points="7,2 13,-4 16,-4 12,2" fill="#CBD5E1"/>
        </g>
        <g fill="#FFFFFF">
          <rect x="16" y="29" width="6.5" height="4" transform="rotate(-16 16 29)"/>
          <rect x="33" y="34" width="6.5" height="4" transform="rotate(14 33 34)"/>
          <rect x="24" y="42" width="6.5" height="4" transform="rotate(-22 24 42)"/>
          <rect x="48" y="39" width="6.5" height="4" transform="rotate(18 48 39)"/>
        </g>
      </svg>
    `,
  },
  {
    num: 9,
    lon: 161.4,
    lat: 56.6,
    mapLabel: 'SHIVELUCH',
    labelDx: -14,
    labelDy: -8,
    anchor: 'end',
    pinColor: '#D97706',
    kicker: 'EARTH & UN · PACIFIC',
    stat: '10 KM RED ALERT',
    barBg: '#291714',
    accent: '#D97706',
    headline: ['Shiveluch Blasts 10 km Plume;', 'UN Marks World Soil Day'],
    summary:
      "Russia's Shiveluch volcano blasts a 10 km ash column, triggering a Red aviation alert on North Pacific routes; UN & FAO mark World Soil Day.",
    miniSvg: `
      <svg viewBox="0 0 106 64" width="106" height="64" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="m9-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#172036"/><stop offset="100%" stop-color="#3B211A"/></linearGradient>
          <radialGradient id="m9-l" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FEF08A"/><stop offset="50%" stop-color="#F97316"/><stop offset="100%" stop-color="#DC2626" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="106" height="64" fill="url(#m9-s)"/>
        <line x1="6" y1="12" x2="100" y2="12" stroke="#FCA5A5" stroke-opacity="0.35" stroke-width="0.9" stroke-dasharray="2.5 2.5"/>
        <ellipse cx="53" cy="16" rx="32" ry="8.5" fill="#A8A29E" stroke="#E7E5E4" stroke-opacity="0.4" stroke-width="0.9"/>
        <polygon points="42,39 46,20 60,20 64,39" fill="#78716C"/>
        <circle cx="53" cy="36" r="12" fill="url(#m9-l)"/>
        <polygon points="16,54 45,35 61,35 90,54" fill="#1C1917"/>
        <polygon points="45,35 41,43 53,40 61,43 61,35" fill="#F1F5F9" fill-opacity="0.78"/>
        <rect x="0" y="53" width="106" height="11" fill="#143628"/>
      </svg>
    `,
  },
];

function buildWorldMapSvg() {
  const landPaths = LANDMASSES.map(
    (poly) =>
      `<path d="${smoothClosedPath(poly)}" fill="url(#land-grad)" stroke="#74AAB4" stroke-width="1.05" stroke-linejoin="round"/>`,
  ).join('\n');

  // Subtle lat/lon graticule with crisp coordinate markings
  const graticule = [];
  for (const [lat, lbl] of [
    [60, '60°N'],
    [30, '30°N'],
    [0, '0° EQ'],
    [-30, '30°S'],
  ]) {
    const [, y] = proj(8, lat);
    graticule.push(
      `<line x1="0" y1="${y}" x2="${MAP_W}" y2="${y}" stroke="#38BDF8" stroke-opacity="${lat === 0 ? '0.26' : '0.10'}" stroke-width="${lat === 0 ? '1.1' : '0.7'}" ${lat === 0 ? 'stroke-dasharray="4 4"' : ''}/>`,
    );
    graticule.push(
      `<text x="8" y="${y - 3}" fill="#7DD3FC" fill-opacity="0.48" font-family="Barlow Condensed, Inter, sans-serif" font-size="8.5" font-weight="700">${lbl}</text>`,
    );
  }
  for (const lon of [-120, -60, 0, 60, 120]) {
    const [x] = proj(lon, 0);
    graticule.push(`<line x1="${x}" y1="0" x2="${x}" y2="${MAP_H}" stroke="#38BDF8" stroke-opacity="0.09" stroke-width="0.7"/>`);
  }

  // Regional visual connectors
  const [sx, sy] = proj(151.2, -33.9);
  const [fx, fy] = proj(178.4, -18.1);
  const [hx, hy] = proj(-82.4, 23.1);
  const [mx, my] = proj(-56.2, -34.9);
  const [vx, vy] = proj(161.4, 56.6);

  const pins = STORIES.map((s) => {
    const [x, y] = proj(s.lon, s.lat);
    const lx = x + s.labelDx;
    const ly = y + s.labelDy;
    const anchor = s.anchor || 'start';
    const boxW = s.mapLabel.length * 7.6 + 15;
    const bx = anchor === 'end' ? lx - boxW : anchor === 'middle' ? lx - boxW / 2 : lx;
    const lineTargetX = anchor === 'end' ? bx + boxW : anchor === 'middle' ? lx : bx;
    const lineTargetY = ly - 2;
    return `
      <g>
        <line x1="${x}" y1="${y}" x2="${lineTargetX}" y2="${lineTargetY}" stroke="${s.pinColor}" stroke-opacity="0.85" stroke-width="1.35"/>
        <circle cx="${x}" cy="${y}" r="16" fill="${s.pinColor}" fill-opacity="0.16"/>
        <circle cx="${x}" cy="${y}" r="11" fill="${s.pinColor}" fill-opacity="0.28"/>
        <circle cx="${x}" cy="${y}" r="8.6" fill="${s.pinColor}" stroke="#FFFFFF" stroke-width="1.6"/>
        <text x="${x}" y="${y + 3.6}" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.4" font-weight="800">${s.num}</text>
        <rect x="${bx}" y="${ly - 11}" width="${boxW}" height="17.5" rx="3" fill="#04101C" fill-opacity="0.95" stroke="${s.pinColor}" stroke-width="1.25"/>
        <text x="${bx + boxW / 2}" y="${ly + 1.8}" text-anchor="middle" fill="#F8FAFC" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.8" font-weight="800" letter-spacing="0.65">${s.mapLabel}</text>
      </g>
    `;
  }).join('\n');

  return `
    <svg viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="ocean-bg" cx="50%" cy="46%" r="68%">
          <stop offset="0%" stop-color="#0F2A46"/>
          <stop offset="65%" stop-color="#091B30"/>
          <stop offset="100%" stop-color="#051120"/>
        </radialGradient>
        <linearGradient id="land-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#32555E"/>
          <stop offset="100%" stop-color="#223C46"/>
        </linearGradient>
      </defs>
      <rect width="${MAP_W}" height="${MAP_H}" fill="url(#ocean-bg)"/>
      ${graticule.join('\n')}
      ${landPaths}
      <!-- Subtle red aviation alert ring around Shiveluch Kamchatka -->
      <circle cx="${vx}" cy="${vy}" r="22" fill="none" stroke="#EF4444" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="3 2.5"/>
      <!-- Regional companion arcs (Sydney-Fiji & Havana-Mercosur) -->
      <path d="M${sx},${sy} Q${(sx + fx) / 2},${Math.min(sy, fy) - 18} ${fx},${fy}" fill="none" stroke="#38BDF8" stroke-width="1.5" stroke-dasharray="3 3" stroke-opacity="0.85"/>
      <circle cx="${fx}" cy="${fy}" r="4.5" fill="#38BDF8" stroke="#FFFFFF" stroke-width="1.1"/>
      <text x="${fx - 7}" y="${fy - 7}" text-anchor="end" fill="#BAE6FD" font-family="Barlow Condensed, Inter, sans-serif" font-size="10.2" font-weight="800">FIJI $4M</text>
      <path d="M${hx},${hy} Q${(hx + mx) / 2 - 24},${(hy + my) / 2} ${mx},${my}" fill="none" stroke="#FBBF24" stroke-width="1.4" stroke-dasharray="3 3" stroke-opacity="0.78"/>
      <circle cx="${mx}" cy="${my}" r="4.5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.1"/>
      <text x="${mx + 8}" y="${my + 3.5}" fill="#FDE68A" font-family="Barlow Condensed, Inter, sans-serif" font-size="10.2" font-weight="800">MERCOSUR</text>
      <!-- All 9 numbered global flashpoint pins -->
      ${pins}
      <!-- Crisp map legend pill -->
      <rect x="10" y="${MAP_H - 25}" width="306" height="18" rx="3" fill="#04101D" fill-opacity="0.93" stroke="#38BDF8" stroke-opacity="0.45" stroke-width="1"/>
      <text x="163" y="${MAP_H - 12.2}" text-anchor="middle" fill="#BAE6FD" font-family="Barlow Condensed, Inter, sans-serif" font-size="11" font-weight="800" letter-spacing="0.9">9 VERIFIED GLOBAL FLASHPOINTS · ALL 6 INHABITED CONTINENTS</text>
    </svg>
  `;
}

function buildHtml() {
  const cardsHtml = STORIES.map((s) => `
    <article class="card">
      <div class="card-banner" style="background:${s.barBg}; border-left: 4px solid ${s.accent};">
        <div class="mini-art">${s.miniSvg.trim()}</div>
        <div class="banner-info">
          <div class="banner-top">
            <span class="num-badge" style="background:${s.accent}">${s.num}</span>
            <span class="kicker">${s.kicker}</span>
          </div>
          <div class="stat-callout">${s.stat}</div>
        </div>
      </div>
      <div class="card-text">
        <h2 class="headline">${s.headline[0]}<br/>${s.headline[1]}</h2>
        <p class="summary">${s.summary}</p>
      </div>
    </article>
  `).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=1024, initial-scale=1" />
  <title>The World in One Day — Saturday, 5 December 2026</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Inter:wght@400;500;600;700;800&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1024px;
      height: 1024px;
      overflow: hidden;
      background: #EFE9DC;
      color: #111827;
      font-family: 'Inter', 'DejaVu Sans', sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .sheet {
      width: 1024px;
      height: 1024px;
      padding: 11px 18px 9px 18px;
      display: flex;
      flex-direction: column;
      background: linear-gradient(180deg, #F6F1E5 0%, #EDE6D6 100%);
    }
    .masthead { flex: 0 0 auto; }
    .top-rule {
      border-top: 2.5px solid #0F172A;
      border-bottom: 1px solid #0F172A;
      height: 5px;
      margin-bottom: 4px;
    }
    .title-bar {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      padding: 0 2px 4px 2px;
    }
    .side-stamp {
      font-family: 'Barlow Condensed', 'Inter', sans-serif;
      font-size: 12.2px;
      font-weight: 800;
      letter-spacing: 1.4px;
      color: #334155;
      text-transform: uppercase;
      width: 196px;
    }
    .side-stamp.right { text-align: right; }
    h1.brand {
      font-family: 'Playfair Display', 'DejaVu Serif', Georgia, serif;
      font-size: 40px;
      font-weight: 900;
      font-variant-numeric: lining-nums;
      line-height: 1;
      letter-spacing: -0.4px;
      color: #0F172A;
      text-align: center;
    }
    .date-ribbon {
      background: #0F172A;
      color: #FFFDF7;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      font-family: 'Barlow Condensed', 'Inter', sans-serif;
      font-size: 22.5px;
      font-weight: 800;
      letter-spacing: 3px;
      text-transform: uppercase;
    }
    .diamond { color: #EF4444; font-size: 12px; line-height: 1; }
    .map-frame {
      flex: 0 0 302px;
      width: 988px;
      height: 302px;
      margin-top: 7px;
      border-radius: 5px;
      overflow: hidden;
      border: 1.5px solid #1E293B;
      background: #071526;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.14);
    }
    .map-frame svg { width: 100%; height: 100%; display: block; }
    .grid {
      flex: 1 1 auto;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      grid-template-rows: repeat(3, 1fr);
      gap: 8px 10px;
      margin-top: 8px;
    }
    .card {
      background: #FAF6EC;
      border: 1px solid #D3C9B4;
      border-radius: 5px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .card-banner {
      height: 64px;
      display: flex;
      align-items: stretch;
      flex: 0 0 64px;
    }
    .mini-art {
      width: 106px;
      height: 64px;
      flex: 0 0 106px;
      border-right: 1px solid rgba(255, 255, 255, 0.16);
    }
    .mini-art svg { width: 100%; height: 100%; display: block; }
    .banner-info {
      flex: 1;
      padding: 6px 9px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-width: 0;
    }
    .banner-top {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .num-badge {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      color: #FFFFFF;
      font-family: 'Barlow Condensed', 'Inter', sans-serif;
      font-size: 12px;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 18px;
    }
    .kicker {
      font-size: 8.5px;
      font-weight: 800;
      letter-spacing: 0.5px;
      color: #CBD5E1;
      text-transform: uppercase;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .stat-callout {
      margin-top: 3px;
      font-family: 'Barlow Condensed', 'Inter', sans-serif;
      font-size: 22px;
      font-weight: 800;
      letter-spacing: 0.55px;
      color: #FFFFFF;
      line-height: 1.04;
    }
    .card-text {
      padding: 6px 9px 6px 9px;
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .headline {
      font-family: 'Playfair Display', 'DejaVu Serif', Georgia, serif;
      font-size: 17.5px;
      font-weight: 800;
      font-variant-numeric: lining-nums;
      line-height: 1.14;
      color: #0F172A;
      letter-spacing: -0.15px;
    }
    .summary {
      margin-top: 4px;
      font-family: 'Inter', 'DejaVu Sans', sans-serif;
      font-size: 11.7px;
      font-weight: 500;
      line-height: 1.32;
      color: #242E3D;
    }
    .footer {
      flex: 0 0 auto;
      margin-top: 6px;
      padding-top: 4px;
      border-top: 1.5px solid #1E293B;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: 'Barlow Condensed', 'Inter', sans-serif;
      font-size: 10.8px;
      font-weight: 700;
      letter-spacing: 0.9px;
      color: #334155;
      text-transform: uppercase;
    }
  </style>
</head>
<body>
  <main class="sheet">
    <header class="masthead">
      <div class="top-rule"></div>
      <div class="title-bar">
        <div class="side-stamp">All 6 Inhabited Continents</div>
        <h1 class="brand">THE WORLD IN ONE DAY</h1>
        <div class="side-stamp right">Global Dispatch Front Page</div>
      </div>
      <div class="date-ribbon">
        <span class="diamond">◆</span>
        <span>Saturday, 5 December 2026</span>
        <span class="diamond">◆</span>
      </div>
    </header>
    <section class="map-frame">
      ${buildWorldMapSvg().trim()}
    </section>
    <section class="grid">
      ${cardsHtml}
    </section>
    <footer class="footer">
      <span>Saturday, 5 December 2026 · All 6 Continents · Verified World Dispatch</span>
      <span>Sources: Reuters · AP · AFP · BBC · UN/FAO · SCOTUS · KVERT · DGCA</span>
    </footer>
  </main>
</body>
</html>
`;
}

function render() {
  mkdirSync(__dirname, { recursive: true });
  writeFileSync(HTML_PATH, buildHtml(), 'utf8');

  const chrome = findChrome();
  execFileSync(
    chrome,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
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
  console.log(`Rendered ${OUTPUT_PNG} (${size.toLocaleString('en-US')} bytes)`);
}

render();
