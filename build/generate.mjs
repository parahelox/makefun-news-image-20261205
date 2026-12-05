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

// High-precision equirectangular projection tuned for 992x252 map centerpiece
const MAP_W = 992;
const MAP_H = 252;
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

// Crisp high-vertex landmass polygons ([lon, lat])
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

// 8 Lead Illustrated Stories (ONE clear story per panel — 232x90px bespoke scene each)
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
    stat: 'F-16 PILOT RESCUED',
    headline: 'U.S. F-16 Down Near Hormuz',
    summary: 'Pilot ejects safely and is rescued by an unmanned drone boat; cause under probe.',
    scene: `
      <svg viewBox="0 0 232 90" preserveAspectRatio="xMidYMid slice" width="232" height="100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="s1-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#051326"/><stop offset="100%" stop-color="#0E2E52"/></linearGradient>
          <linearGradient id="s1-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0B3B60"/><stop offset="100%" stop-color="#061D33"/></linearGradient>
        </defs>
        <rect width="232" height="90" fill="url(#s1-sky)"/>
        <rect x="0" y="60" width="232" height="30" fill="url(#s1-sea)"/>
        <!-- distant tanker horizon -->
        <rect x="166" y="54" width="44" height="6" fill="#0A1A2E"/>
        <rect x="196" y="48" width="10" height="6" fill="#1E293B"/>
        <!-- F-16 descent smoke trail & splash -->
        <path d="M18 14 Q45 28 65 56" fill="none" stroke="#FB923C" stroke-width="2.2" stroke-dasharray="4 3"/>
        <circle cx="67" cy="58" r="12" fill="#F97316" fill-opacity="0.45"/>
        <circle cx="67" cy="58" r="5" fill="#FEF08A" fill-opacity="0.78"/>
        <!-- searchlight beam from drone boat -->
        <polygon points="104,67 148,17 176,34 114,72" fill="#38BDF8" fill-opacity="0.28"/>
        <!-- parachute & pilot -->
        <path d="M138 28 A22 18 0 0 1 182 28 Z" fill="#F8FAFC"/>
        <path d="M149 28 A22 18 0 0 1 160 10 A22 18 0 0 1 171 28 Z" fill="#DC2626"/>
        <line x1="141" y1="28" x2="160" y2="54" stroke="#CBD5E1" stroke-width="1"/>
        <line x1="154" y1="28" x2="160" y2="54" stroke="#CBD5E1" stroke-width="0.9"/>
        <line x1="166" y1="28" x2="160" y2="54" stroke="#CBD5E1" stroke-width="0.9"/>
        <line x1="179" y1="28" x2="160" y2="54" stroke="#CBD5E1" stroke-width="1"/>
        <circle cx="160" cy="55" r="3.4" fill="#FEF08A"/>
        <!-- unmanned drone boat -->
        <path d="M58 68 L69 61 L114 61 L126 68 L118 75 L64 75 Z" fill="#F1F5F9"/>
        <rect x="82" y="57" width="16" height="4" fill="#38BDF8"/>
        <line x1="90" y1="57" x2="90" y2="49" stroke="#CBD5E1" stroke-width="1.3"/>
        <circle cx="90" cy="48" r="2" fill="#EF4444"/>
        <!-- waves -->
        <path d="M8 76 Q26 72 44 76 T80 76 T116 76" fill="none" stroke="#7DD3FC" stroke-opacity="0.55" stroke-width="1.5"/>
        <path d="M134 80 Q156 76 178 80 T222 80" fill="none" stroke="#7DD3FC" stroke-opacity="0.45" stroke-width="1.4"/>
      </svg>
    `,
  },
  {
    num: 2,
    lon: 64.2,
    lat: 29.3,
    mapLabel: 'REKO DIQ',
    labelDx: 15,
    labelDy: 24,
    anchor: 'start',
    color: '#D97706',
    barBg: '#2B180D',
    region: 'SOUTH ASIA',
    stat: 'MINE HOSTAGE CRISIS',
    headline: 'Reko Diq Camp Stormed',
    summary: "Separatists seize foreign workers at Barrick's Pakistan mine; rescue underway.",
    scene: `
      <svg viewBox="0 0 232 90" preserveAspectRatio="xMidYMid slice" width="232" height="100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="s2-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1E1420"/><stop offset="65%" stop-color="#5C2D1B"/><stop offset="100%" stop-color="#B45309"/></linearGradient>
        </defs>
        <rect width="232" height="90" fill="url(#s2-sky)"/>
        <!-- desert ridges -->
        <polygon points="0,72 34,42 74,56 122,38 168,54 206,40 232,56 232,90 0,90" fill="#451A03"/>
        <polygon points="0,76 48,58 104,68 158,56 232,72 232,90 0,90" fill="#271006"/>
        <!-- rescue helicopter & searchlight -->
        <polygon points="164,25 128,74 162,74 176,28" fill="#FEF08A" fill-opacity="0.24"/>
        <line x1="150" y1="16" x2="188" y2="16" stroke="#E2E8F0" stroke-width="1.6"/>
        <path d="M161 21 L179 21 L185 26 L165 26 Z" fill="#F8FAFC"/>
        <line x1="179" y1="23" x2="195" y2="21" stroke="#F8FAFC" stroke-width="2"/>
        <!-- mine headframe & camp structures -->
        <polygon points="56,74 68,36 74,36 86,74" fill="none" stroke="#FBBF24" stroke-width="2.2"/>
        <line x1="61" y1="54" x2="81" y2="54" stroke="#FBBF24" stroke-width="1.6"/>
        <line x1="64" y1="44" x2="78" y2="44" stroke="#FBBF24" stroke-width="1.4"/>
        <circle cx="71" cy="36" r="5" fill="#1C1917" stroke="#F59E0B" stroke-width="1.8"/>
        <rect x="96" y="62" width="28" height="12" fill="#1C1917" stroke="#F59E0B" stroke-width="1"/>
        <rect x="130" y="65" width="22" height="9" fill="#1C1917" stroke="#F59E0B" stroke-width="1"/>
        <!-- warning beacon -->
        <circle cx="71" cy="36" r="2.2" fill="#EF4444"/>
      </svg>
    `,
  },
  {
    num: 3,
    lon: -97.8,
    lat: 31.1,
    mapLabel: 'FORT HOOD',
    labelDx: -14,
    labelDy: -12,
    anchor: 'end',
    color: '#3B82F6',
    barBg: '#141B34',
    region: 'NORTH AMERICA',
    stat: 'FIRST IN 65 YEARS',
    headline: 'Fort Hood Execution Cleared',
    summary: 'SCOTUS denies stay; Maj. Nidal Hasan set for Dec 5 firing squad (first since 1961).',
    scene: `
      <svg viewBox="0 0 232 90" preserveAspectRatio="xMidYMid slice" width="232" height="100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="s3-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0F172A"/><stop offset="100%" stop-color="#1E293B"/></linearGradient>
        </defs>
        <rect width="232" height="90" fill="url(#s3-bg)"/>
        <!-- Supreme Court pediment & columns -->
        <polygon points="34,30 116,9 198,30" fill="#334155" stroke="#94A3B8" stroke-width="1.2"/>
        <rect x="40" y="30" width="152" height="5" fill="#475569"/>
        <rect x="49" y="35" width="10" height="40" fill="#CBD5E1" fill-opacity="0.82"/>
        <rect x="74" y="35" width="10" height="40" fill="#CBD5E1" fill-opacity="0.82"/>
        <rect x="148" y="35" width="10" height="40" fill="#CBD5E1" fill-opacity="0.82"/>
        <rect x="173" y="35" width="10" height="40" fill="#CBD5E1" fill-opacity="0.82"/>
        <rect x="28" y="75" width="176" height="6" fill="#64748B"/>
        <rect x="18" y="81" width="196" height="9" fill="#334155"/>
        <!-- central scales medallion -->
        <circle cx="116" cy="54" r="21" fill="#091326" stroke="#F59E0B" stroke-width="1.8"/>
        <line x1="116" y1="39" x2="116" y2="68" stroke="#FEF08A" stroke-width="2.2"/>
        <line x1="101" y1="45" x2="131" y2="45" stroke="#FEF08A" stroke-width="2"/>
        <path d="M101 45 L95.5 58 L106.5 58 Z" fill="none" stroke="#FBBF24" stroke-width="1.2"/>
        <path d="M95 58 Q101 63 107 58 Z" fill="#F59E0B"/>
        <path d="M131 45 L125.5 58 L136.5 58 Z" fill="none" stroke="#FBBF24" stroke-width="1.2"/>
        <path d="M125 58 Q131 63 137 58 Z" fill="#F59E0B"/>
      </svg>
    `,
  },
  {
    num: 4,
    lon: -16.6,
    lat: 13.5,
    mapLabel: 'THE GAMBIA',
    labelDx: -14,
    labelDy: 4,
    anchor: 'end',
    color: '#16A34A',
    barBg: '#09261E',
    region: 'AFRICA',
    stat: '7-WAY MARBLE VOTE',
    headline: 'The Gambia Goes to Polls',
    summary: 'Incumbent Pres. Barrow faces 6 rivals under ECOWAS & AU watch in Dec 5 vote.',
    scene: `
      <svg viewBox="0 0 232 90" preserveAspectRatio="xMidYMid slice" width="232" height="100" xmlns="http://www.w3.org/2000/svg">
        <rect width="232" height="90" fill="#07221B"/>
        <rect x="0" y="74" width="232" height="16" fill="#0B1914"/>
        <!-- 4 Gambian color-coded ballot drums -->
        <rect x="24" y="42" width="36" height="34" rx="3" fill="#DC2626"/>
        <rect x="33" y="38" width="18" height="4" rx="1" fill="#FCA5A5"/>
        <rect x="74" y="36" width="40" height="40" rx="3" fill="#F59E0B" stroke="#FEF08A" stroke-width="1.4"/>
        <rect x="85" y="32" width="18" height="4" rx="1" fill="#FEF08A"/>
        <rect x="128" y="42" width="36" height="34" rx="3" fill="#2563EB"/>
        <rect x="137" y="38" width="18" height="4" rx="1" fill="#93C5FD"/>
        <rect x="176" y="42" width="34" height="34" rx="3" fill="#16A34A"/>
        <rect x="184" y="38" width="18" height="4" rx="1" fill="#86EFAC"/>
        <!-- gleaming glass marble dropping into drum -->
        <circle cx="94" cy="17" r="8.5" fill="#7DD3FC" stroke="#FFFFFF" stroke-width="1.6"/>
        <circle cx="91" cy="14" r="2.6" fill="#FFFFFF" fill-opacity="0.9"/>
        <line x1="94" y1="26" x2="94" y2="33" stroke="#E0F2FE" stroke-width="1.6" stroke-dasharray="2.5 2"/>
      </svg>
    `,
  },
  {
    num: 5,
    lon: 30.5,
    lat: 50.4,
    mapLabel: 'KYIV · STRIKES',
    labelDx: -14,
    labelDy: -12,
    anchor: 'end',
    color: '#F97316',
    barBg: '#121D3D',
    region: 'EUROPE',
    stat: '2 DEAD · 12 HURT',
    headline: 'Overnight Strikes Hit Kyiv',
    summary: 'Russian missiles hit Dniprovskyi district as E5, EU, NATO & U.S. envoys press talks.',
    scene: `
      <svg viewBox="0 0 232 90" preserveAspectRatio="xMidYMid slice" width="232" height="100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="s5-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#070E24"/><stop offset="100%" stop-color="#172554"/></linearGradient>
        </defs>
        <rect width="232" height="90" fill="url(#s5-sky)"/>
        <!-- incoming ballistic track + interceptor flash -->
        <path d="M222 10 Q162 20 112 36" fill="none" stroke="#FB7185" stroke-width="2.2" stroke-dasharray="5 3"/>
        <path d="M40 76 Q74 54 108 38" fill="none" stroke="#38BDF8" stroke-width="1.6" stroke-dasharray="3 2"/>
        <circle cx="110" cy="37" r="18" fill="#F97316" fill-opacity="0.52"/>
        <polygon points="110,22 114,34 126,37 114,40 110,52 106,40 94,37 106,34" fill="#FEF08A"/>
        <!-- Kyiv skyline & domes silhouette -->
        <g fill="#060B18">
          <rect x="0" y="70" width="232" height="20"/>
          <rect x="14" y="54" width="24" height="18"/>
          <path d="M50 70 L50 52 Q64 36 78 52 L78 70 Z"/>
          <rect x="62" y="34" width="4" height="10"/>
          <rect x="92" y="50" width="32" height="22"/>
          <rect x="136" y="46" width="26" height="26"/>
          <path d="M174 70 L174 56 Q184 44 194 56 L194 70 Z"/>
          <rect x="202" y="54" width="22" height="18"/>
        </g>
        <!-- tiny lit windows -->
        <g fill="#FBBF24" fill-opacity="0.65">
          <rect x="98" y="55" width="3" height="3"/><rect x="106" y="55" width="3" height="3"/><rect x="142" y="52" width="3" height="3"/><rect x="150" y="58" width="3" height="3"/>
        </g>
      </svg>
    `,
  },
  {
    num: 6,
    lon: 119.5,
    lat: 26.7,
    mapLabel: 'FUJIAN · 22 DEAD',
    labelDx: 14,
    labelDy: 4,
    anchor: 'start',
    color: '#EA580C',
    barBg: '#271310',
    region: 'EAST ASIA',
    stat: '22 DEAD · 4 HURT',
    headline: 'Fujian Tunnel Blaze Kills 22',
    summary: "Truck fire traps vehicles in Ningde's Jikeng Tunnel; 22 confirmed dead, 4 hurt.",
    scene: `
      <svg viewBox="0 0 232 90" preserveAspectRatio="xMidYMid slice" width="232" height="100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="s6-fire" cx="50%" cy="74%" r="60%">
            <stop offset="0%" stop-color="#FEF9C3"/>
            <stop offset="42%" stop-color="#FB923C"/>
            <stop offset="100%" stop-color="#991B1B"/>
          </radialGradient>
        </defs>
        <rect width="232" height="90" fill="#18201E"/>
        <!-- mountain slopes -->
        <polygon points="0,72 48,14 184,14 232,72 232,90 0,90" fill="#27272A"/>
        <!-- concrete tunnel facade -->
        <rect x="46" y="14" width="140" height="58" rx="4" fill="#3F3F46" stroke="#71717A" stroke-width="1.3"/>
        <path d="M68 72 L68 44 A48 30 0 0 1 164 44 L164 72 Z" fill="url(#s6-fire)"/>
        <!-- smoke plumes -->
        <ellipse cx="102" cy="19" rx="22" ry="9" fill="#52525B" fill-opacity="0.72"/>
        <ellipse cx="128" cy="14" rx="26" ry="10" fill="#3F3F46" fill-opacity="0.65"/>
        <!-- stalled semi-trailer silhouette -->
        <rect x="86" y="52" width="44" height="16" fill="#1C0C08"/>
        <rect x="131" y="56" width="14" height="12" fill="#1C0C08"/>
        <!-- expressway apron -->
        <polygon points="68,72 164,72 208,90 24,90" fill="#111317"/>
        <line x1="116" y1="73" x2="116" y2="89" stroke="#FBBF24" stroke-width="2" stroke-dasharray="4 3"/>
      </svg>
    `,
  },
  {
    num: 7,
    lon: 151.2,
    lat: -33.9,
    mapLabel: 'SYDNEY 41°C',
    labelDx: -14,
    labelDy: 10,
    anchor: 'end',
    color: '#F59E0B',
    barBg: '#3D150D',
    region: 'OCEANIA',
    stat: '41°C+ · FIJI $4M AID',
    headline: 'Sydney Heat & Fiji Drought',
    summary: 'Western Sydney tops 41°C under fire bans; Australia pledges FJD $4M for Fiji.',
    scene: `
      <svg viewBox="0 0 232 90" preserveAspectRatio="xMidYMid slice" width="232" height="100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="s7-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7C2D12"/><stop offset="55%" stop-color="#EA580C"/><stop offset="100%" stop-color="#FBBF24"/></linearGradient>
        </defs>
        <rect width="232" height="90" fill="url(#s7-sky)"/>
        <!-- blazing summer sun -->
        <circle cx="116" cy="44" r="24" fill="#FEF08A"/>
        <circle cx="116" cy="44" r="32" fill="#FEF08A" fill-opacity="0.22"/>
        <!-- Sydney Harbour Bridge & Opera House silhouette -->
        <rect x="0" y="72" width="232" height="18" fill="#1F0D09"/>
        <path d="M16 72 Q62 30 108 72" fill="none" stroke="#1F0D09" stroke-width="5"/>
        <path d="M26 72 Q62 42 98 72" fill="none" stroke="#1F0D09" stroke-width="2.5"/>
        <line x1="20" y1="62" x2="104" y2="62" stroke="#1F0D09" stroke-width="3.5"/>
        <rect x="16" y="48" width="9" height="24" fill="#1F0D09"/>
        <rect x="99" y="48" width="9" height="24" fill="#1F0D09"/>
        <path d="M128 72 Q144 42 162 72 Z" fill="#1F0D09"/>
        <path d="M150 72 Q170 32 194 72 Z" fill="#1F0D09"/>
        <path d="M180 72 Q196 46 214 72 Z" fill="#1F0D09"/>
      </svg>
    `,
  },
  {
    num: 8,
    lon: 161.4,
    lat: 56.6,
    mapLabel: 'SHIVELUCH · 10 KM',
    labelDx: -15,
    labelDy: -8,
    anchor: 'end',
    color: '#E11D48',
    barBg: '#261420',
    region: 'EARTH & AVIATION',
    stat: '10 KM RED AIR ALERT',
    headline: 'Shiveluch Volcano Erupts',
    summary: 'Kamchatka volcano blasts 10 km ash plume, prompting North Pacific Red alert.',
    scene: `
      <svg viewBox="0 0 232 90" preserveAspectRatio="xMidYMid slice" width="232" height="100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="s8-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#18182C"/><stop offset="100%" stop-color="#312E4A"/></linearGradient>
        </defs>
        <rect width="232" height="90" fill="url(#s8-sky)"/>
        <!-- Red Alert 10 km flight corridor line -->
        <line x1="12" y1="21" x2="220" y2="21" stroke="#FB7185" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="4 3"/>
        <text x="168" y="16" fill="#FDA4AF" font-family="Barlow Condensed, sans-serif" font-size="9.5" font-weight="800">10 KM CEILING</text>
        <!-- towering ash plume -->
        <ellipse cx="116" cy="24" rx="64" ry="13" fill="#A8A29E"/>
        <ellipse cx="116" cy="20" rx="44" ry="9" fill="#D6D3D1" fill-opacity="0.72"/>
        <polygon points="94,56 102,28 130,28 138,56" fill="#78716C"/>
        <circle cx="116" cy="52" r="15" fill="#F97316" fill-opacity="0.82"/>
        <circle cx="116" cy="52" r="7" fill="#FEF08A"/>
        <!-- snow-streaked volcanic cone -->
        <polygon points="32,80 100,48 132,48 200,80" fill="#1C1917"/>
        <polygon points="100,48 106,62 94,64" fill="#E7E5E4" fill-opacity="0.28"/>
        <polygon points="132,48 138,63 125,60" fill="#E7E5E4" fill-opacity="0.24"/>
        <rect x="0" y="78" width="232" height="12" fill="#143628"/>
      </svg>
    `,
  },
];

// 12 Global Dispatch Wire items (3 columns x 4 rows — clean scannable one-liners)
const WIRE_COLUMNS = [
  {
    header: 'CONFLICT & DIPLOMACY',
    accent: '#DC2626',
    items: [
      { num: 9, loc: 'RIYADH', title: 'Houthi Missile Downed', detail: 'Saudi air defenses intercept missile targeting the capital' },
      { num: 10, loc: 'ISRAEL / GAZA', title: 'Coalition & Storms', detail: 'Eisenkot nears Dec 6 mandate; rains flood Gaza camps' },
      { num: 11, loc: 'LUGANO', title: 'OSCE Chair Deadlock', detail: '57-nation European summit ends with no 2027 chair' },
      { num: 12, loc: 'HAVANA', title: 'Leaflets Over Cuba', detail: 'Jets scramble after plane drops pro-democracy leaflets' },
    ],
  },
  {
    header: 'DISASTERS, RIGHTS & COURTS',
    accent: '#D97706',
    items: [
      { num: 13, loc: 'PAPUA', title: 'Unrest Toll Hits 62', detail: 'Indonesia riots across Jayapura & Paniai injure 69' },
      { num: 14, loc: 'SAROV', title: 'Nuclear Lab Blast', detail: 'Accident at Russian research center kills 5 (no leak)' },
      { num: 15, loc: 'SUDAN / TUNISIA', title: 'UN Crisis Alerts', detail: 'Famine flashes red in Sudan; 23 migrants die off Mahdia' },
      { num: 16, loc: 'SEOUL', title: 'Yoon Term Cut to 23 Yrs', detail: 'High Court trims ex-president’s 30-year prison sentence' },
    ],
  },
  {
    header: 'CLIMATE, ECONOMY & AVIATION',
    accent: '#0284C7',
    items: [
      { num: 17, loc: 'UN / IPCC', title: '2027 Budget Cleared', detail: 'Plenary unlocks climate funds; AR7 timeline deferred' },
      { num: 18, loc: 'INDIA', title: 'SpiceJet Halts Flights', detail: 'Airline grounds Dec 5–10 schedule amid $114M ruling' },
      { num: 19, loc: 'MERCOSUR', title: 'Trade Bloc Warning', detail: 'Brazil’s Lula warns 35-year bloc unravels over pacts' },
      { num: 20, loc: 'GLOBAL / UN', title: 'WEF Chair & Soil Day', detail: 'Lagarde voted WEF Chair; UN marks World Soil Day' },
    ],
  },
];

// Secondary wire dots plotted cleanly on map (minimal non-overlapping labels)
const WIRE_PINS = [
  { lon: 46.7, lat: 24.7, color: '#FCA5A5', label: 'RIYADH', dx: -8, dy: -6, anchor: 'end' },
  { lon: -82.4, lat: 23.1, color: '#38BDF8', label: 'HAVANA', dx: 8, dy: 4, anchor: 'start' },
  { lon: -56.0, lat: -34.0, color: '#FBBF24', label: 'MERCOSUR', dx: 8, dy: 3, anchor: 'start' },
  { lon: 138.0, lat: -3.5, color: '#FB7185', label: 'PAPUA 62', dx: -8, dy: 12, anchor: 'end' },
  { lon: 43.3, lat: 54.9, color: '#FDBA74', label: 'SAROV', dx: 8, dy: 3, anchor: 'start' },
  { lon: 127.0, lat: 37.5, color: '#93C5FD', label: 'SEOUL', dx: 8, dy: -4, anchor: 'start' },
  { lon: 178.4, lat: -18.1, color: '#38BDF8', label: 'FIJI $4M', dx: -4, dy: -8, anchor: 'end' },
  { lon: 77.2, lat: 28.6, color: '#F472B6', label: '', dx: 0, dy: 0, anchor: 'middle' },
  { lon: 32.5, lat: 15.6, color: '#FDE047', label: '', dx: 0, dy: 0, anchor: 'middle' },
  { lon: 8.95, lat: 46.0, color: '#A5B4FC', label: '', dx: 0, dy: 0, anchor: 'middle' },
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

  // Arc from Sydney to Fiji
  const [sx, sy] = proj(151.2, -33.9);
  const [fx, fy] = proj(178.4, -18.1);
  const [hx, hy] = proj(-82.4, 23.1);
  const [mx, my] = proj(-56.0, -34.0);

  const wireDots = WIRE_PINS.map((p) => {
    const [x, y] = proj(p.lon, p.lat);
    const lbl = p.label
      ? `<text x="${x + p.dx}" y="${y + p.dy}" text-anchor="${p.anchor}" fill="#E2E8F0" font-family="Barlow Condensed, sans-serif" font-size="9.5" font-weight="700" letter-spacing="0.4" opacity="0.9">${p.label}</text>`
      : '';
    return `
      <circle cx="${x}" cy="${y}" r="4.2" fill="${p.color}" stroke="#061424" stroke-width="1.2"/>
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
      <circle cx="${x}" cy="${y}" r="12.5" fill="${s.color}" fill-opacity="0.22"/>
      <circle cx="${x}" cy="${y}" r="8.2" fill="${s.color}" stroke="#FFFFFF" stroke-width="1.6"/>
      <text x="${x}" y="${y + 3.2}" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, sans-serif" font-size="10.8" font-weight="800">${s.num}</text>
      <rect x="${pillX}" y="${ly - 13.5}" width="${pillW}" height="17" rx="3" fill="#061221" fill-opacity="0.92" stroke="${s.color}" stroke-width="1.15"/>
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
      <rect x="8" y="${MAP_H - 22}" width="318" height="16" rx="3" fill="#05111F" fill-opacity="0.88" stroke="#334155" stroke-width="0.8"/>
      <text x="16" y="${MAP_H - 10.5}" fill="#E2E8F0" font-family="Barlow Condensed, sans-serif" font-size="10.2" font-weight="700" letter-spacing="0.6">8 LEAD SCENES (#1–#8) · 12 WIRE DISPATCHES (#9–#20) · 6 CONTINENTS</text>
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
      <div class="stat-bar" style="background:${s.barBg}; border-left: 3.5px solid ${s.color};">${s.stat}</div>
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
    padding: 12px 16px 10px 16px;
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
    padding: 2px 0 3px 0;
  }
  .meta-side {
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.9px;
    color: #334155;
    text-transform: uppercase;
    width: 190px;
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
    height: 252px;
    margin-bottom: 7px;
    border: 1.5px solid #0B1B32;
    border-radius: 4px;
    overflow: hidden;
  }

  /* 8 HERO ILLUSTRATED CARDS (2 x 4) */
  .hero-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    grid-template-rows: repeat(2, 200px);
    column-gap: 12px;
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
  .hero-card:not(:nth-child(4n))::after {
    content: '';
    position: absolute;
    right: -6.5px;
    top: 2px;
    bottom: 6px;
    width: 1px;
    background: #DCD4C3;
  }
  .scene-wrap {
    width: 100%;
    height: 100px;
    border-radius: 3px 3px 0 0;
    overflow: hidden;
    position: relative;
    background: #0B1B32;
  }
  .scene-wrap svg {
    display: block;
    width: 100%;
    height: 100px;
  }
  .scene-badge {
    position: absolute;
    top: 5px;
    left: 5px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: rgba(6, 18, 33, 0.88);
    border: 1px solid rgba(255, 255, 255, 0.22);
    border-radius: 3px;
    padding: 1.5px 6px 1.5px 2px;
  }
  .badge-num {
    width: 15px;
    height: 15px;
    border-radius: 50%;
    color: #FFFFFF;
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 11px;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }
  .badge-region {
    color: #F8FAFC;
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 10.5px;
    font-weight: 800;
    letter-spacing: 0.6px;
    text-transform: uppercase;
  }
  .stat-bar {
    height: 23px;
    display: flex;
    align-items: center;
    padding: 0 7px;
    color: #FFFFFF;
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 15.5px;
    font-weight: 800;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    font-variant-numeric: lining-nums;
    margin-bottom: 4px;
  }
  .hero-headline {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 16px;
    font-weight: 800;
    line-height: 1.14;
    color: #0F172A;
    font-variant-numeric: lining-nums;
    margin-bottom: 3px;
  }
  .hero-summary {
    font-size: 11.7px;
    font-weight: 500;
    line-height: 1.28;
    color: #334155;
  }

  /* GLOBAL DISPATCH WIRE (12 MORE VERIFIED STORIES) */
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
    letter-spacing: 0.6px;
    text-transform: uppercase;
  }
  .wire-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    column-gap: 14px;
    flex: 1;
  }
  .wire-col {
    display: flex;
    flex-direction: column;
    position: relative;
  }
  .wire-col:not(:last-child)::after {
    content: '';
    position: absolute;
    right: -7.5px;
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
    margin-bottom: 4px;
  }
  .wire-item {
    padding: 3.5px 0;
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
    font-size: 11.5px;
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
    font-size: 11.9px;
    font-weight: 700;
    color: #0F172A;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .wire-detail {
    font-size: 10.9px;
    font-weight: 500;
    color: #334155;
    line-height: 1.22;
    padding-left: 19px;
  }

  /* FOOTER */
  .footer {
    border-top: 1.5px solid #0B1B32;
    padding-top: 4px;
    margin-top: 4px;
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
        <div class="meta-side">ALL 6 INHABITED CONTINENTS</div>
        <div class="brand-title">THE WORLD IN ONE DAY</div>
        <div class="meta-side right">20 VERIFIED DISPATCHES</div>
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
          <span class="wire-pill">WORLD WIRE · #9–#20</span>
          <span class="wire-subtitle">12 MORE VERIFIED DISPATCHES FROM SATURDAY, 5 DECEMBER 2026</span>
        </div>
        <div class="wire-beats">CONFLICT · DIPLOMACY · JUSTICE · CLIMATE · ECONOMY · AVIATION</div>
      </div>
      <div class="wire-grid">
        ${WIRE_COLUMNS.map(buildWireColumn).join('\n')}
      </div>
    </section>

    <footer class="footer">
      <span>SATURDAY, 5 DECEMBER 2026 · ALL 6 INHABITED CONTINENTS · 20 VERIFIED STORIES</span>
      <span>SOURCES: REUTERS · AP · AFP · BBC · AL JAZEERA · UN · SCOTUS · KVERT</span>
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
