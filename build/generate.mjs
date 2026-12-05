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

// Equirectangular projection tuned to fill the 988x286 world map band cleanly (lon -172..188, lat 74..-56)
const MAP_W = 988;
const MAP_H = 286;
function proj(lon, lat) {
  let l = lon;
  if (l < -172) l += 360;
  const x = ((l - -172) / 360) * MAP_W;
  const y = ((74 - lat) / 130) * MAP_H;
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

// Hand-crafted geographic continent outlines in [lon, lat] degrees
const LANDMASSES = [
  // North America
  [
    [-166, 65], [-161, 70], [-141, 70], [-126, 70], [-108, 69], [-94, 68], [-82, 63],
    [-78, 54], [-66, 59], [-56, 52], [-61, 45], [-70, 42], [-75, 35], [-81, 25],
    [-83, 30], [-90, 29], [-97, 26], [-96, 19], [-88, 21], [-83, 10], [-78, 8],
    [-85, 10], [-93, 15], [-105, 20], [-110, 24], [-117, 32], [-124, 41], [-124, 49],
    [-135, 57], [-152, 60], [-162, 55],
  ],
  // Greenland
  [[-45, 60], [-36, 65], [-22, 72], [-34, 73], [-56, 73], [-54, 66]],
  // Cuba
  [[-84.5, 22.2], [-80, 23], [-74.5, 20.2], [-77.5, 19.8], [-82.5, 21.5]],
  // South America
  [
    [-78, 9], [-72, 12], [-61, 10], [-50, 2], [-35, -6], [-39, -15], [-42, -23],
    [-53, -34], [-63, -40], [-67, -54], [-73, -53], [-73, -38], [-71, -18],
    [-81, -5], [-79, 2],
  ],
  // Europe & Eurasia (mainland)
  [
    [-9, 37], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54], [10, 58], [5, 62],
    [15, 69], [28, 71], [42, 68], [60, 70], [82, 72], [106, 73], [134, 72],
    [164, 69], [178, 66], [166, 60], [162, 56], [156, 51], [156, 58], [142, 54],
    [136, 44], [129, 35], [126, 38], [122, 40], [118, 38], [122, 31], [120, 25],
    [114, 22], [108, 21], [109, 12], [104, 10], [100, 14], [103, 2], [99, 8],
    [96, 17], [90, 22], [84, 18], [78, 8], [72, 20], [67, 25], [56, 26], [49, 30],
    [59, 22], [52, 16], [44, 13], [39, 22], [35, 30], [36, 36], [27, 37], [26, 41],
    [22, 37], [15, 38], [13, 45], [8, 44], [3, 42], [-5, 36],
  ],
  // UK & Ireland
  [[-5.5, 50.2], [1.5, 51.2], [-1.5, 55.5], [-4.5, 58.4], [-6.2, 55.5], [-4.5, 51.5]],
  [[-10, 51.8], [-6, 52.2], [-6.2, 55.2], [-9.8, 54.4]],
  // Africa
  [
    [-17, 15], [-16, 22], [-10, 31], [-5, 35.8], [10, 37], [12, 33], [24, 32],
    [32, 31], [38, 22], [43, 12], [51, 11], [41, -2], [40, -15], [33, -26],
    [26, -34], [18.5, -34], [14, -22], [12, -6], [9, 4], [2, 6], [-8, 5], [-15, 11],
  ],
  // Madagascar
  [[44, -25], [47, -25], [50, -13], [46, -15]],
  // Japan
  [[130, 31], [136, 34], [141, 36], [145, 43], [141, 45], [139, 39], [134, 35]],
  // Indonesia / Borneo / Sumatra / Java / New Guinea
  [[95, 5], [105, -5], [103, -6], [97, 2]],
  [[106, -6], [115, -8], [114, -9], [105, -7]],
  [[109, 1], [118, 5], [117, -3], [110, -3]],
  [[132, -2], [141, -3], [150, -10], [144, -9], [135, -5]],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [136, -12], [142, -11], [146, -19],
    [153, -26], [151, -35], [145, -38], [137, -35], [129, -32], [115, -34], [113, -26],
  ],
  // New Zealand
  [[172, -35], [178, -38], [174, -42], [167, -46], [171, -43]],
  // Fiji (slightly emphasized for cartographic clarity)
  [[177, -17.5], [179.5, -17.5], [179.5, -19], [177, -19]],
];

const STORIES = [
  {
    num: 1,
    lon: 56.3,
    lat: 26.6,
    mapLabel: 'HORMUZ',
    labelDx: -14,
    labelDy: 24,
    anchor: 'end',
    pinColor: '#EF4444',
    kicker: 'MIDDLE EAST · GULF & ISRAEL',
    stat: 'F-16 RESCUED',
    barBg: '#091E38',
    accent: '#EF4444',
    headline: ['U.S. F-16 Down Near Hormuz;', 'Israel Coalition Deadline'],
    summary:
      "A U.S. F-16 goes down near Hormuz; a drone boat rescues the ejected pilot as the cause is probed. Israel's Gadi Eisenkot races a Dec 6 mandate deadline.",
    miniSvg: `
      <svg viewBox="0 0 92 58" width="92" height="58" xmlns="http://www.w3.org/2000/svg">
        <rect width="92" height="58" fill="#07182E"/>
        <rect x="0" y="39" width="92" height="19" fill="#0B3154"/>
        <polygon points="34,43 57,12 72,22 39,46" fill="#38BDF8" fill-opacity="0.35"/>
        <path d="M51 18 A11 10 0 0 1 73 18 Z" fill="#F8FAFC"/>
        <path d="M57 18 A11 10 0 0 1 62 8 A11 10 0 0 1 67 18 Z" fill="#EF4444"/>
        <line x1="53" y1="18" x2="62" y2="33" stroke="#CBD5E1" stroke-width="0.9"/>
        <line x1="71" y1="18" x2="62" y2="33" stroke="#CBD5E1" stroke-width="0.9"/>
        <circle cx="62" cy="34" r="2.2" fill="#FEF08A"/>
        <path d="M12 45 L18 40 L38 40 L45 45 L40 49 L15 49 Z" fill="#F1F5F9"/>
        <path d="M2 49 Q9 46 17 49" fill="none" stroke="#7DD3FC" stroke-width="1.8"/>
      </svg>
    `,
  },
  {
    num: 2,
    lon: -97.8,
    lat: 31.1,
    mapLabel: 'FORT HOOD',
    labelDx: -10,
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
      <svg viewBox="0 0 92 58" width="92" height="58" xmlns="http://www.w3.org/2000/svg">
        <rect width="92" height="58" fill="#181B2E"/>
        <polygon points="10,20 46,6 82,20" fill="#334155" stroke="#94A3B8" stroke-width="1"/>
        <rect x="14" y="20" width="64" height="4" fill="#475569"/>
        <rect x="18" y="24" width="6" height="24" fill="#CBD5E1" fill-opacity="0.75"/>
        <rect x="33" y="24" width="6" height="24" fill="#CBD5E1" fill-opacity="0.75"/>
        <rect x="53" y="24" width="6" height="24" fill="#CBD5E1" fill-opacity="0.75"/>
        <rect x="68" y="24" width="6" height="24" fill="#CBD5E1" fill-opacity="0.75"/>
        <rect x="10" y="48" width="72" height="4" fill="#64748B"/>
        <circle cx="46" cy="34" r="13" fill="#0F172A" stroke="#F59E0B" stroke-width="1.4"/>
        <line x1="46" y1="25" x2="46" y2="42" stroke="#FDE047" stroke-width="1.8"/>
        <line x1="36" y1="30" x2="56" y2="30" stroke="#FDE047" stroke-width="1.6"/>
        <path d="M33 37 Q36 40 39 37 Z" fill="#F59E0B"/>
        <path d="M53 37 Q56 40 59 37 Z" fill="#F59E0B"/>
      </svg>
    `,
  },
  {
    num: 3,
    lon: 30.5,
    lat: 50.4,
    mapLabel: 'KYIV',
    labelDx: 10,
    labelDy: -8,
    pinColor: '#F97316',
    kicker: 'EUROPE · WAR & DIPLOMACY',
    stat: '2 DEAD · 12 HURT',
    barBg: '#121D3D',
    accent: '#F97316',
    headline: ['Kyiv Hit Overnight; Allies', 'Press Moscow on Talks'],
    summary:
      "Overnight Russian ballistic strikes hit Kyiv's Dniprovskyi district, killing at least 2 and wounding 12; E5, EU, NATO & U.S. envoys urge talks.",
    miniSvg: `
      <svg viewBox="0 0 92 58" width="92" height="58" xmlns="http://www.w3.org/2000/svg">
        <rect width="92" height="58" fill="#0C1736"/>
        <path d="M88 8 Q62 14 40 24" fill="none" stroke="#FB7185" stroke-width="1.8" stroke-dasharray="3 2"/>
        <circle cx="38" cy="25" r="11" fill="#F97316" fill-opacity="0.55"/>
        <polygon points="38,16 40,23 47,25 40,27 38,34 36,27 29,25 36,23" fill="#FEF08A"/>
        <g fill="#070D1D">
          <rect x="0" y="44" width="92" height="14"/>
          <rect x="8" y="34" width="14" height="12"/>
          <path d="M27 44 L27 34 Q35 25 43 34 L43 44 Z"/>
          <rect x="49" y="32" width="16" height="14"/>
          <rect x="70" y="36" width="14" height="10"/>
        </g>
      </svg>
    `,
  },
  {
    num: 4,
    lon: 119.5,
    lat: 26.7,
    mapLabel: 'FUJIAN · 22',
    labelDx: 14,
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
      <svg viewBox="0 0 92 58" width="92" height="58" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="m4-f" cx="50%" cy="72%" r="60%">
            <stop offset="0%" stop-color="#FEF08A"/><stop offset="45%" stop-color="#FB923C"/><stop offset="100%" stop-color="#991B1B"/>
          </radialGradient>
        </defs>
        <rect width="92" height="58" fill="#18201E"/>
        <rect x="14" y="10" width="64" height="36" rx="3" fill="#3F3F46" stroke="#71717A" stroke-width="1"/>
        <path d="M24 46 L24 30 A22 17 0 0 1 68 30 L68 46 Z" fill="url(#m4-f)"/>
        <rect x="34" y="34" width="20" height="9" fill="#1C0C08"/>
        <rect x="54" y="36" width="6" height="7" fill="#1C0C08"/>
        <polygon points="24,46 68,46 84,58 8,58" fill="#111317"/>
        <line x1="46" y1="47" x2="46" y2="57" stroke="#FBBF24" stroke-width="1.6" stroke-dasharray="3 2"/>
      </svg>
    `,
  },
  {
    num: 5,
    lon: -16.6,
    lat: 13.5,
    mapLabel: 'THE GAMBIA',
    labelDx: -10,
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
      <svg viewBox="0 0 92 58" width="92" height="58" xmlns="http://www.w3.org/2000/svg">
        <rect width="92" height="58" fill="#07221B"/>
        <rect x="0" y="48" width="92" height="10" fill="#0B1B15"/>
        <rect x="9" y="27" width="16" height="22" rx="2" fill="#DC2626"/>
        <rect x="30" y="23" width="18" height="26" rx="2" fill="#F59E0B" stroke="#FEF08A" stroke-width="1"/>
        <rect x="53" y="27" width="16" height="22" rx="2" fill="#2563EB"/>
        <rect x="73" y="27" width="14" height="22" rx="2" fill="#16A34A"/>
        <circle cx="39" cy="12" r="5.5" fill="#BAE6FD" stroke="#FFFFFF" stroke-width="1.2"/>
        <line x1="39" y1="18" x2="39" y2="23" stroke="#E0F2FE" stroke-width="1.2" stroke-dasharray="2 1.5"/>
      </svg>
    `,
  },
  {
    num: 6,
    lon: 151.2,
    lat: -33.9,
    mapLabel: 'SYDNEY 41°C',
    labelDx: -10,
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
      <svg viewBox="0 0 92 58" width="92" height="58" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="m6-b" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7C2D12"/><stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
        </defs>
        <rect width="92" height="58" fill="url(#m6-b)"/>
        <circle cx="48" cy="30" r="15" fill="#FEF08A"/>
        <rect x="0" y="46" width="92" height="12" fill="#1F0D09"/>
        <path d="M6 46 Q28 24 50 46" fill="none" stroke="#1F0D09" stroke-width="3.2"/>
        <line x1="10" y1="40" x2="46" y2="40" stroke="#1F0D09" stroke-width="2.2"/>
        <path d="M54 46 Q62 29 72 46 Z" fill="#1F0D09"/>
        <path d="M66 46 Q76 24 88 46 Z" fill="#1F0D09"/>
      </svg>
    `,
  },
  {
    num: 7,
    lon: 77.2,
    lat: 28.6,
    mapLabel: 'INDIA · SPICEJET',
    labelDx: 0,
    labelDy: 36,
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
      <svg viewBox="0 0 92 58" width="92" height="58" xmlns="http://www.w3.org/2000/svg">
        <rect width="92" height="58" fill="#132238"/>
        <rect x="0" y="45" width="92" height="13" fill="#0B111B"/>
        <line x1="6" y1="51" x2="86" y2="51" stroke="#FBBF24" stroke-width="1.6" stroke-dasharray="6 5"/>
        <path d="M16 32 L8 18 L18 18 L28 32 Z" fill="#DC2626"/>
        <path d="M16 31 L74 31 Q83 31 86 36 L16 39 Z" fill="#F1F5F9"/>
        <rect x="18" y="36" width="62" height="2.4" fill="#DC2626"/>
        <rect x="74" y="40" width="14" height="5" fill="#DC2626" stroke="#FEF08A" stroke-width="0.9"/>
      </svg>
    `,
  },
  {
    num: 8,
    lon: -82.4,
    lat: 23.1,
    mapLabel: 'HAVANA',
    labelDx: 10,
    labelDy: 6,
    pinColor: '#0284C7',
    kicker: 'LATIN AMERICA · POLITICS',
    stat: 'HAVANA · MERCOSUR',
    barBg: '#092438',
    accent: '#0284C7',
    headline: ['Leaflets Over Havana; Brazil', 'Warns on Mercosur Rift'],
    summary:
      "Cuba condemns an airspace breach after a plane drops pro-democracy leaflets over Havana; Brazil's Lula warns Mercosur is unraveling over bilateral pacts.",
    miniSvg: `
      <svg viewBox="0 0 92 58" width="92" height="58" xmlns="http://www.w3.org/2000/svg">
        <rect width="92" height="58" fill="#08304B"/>
        <rect x="0" y="46" width="92" height="12" fill="#041D2F"/>
        <polygon points="62,46 66,26 73,26 77,46" fill="#0A1726"/>
        <rect x="64" y="23" width="11" height="4" fill="#FDE047"/>
        <g transform="translate(30, 12) rotate(-10)">
          <path d="M0 4 L18 1 L22 3.5 L18 6 L0 6 Z" fill="#FFFFFF"/>
          <polygon points="7,2 13,-4 16,-4 12,2" fill="#CBD5E1"/>
        </g>
        <g fill="#FFFFFF">
          <rect x="16" y="26" width="6" height="3.8" transform="rotate(-16 16 26)"/>
          <rect x="30" y="31" width="6" height="3.8" transform="rotate(14 30 31)"/>
          <rect x="22" y="38" width="6" height="3.8" transform="rotate(-22 22 38)"/>
          <rect x="42" y="36" width="6" height="3.8" transform="rotate(18 42 36)"/>
        </g>
      </svg>
    `,
  },
  {
    num: 9,
    lon: 161.4,
    lat: 56.6,
    mapLabel: 'SHIVELUCH',
    labelDx: -10,
    labelDy: -8,
    anchor: 'end',
    pinColor: '#D97706',
    kicker: 'EARTH & UN · PACIFIC',
    stat: '10 KM RED ALERT',
    barBg: '#291714',
    accent: '#D97706',
    headline: ['Shiveluch Blasts 10 km Plume;', 'UN Marks World Soil Day'],
    summary:
      "Russia's Shiveluch volcano erupts a 10 km ash column, prompting a Red aviation alert on North Pacific routes; the UN and FAO mark World Soil Day Dec 5.",
    miniSvg: `
      <svg viewBox="0 0 92 58" width="92" height="58" xmlns="http://www.w3.org/2000/svg">
        <rect width="92" height="58" fill="#1E1C2E"/>
        <ellipse cx="46" cy="14" rx="28" ry="8" fill="#A8A29E"/>
        <polygon points="36,36 40,18 52,18 56,36" fill="#78716C"/>
        <circle cx="46" cy="34" r="10" fill="#F97316" fill-opacity="0.8"/>
        <polygon points="14,50 40,32 52,32 78,50" fill="#1C1917"/>
        <rect x="0" y="48" width="92" height="10" fill="#143628"/>
      </svg>
    `,
  },
];

function buildWorldMapSvg() {
  const landPaths = LANDMASSES.map(
    (poly) => `<path d="${polyPath(poly)}" fill="#26404A" stroke="#5E8B94" stroke-width="0.95" stroke-linejoin="round"/>`,
  ).join('\n');

  // Subtle lat/lon graticule
  const graticule = [];
  for (const lat of [-30, 0, 30, 60]) {
    const [, y] = proj(0, lat);
    graticule.push(
      `<line x1="0" y1="${y}" x2="${MAP_W}" y2="${y}" stroke="#38BDF8" stroke-opacity="${lat === 0 ? '0.22' : '0.10'}" stroke-width="${lat === 0 ? '1' : '0.7'}" ${lat === 0 ? 'stroke-dasharray="4 4"' : ''}/>`,
    );
  }
  for (const lon of [-120, -60, 0, 60, 120]) {
    const [x] = proj(lon, 0);
    graticule.push(`<line x1="${x}" y1="0" x2="${x}" y2="${MAP_H}" stroke="#38BDF8" stroke-opacity="0.09" stroke-width="0.7"/>`);
  }

  // Secondary links (Fiji <-> Sydney & Havana <-> Mercosur/Montevideo)
  const [sx, sy] = proj(151.2, -33.9);
  const [fx, fy] = proj(178.4, -18.1);
  const [hx, hy] = proj(-82.4, 23.1);
  const [mx, my] = proj(-56.2, -34.9);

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
        <line x1="${x}" y1="${y}" x2="${lineTargetX}" y2="${lineTargetY}" stroke="${s.pinColor}" stroke-opacity="0.78" stroke-width="1.2"/>
        <circle cx="${x}" cy="${y}" r="13" fill="${s.pinColor}" fill-opacity="0.24"/>
        <circle cx="${x}" cy="${y}" r="8.2" fill="${s.pinColor}" stroke="#FFFFFF" stroke-width="1.5"/>
        <text x="${x}" y="${y + 3.4}" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="10.8" font-weight="800">${s.num}</text>
        <rect x="${bx}" y="${ly - 10.5}" width="${boxW}" height="16.5" rx="2.5" fill="#05111E" fill-opacity="0.94" stroke="${s.pinColor}" stroke-width="1.15"/>
        <text x="${bx + boxW / 2}" y="${ly + 1.5}" text-anchor="middle" fill="#F8FAFC" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.2" font-weight="800" letter-spacing="0.6">${s.mapLabel}</text>
      </g>
    `;
  }).join('\n');

  return `
    <svg viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="ocean-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#071526"/>
          <stop offset="52%" stop-color="#0C223A"/>
          <stop offset="100%" stop-color="#061322"/>
        </linearGradient>
      </defs>
      <rect width="${MAP_W}" height="${MAP_H}" fill="url(#ocean-bg)"/>
      ${graticule.join('\n')}
      ${landPaths}
      <!-- Regional companion arcs (Sydney-Fiji & Havana-Mercosur) -->
      <path d="M${sx},${sy} Q${(sx + fx) / 2},${Math.min(sy, fy) - 18} ${fx},${fy}" fill="none" stroke="#38BDF8" stroke-width="1.4" stroke-dasharray="3 3" stroke-opacity="0.8"/>
      <circle cx="${fx}" cy="${fy}" r="4.2" fill="#38BDF8" stroke="#FFFFFF" stroke-width="1"/>
      <text x="${fx - 6}" y="${fy - 7}" text-anchor="end" fill="#BAE6FD" font-family="Barlow Condensed, Inter, sans-serif" font-size="9.5" font-weight="800">FIJI $4M</text>
      <path d="M${hx},${hy} Q${(hx + mx) / 2 - 26},${(hy + my) / 2} ${mx},${my}" fill="none" stroke="#FBBF24" stroke-width="1.3" stroke-dasharray="3 3" stroke-opacity="0.72"/>
      <circle cx="${mx}" cy="${my}" r="4.2" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1"/>
      <text x="${mx + 8}" y="${my + 3}" fill="#FDE68A" font-family="Barlow Condensed, Inter, sans-serif" font-size="9.5" font-weight="800">MERCOSUR</text>
      <!-- All 9 primary event pins -->
      ${pins}
      <!-- Crisp map legend pill -->
      <rect x="10" y="${MAP_H - 24}" width="290" height="17" rx="2.5" fill="#04101D" fill-opacity="0.9" stroke="#38BDF8" stroke-opacity="0.4" stroke-width="0.9"/>
      <text x="155" y="${MAP_H - 12.2}" text-anchor="middle" fill="#BAE6FD" font-family="Barlow Condensed, Inter, sans-serif" font-size="10.5" font-weight="800" letter-spacing="0.9">9 VERIFIED GLOBAL FLASHPOINTS · ALL 6 INHABITED CONTINENTS</text>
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
      flex: 0 0 286px;
      width: 988px;
      height: 286px;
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
      padding: 5px 8px 5px 8px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .card:nth-child(3n+1) { padding-left: 0; }
    .card:nth-child(3n) { padding-right: 0; }
    .card.border-right { border-right: 1px solid #D4CBB7; }
    .card.border-bottom { border-bottom: 1px solid #D4CBB7; }
    .card:nth-child(n+4) { padding-top: 7px; }
    .card-banner {
      height: 58px;
      border-radius: 4px;
      overflow: hidden;
      display: flex;
      align-items: stretch;
      flex: 0 0 58px;
      border: 1px solid rgba(15, 23, 42, 0.25);
    }
    .mini-art {
      width: 92px;
      height: 58px;
      flex: 0 0 92px;
      border-right: 1px solid rgba(255, 255, 255, 0.14);
    }
    .mini-art svg { width: 100%; height: 100%; display: block; }
    .banner-info {
      flex: 1;
      padding: 6px 8px;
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
      font-size: 8.4px;
      font-weight: 800;
      letter-spacing: 0.55px;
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
      letter-spacing: 0.6px;
      color: #FFFFFF;
      line-height: 1.05;
    }
    .headline {
      margin-top: 6px;
      font-family: 'Playfair Display', 'DejaVu Serif', Georgia, serif;
      font-size: 17.5px;
      font-weight: 800;
      font-variant-numeric: lining-nums;
      line-height: 1.15;
      color: #0F172A;
      letter-spacing: -0.15px;
    }
    .summary {
      margin-top: 4px;
      font-family: 'Inter', 'DejaVu Sans', sans-serif;
      font-size: 11.9px;
      font-weight: 500;
      line-height: 1.33;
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
