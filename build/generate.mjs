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

// Crisp equirectangular cartographic projection tuned for 988x290 world map band
const MAP_W = 988;
const MAP_H = 290;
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

// High-detail crisp geographic continent & major island polygons ([lon, lat])
const LANDMASSES = [
  // North America (Alaska, Hudson Bay, Labrador, Florida, Yucatan, Baja)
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
  // Eurasia (detailed Iberia, Italy, Greece, Anatolia, Arabia, India, SE Asia, China, Korea, Kamchatka)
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

const STORIES = [
  {
    num: 1,
    lon: 56.3,
    lat: 26.6,
    mapLabel: 'HORMUZ · F-16',
    labelDx: -16,
    labelDy: 24,
    anchor: 'end',
    pinColor: '#EF4444',
    kicker: 'MIDDLE EAST · GULF & GAZA',
    stat: 'F-16 PILOT RESCUED',
    barBg: '#091E38',
    accent: '#EF4444',
    headline: ['U.S. F-16 Down Near Hormuz;', 'Gaza Storms & Israel Deadline'],
    summary:
      "A U.S. F-16 crashes near Hormuz; a drone boat rescues the ejected pilot as the cause is probed. Storms flood Gaza camps as Israel's Eisenkot faces a Dec 6 deadline.",
    miniSvg: `
      <svg viewBox="0 0 98 60" width="98" height="60" xmlns="http://www.w3.org/2000/svg">
        <rect width="98" height="60" fill="#07182E"/>
        <rect x="0" y="40" width="98" height="20" fill="#0B3154"/>
        <path d="M8 14 Q20 22 29 37" fill="none" stroke="#FB923C" stroke-width="1.5" stroke-dasharray="3 2"/>
        <circle cx="30" cy="38" r="7" fill="#F97316" fill-opacity="0.45"/>
        <polygon points="37,44 62,11 79,22 43,48" fill="#38BDF8" fill-opacity="0.38"/>
        <path d="M54 19 A12 10 0 0 1 78 19 Z" fill="#F8FAFC"/>
        <path d="M60 19 A12 10 0 0 1 66 9 A12 10 0 0 1 72 19 Z" fill="#DC2626"/>
        <line x1="56" y1="19" x2="66" y2="35" stroke="#CBD5E1" stroke-width="0.9"/>
        <line x1="76" y1="19" x2="66" y2="35" stroke="#CBD5E1" stroke-width="0.9"/>
        <circle cx="66" cy="36" r="2.2" fill="#FEF08A"/>
        <path d="M14 46 L20 41 L42 41 L49 46 L44 51 L17 51 Z" fill="#F1F5F9"/>
        <path d="M3 51 Q11 48 19 51" fill="none" stroke="#7DD3FC" stroke-width="1.8"/>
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
    headline: ['Fort Hood Firing Squad', 'Cleared for Today, Dec 5'],
    summary:
      'After the U.S. Supreme Court denies an ACLU stay, former Maj. Nidal Hasan is set for a firing squad at Fort Hood—the first U.S. military execution since 1961.',
    miniSvg: `
      <svg viewBox="0 0 98 60" width="98" height="60" xmlns="http://www.w3.org/2000/svg">
        <rect width="98" height="60" fill="#181B2E"/>
        <polygon points="9,20 49,6 89,20" fill="#334155" stroke="#94A3B8" stroke-width="1"/>
        <rect x="13" y="20" width="72" height="4" fill="#475569"/>
        <rect x="18" y="24" width="6.5" height="26" fill="#CBD5E1" fill-opacity="0.78"/>
        <rect x="35" y="24" width="6.5" height="26" fill="#CBD5E1" fill-opacity="0.78"/>
        <rect x="56.5" y="24" width="6.5" height="26" fill="#CBD5E1" fill-opacity="0.78"/>
        <rect x="73.5" y="24" width="6.5" height="26" fill="#CBD5E1" fill-opacity="0.78"/>
        <rect x="9" y="50" width="80" height="4" fill="#64748B"/>
        <circle cx="49" cy="36" r="14" fill="#0B1221" stroke="#F59E0B" stroke-width="1.4"/>
        <line x1="49" y1="26" x2="49" y2="45" stroke="#FEF08A" stroke-width="1.9"/>
        <line x1="39" y1="30" x2="59" y2="30" stroke="#FEF08A" stroke-width="1.6"/>
        <path d="M39 30 L35.5 39 L42.5 39 Z" fill="none" stroke="#FBBF24" stroke-width="1"/>
        <path d="M35 39 Q39 43 43 39 Z" fill="#F59E0B"/>
        <path d="M59 30 L55.5 39 L62.5 39 Z" fill="none" stroke="#FBBF24" stroke-width="1"/>
        <path d="M55 39 Q59 43 63 39 Z" fill="#F59E0B"/>
      </svg>
    `,
  },
  {
    num: 3,
    lon: 30.5,
    lat: 50.4,
    mapLabel: 'KYIV · OSCE',
    labelDx: 13,
    labelDy: -8,
    anchor: 'start',
    pinColor: '#F97316',
    kicker: 'EUROPE · WAR & DIPLOMACY',
    stat: '2 DEAD · 12 HURT',
    barBg: '#121D3D',
    accent: '#F97316',
    headline: ['Kyiv Hit Overnight; Allies', 'Press Talks Amid OSCE Crisis'],
    summary:
      "Overnight Russian ballistic strikes hit Kyiv's Dniprovskyi district (2 dead, 12 hurt); E5, EU, NATO & U.S. envoys urge talks as the OSCE ends with no 2027 chair.",
    miniSvg: `
      <svg viewBox="0 0 98 60" width="98" height="60" xmlns="http://www.w3.org/2000/svg">
        <rect width="98" height="60" fill="#0C1736"/>
        <path d="M94 8 Q66 14 42 24" fill="none" stroke="#FB7185" stroke-width="1.8" stroke-dasharray="3.5 2"/>
        <circle cx="40" cy="25" r="12" fill="#F97316" fill-opacity="0.58"/>
        <polygon points="40,15 42.5,23 50,25 42.5,27 40,35 37.5,27 30,25 37.5,23" fill="#FEF08A"/>
        <g fill="#070D1D">
          <rect x="0" y="45" width="98" height="15"/>
          <rect x="8" y="34" width="15" height="13"/>
          <path d="M28 45 L28 34 Q36.5 25 45 34 L45 45 Z"/>
          <rect x="52" y="32" width="17" height="15"/>
          <rect x="75" y="36" width="16" height="11"/>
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
    labelDy: 2,
    anchor: 'start',
    pinColor: '#EA580C',
    kicker: 'EAST ASIA · DISASTER & AI',
    stat: '22 DEAD · TUNNEL',
    barBg: '#261412',
    accent: '#EA580C',
    headline: ['Fujian Tunnel Blaze Kills 22;', 'U.S. Probes AI Chip Smuggling'],
    summary:
      "State media confirm 22 dead and 4 hurt after a truck fire in Ningde's Jikeng Tunnel; U.S. lawmakers probe restricted Nvidia AI chips in Shanghai.",
    miniSvg: `
      <svg viewBox="0 0 98 60" width="98" height="60" xmlns="http://www.w3.org/2000/svg">
        <defs><radialGradient id="e6-f" cx="50%" cy="72%" r="60%"><stop offset="0%" stop-color="#FEF9C3"/><stop offset="45%" stop-color="#FB923C"/><stop offset="100%" stop-color="#991B1B"/></radialGradient></defs>
        <rect width="98" height="60" fill="#18201E"/>
        <rect x="16" y="10" width="66" height="37" rx="3" fill="#3F3F46" stroke="#71717A" stroke-width="1"/>
        <path d="M27 47 L27 31 A22 17 0 0 1 71 31 L71 47 Z" fill="url(#e6-f)"/>
        <rect x="37" y="35" width="21" height="9" fill="#1C0C08"/>
        <rect x="58" y="37" width="6" height="7" fill="#1C0C08"/>
        <polygon points="27,47 71,47 89,60 9,60" fill="#111317"/>
        <line x1="49" y1="48" x2="49" y2="59" stroke="#FBBF24" stroke-width="1.6" stroke-dasharray="3 2"/>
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
    kicker: 'AFRICA · ELECTIONS & CRISIS',
    stat: '7 CANDIDATES',
    barBg: '#09261E',
    accent: '#16A34A',
    headline: ['The Gambia Votes With', 'Marbles; Sudan & Tunisia Alerts'],
    summary:
      'Polls open in The Gambia as Barrow faces 6 rivals under ECOWAS & AU watch; UN flags Sudan famine alerts as 23 migrants die off Tunisia.',
    miniSvg: `
      <svg viewBox="0 0 98 60" width="98" height="60" xmlns="http://www.w3.org/2000/svg">
        <rect width="98" height="60" fill="#07221B"/>
        <rect x="0" y="50" width="98" height="10" fill="#0B1B15"/>
        <rect x="9" y="27" width="17" height="24" rx="2" fill="#DC2626"/>
        <rect x="31" y="23" width="19" height="28" rx="2" fill="#F59E0B" stroke="#FEF08A" stroke-width="1"/>
        <rect x="55" y="27" width="17" height="24" rx="2" fill="#2563EB"/>
        <rect x="76" y="27" width="15" height="24" rx="2" fill="#16A34A"/>
        <circle cx="40.5" cy="12" r="5.5" fill="#BAE6FD" stroke="#FFFFFF" stroke-width="1.2"/>
        <line x1="40.5" y1="18" x2="40.5" y2="23" stroke="#E0F2FE" stroke-width="1.3" stroke-dasharray="2 1.5"/>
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
    stat: '41°C+ · FIJI $4M',
    barBg: '#3D150D',
    accent: '#F59E0B',
    headline: ['Sydney Tops 41°C Under Fire', 'Bans; Fiji Gets FJD $4M Aid'],
    summary:
      "Early-summer heat pushes western Sydney past 41°C under total fire bans, while Australia pledges FJD $4M in Suva on Dec 5 for Fiji's El Niño drought disaster.",
    miniSvg: `
      <svg viewBox="0 0 98 60" width="98" height="60" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="e6-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7C2D12"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs>
        <rect width="98" height="60" fill="url(#e6-s)"/>
        <circle cx="49" cy="31" r="15" fill="#FEF08A"/>
        <rect x="0" y="48" width="98" height="12" fill="#1F0D09"/>
        <path d="M6 48 Q29 25 52 48" fill="none" stroke="#1F0D09" stroke-width="3.2"/>
        <line x1="10" y1="42" x2="48" y2="42" stroke="#1F0D09" stroke-width="2.2"/>
        <path d="M57 48 Q66 30 76 48 Z" fill="#1F0D09"/>
        <path d="M70 48 Q81 24 94 48 Z" fill="#1F0D09"/>
      </svg>
    `,
  },
  {
    num: 7,
    lon: 138.0,
    lat: -3.5,
    mapLabel: 'PAPUA · 62 DEAD',
    labelDx: -14,
    labelDy: 14,
    anchor: 'end',
    pinColor: '#E11D48',
    kicker: 'ASIA-PACIFIC · UNREST & AIR',
    stat: '62 DEAD · SPICEJET',
    barBg: '#231020',
    accent: '#E11D48',
    headline: ['Papua Unrest Toll Hits 62;', 'SpiceJet Halts All Flights'],
    summary:
      "Indonesia's Papua unrest toll hits 62 across Jayapura and Paniai; in India, SpiceJet halts all scheduled flights Dec 5–10 amid a $114M court debt.",
    miniSvg: `
      <svg viewBox="0 0 98 60" width="98" height="60" xmlns="http://www.w3.org/2000/svg">
        <rect width="98" height="60" fill="#141F33"/>
        <rect x="0" y="46" width="98" height="14" fill="#0B111B"/>
        <line x1="6" y1="53" x2="92" y2="53" stroke="#FBBF24" stroke-width="1.6" stroke-dasharray="6 5"/>
        <path d="M16 32 L8 18 L18 18 L28 32 Z" fill="#DC2626"/>
        <path d="M16 31 L77 31 Q86 31 90 37 L16 40 Z" fill="#F1F5F9"/>
        <rect x="18" y="36.5" width="65" height="2.4" fill="#DC2626"/>
        <rect x="78" y="40" width="15" height="5.5" fill="#DC2626" stroke="#FEF08A" stroke-width="0.9"/>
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
      "Cuba condemns an airspace breach and scrambles jets after a plane drops leaflets on Havana; Brazil's Lula warns Mercosur is unraveling over bilateral pacts.",
    miniSvg: `
      <svg viewBox="0 0 98 60" width="98" height="60" xmlns="http://www.w3.org/2000/svg">
        <rect width="98" height="60" fill="#08304B"/>
        <rect x="0" y="48" width="98" height="12" fill="#041D2F"/>
        <polygon points="65,48 69,26 77,26 81,48" fill="#0A1726"/>
        <rect x="67" y="23" width="12" height="4" fill="#FDE047"/>
        <g transform="translate(31, 12) rotate(-10)">
          <path d="M0 4 L18 1 L22 3.5 L18 6 L0 6 Z" fill="#FFFFFF"/>
          <polygon points="7,2 13,-4 16,-4 12,2" fill="#CBD5E1"/>
        </g>
        <g fill="#FFFFFF">
          <rect x="16" y="27" width="6" height="3.8" transform="rotate(-16 16 27)"/>
          <rect x="31" y="32" width="6" height="3.8" transform="rotate(14 31 32)"/>
          <rect x="23" y="39" width="6" height="3.8" transform="rotate(-22 23 39)"/>
          <rect x="44" y="37" width="6" height="3.8" transform="rotate(18 44 37)"/>
        </g>
      </svg>
    `,
  },
  {
    num: 9,
    lon: 161.4,
    lat: 56.6,
    mapLabel: 'SHIVELUCH · 10 KM',
    labelDx: -15,
    labelDy: -8,
    anchor: 'end',
    pinColor: '#D97706',
    kicker: 'EARTH & NUCLEAR · RUSSIA',
    stat: '10 KM ASH · SAROV 5',
    barBg: '#291714',
    accent: '#D97706',
    headline: ['Shiveluch 10 km Red Alert;', 'Sarov Nuclear Site Blast Kills 5'],
    summary:
      "Shiveluch erupts a 10 km ash plume, prompting a North Pacific Red air alert; a blast at Russia's Sarov nuclear center kills 5 (no radiation leak).",
    miniSvg: `
      <svg viewBox="0 0 98 60" width="98" height="60" xmlns="http://www.w3.org/2000/svg">
        <rect width="98" height="60" fill="#1E1C2E"/>
        <line x1="6" y1="12" x2="92" y2="12" stroke="#FCA5A5" stroke-opacity="0.35" stroke-width="0.9" stroke-dasharray="2.5 2.5"/>
        <ellipse cx="49" cy="15" rx="30" ry="8" fill="#A8A29E"/>
        <polygon points="39,37 43,19 55,19 59,37" fill="#78716C"/>
        <circle cx="49" cy="35" r="10" fill="#F97316" fill-opacity="0.82"/>
        <polygon points="15,52 42,33 56,33 83,52" fill="#1C1917"/>
        <rect x="0" y="50" width="98" height="10" fill="#143628"/>
      </svg>
    `,
  },
];

function buildWorldMapSvg() {
  const landPaths = LANDMASSES.map(
    (poly) =>
      `<path d="${polyPath(poly)}" fill="url(#land-grad)" stroke="#6AA1AC" stroke-width="0.95" stroke-linejoin="round"/>`,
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
      `<line x1="0" y1="${y}" x2="${MAP_W}" y2="${y}" stroke="#38BDF8" stroke-opacity="${lat === 0 ? '0.24' : '0.10'}" stroke-width="${lat === 0 ? '1.1' : '0.7'}" ${lat === 0 ? 'stroke-dasharray="4 4"' : ''}/>`,
    );
    graticule.push(
      `<text x="8" y="${y - 3}" fill="#7DD3FC" fill-opacity="0.45" font-family="Barlow Condensed, Inter, sans-serif" font-size="8.5" font-weight="700">${lbl}</text>`,
    );
  }
  for (const lon of [-120, -60, 0, 60, 120]) {
    const [x] = proj(lon, 0);
    graticule.push(`<line x1="${x}" y1="0" x2="${x}" y2="${MAP_H}" stroke="#38BDF8" stroke-opacity="0.09" stroke-width="0.7"/>`);
  }

  // Secondary regional indicators (Fiji, Mercosur, New Delhi SpiceJet, Sarov)
  const [sx, sy] = proj(151.2, -33.9);
  const [fx, fy] = proj(178.4, -18.1);
  const [hx, hy] = proj(-82.4, 23.1);
  const [mx, my] = proj(-56.2, -34.9);
  const [ix, iy] = proj(77.2, 28.6);
  const [px, py] = proj(138.0, -3.5);
  const [vx, vy] = proj(161.4, 56.6);

  const pins = STORIES.map((s) => {
    const [x, y] = proj(s.lon, s.lat);
    const lx = x + s.labelDx;
    const ly = y + s.labelDy;
    const anchor = s.anchor || 'start';
    const boxW = s.mapLabel.length * 7.2 + 14;
    const bx = anchor === 'end' ? lx - boxW : anchor === 'middle' ? lx - boxW / 2 : lx;
    const lineTargetX = anchor === 'end' ? bx + boxW : anchor === 'middle' ? lx : bx;
    const lineTargetY = ly - 2;
    return `
      <g>
        <line x1="${x}" y1="${y}" x2="${lineTargetX}" y2="${lineTargetY}" stroke="${s.pinColor}" stroke-opacity="0.82" stroke-width="1.3"/>
        <circle cx="${x}" cy="${y}" r="14" fill="${s.pinColor}" fill-opacity="0.22"/>
        <circle cx="${x}" cy="${y}" r="8.2" fill="${s.pinColor}" stroke="#FFFFFF" stroke-width="1.5"/>
        <text x="${x}" y="${y + 3.4}" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11" font-weight="800">${s.num}</text>
        <rect x="${bx}" y="${ly - 10.5}" width="${boxW}" height="16.8" rx="2.5" fill="#05111E" fill-opacity="0.95" stroke="${s.pinColor}" stroke-width="1.2"/>
        <text x="${bx + boxW / 2}" y="${ly + 1.6}" text-anchor="middle" fill="#F8FAFC" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.2" font-weight="800" letter-spacing="0.6">${s.mapLabel}</text>
      </g>
    `;
  }).join('\n');

  return `
    <svg viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="ocean-bg" cx="50%" cy="46%" r="68%">
          <stop offset="0%" stop-color="#0E2844"/>
          <stop offset="68%" stop-color="#081A2E"/>
          <stop offset="100%" stop-color="#051120"/>
        </radialGradient>
        <linearGradient id="land-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2E5059"/>
          <stop offset="100%" stop-color="#213A44"/>
        </linearGradient>
      </defs>
      <rect width="${MAP_W}" height="${MAP_H}" fill="url(#ocean-bg)"/>
      ${graticule.join('\n')}
      ${landPaths}
      <!-- Red aviation alert ring around Kamchatka -->
      <circle cx="${vx}" cy="${vy}" r="21" fill="none" stroke="#EF4444" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="3 2.5"/>
      <!-- Regional companion links -->
      <path d="M${sx},${sy} Q${(sx + fx) / 2},${Math.min(sy, fy) - 18} ${fx},${fy}" fill="none" stroke="#38BDF8" stroke-width="1.4" stroke-dasharray="3 3" stroke-opacity="0.82"/>
      <circle cx="${fx}" cy="${fy}" r="4.2" fill="#38BDF8" stroke="#FFFFFF" stroke-width="1"/>
      <text x="${fx - 6}" y="${fy - 7}" text-anchor="end" fill="#BAE6FD" font-family="Barlow Condensed, Inter, sans-serif" font-size="9.8" font-weight="800">FIJI $4M</text>
      <path d="M${hx},${hy} Q${(hx + mx) / 2 - 24},${(hy + my) / 2} ${mx},${my}" fill="none" stroke="#FBBF24" stroke-width="1.3" stroke-dasharray="3 3" stroke-opacity="0.76"/>
      <circle cx="${mx}" cy="${my}" r="4.2" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1"/>
      <text x="${mx + 8}" y="${my + 3}" fill="#FDE68A" font-family="Barlow Condensed, Inter, sans-serif" font-size="9.8" font-weight="800">MERCOSUR</text>
      <path d="M${ix},${iy} Q${(ix + px) / 2},${(iy + py) / 2 + 12} ${px},${py}" fill="none" stroke="#FB7185" stroke-width="1.2" stroke-dasharray="3 3" stroke-opacity="0.65"/>
      <circle cx="${ix}" cy="${iy}" r="4" fill="#E11D48" stroke="#FFFFFF" stroke-width="1"/>
      <text x="${ix}" y="${iy - 8}" text-anchor="middle" fill="#FECDD3" font-family="Barlow Condensed, Inter, sans-serif" font-size="9.5" font-weight="800">INDIA</text>
      <!-- All 9 primary event pins -->
      ${pins}
      <!-- Legend bar -->
      <rect x="10" y="${MAP_H - 24}" width="318" height="17" rx="2.5" fill="#04101D" fill-opacity="0.92" stroke="#38BDF8" stroke-opacity="0.42" stroke-width="0.9"/>
      <text x="169" y="${MAP_H - 12.2}" text-anchor="middle" fill="#BAE6FD" font-family="Barlow Condensed, Inter, sans-serif" font-size="10.6" font-weight="800" letter-spacing="0.9">9 GLOBAL FLASHPOINTS · ALL 6 INHABITED CONTINENTS · DEC 5</text>
    </svg>
  `;
}

function buildHtml() {
  const cardsHtml = STORIES.map((s, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const classes = ['card'];
    if (col < 2) classes.push('border-right');
    if (row < 2) classes.push('border-bottom');
    return `
      <article class="${classes.join(' ')}">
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
        <h2 class="headline">${s.headline[0]}<br/>${s.headline[1]}</h2>
        <p class="summary">${s.summary}</p>
      </article>
    `;
  }).join('\n');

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
      background: #F6F1E5;
      color: #111827;
      font-family: 'Inter', 'DejaVu Sans', sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .sheet {
      width: 1024px;
      height: 1024px;
      padding: 12px 18px 10px 18px;
      display: flex;
      flex-direction: column;
      background: linear-gradient(180deg, #F8F4EA 0%, #F3EDE0 100%);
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
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 1.4px;
      color: #334155;
      text-transform: uppercase;
      width: 190px;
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
      font-size: 22px;
      font-weight: 800;
      letter-spacing: 3px;
      text-transform: uppercase;
    }
    .diamond { color: #EF4444; font-size: 12px; line-height: 1; }
    .map-frame {
      flex: 0 0 290px;
      width: 988px;
      height: 290px;
      margin-top: 7px;
      border-radius: 5px;
      overflow: hidden;
      border: 1.5px solid #1E293B;
      background: #071526;
    }
    .map-frame svg { width: 100%; height: 100%; display: block; }
    .grid {
      flex: 1 1 auto;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      grid-template-rows: repeat(3, 1fr);
      margin-top: 7px;
    }
    .card {
      padding: 4px 8px 5px 8px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .card:nth-child(3n+1) { padding-left: 0; }
    .card:nth-child(3n) { padding-right: 0; }
    .card.border-right { border-right: 1px solid #D4CBB7; }
    .card.border-bottom { border-bottom: 1px solid #D4CBB7; }
    .card:nth-child(n+4) { padding-top: 6px; }
    .card-banner {
      height: 60px;
      border-radius: 4px;
      overflow: hidden;
      display: flex;
      align-items: stretch;
      flex: 0 0 60px;
      border: 1px solid rgba(15, 23, 42, 0.25);
    }
    .mini-art {
      width: 98px;
      height: 60px;
      flex: 0 0 98px;
      border-right: 1px solid rgba(255, 255, 255, 0.14);
    }
    .mini-art svg { width: 100%; height: 100%; display: block; }
    .banner-info {
      flex: 1;
      padding: 5px 8px;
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
      width: 17px;
      height: 17px;
      border-radius: 50%;
      color: #FFFFFF;
      font-family: 'Barlow Condensed', 'Inter', sans-serif;
      font-size: 11.5px;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 17px;
    }
    .kicker {
      font-size: 8.3px;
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
      font-size: 20.5px;
      font-weight: 800;
      letter-spacing: 0.55px;
      color: #FFFFFF;
      line-height: 1.05;
    }
    .headline {
      margin-top: 6px;
      font-family: 'Playfair Display', 'DejaVu Serif', Georgia, serif;
      font-size: 17.4px;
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
      margin-top: 5px;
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
      <span>Sources: Reuters · AP · AFP · BBC · UN · SCOTUS · KVERT · DGCA</span>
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
