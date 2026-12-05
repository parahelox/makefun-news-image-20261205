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

const PANELS = [
  {
    id: 'middle-east',
    kicker: 'MIDDLE EAST · GULF & ISRAEL',
    dot: '#DC2626',
    headline: ['U.S. F-16 Down Near Hormuz;', 'Israel Coalition Deadline Looms'],
    summary:
      "A U.S. F-16 goes down near the Strait of Hormuz; the pilot ejects and is rescued by a drone boat as the cause is probed. Israel's Gadi Eisenkot faces a Dec 6 coalition deadline.",
    svg: `
      <svg viewBox="0 0 314 134" width="314" height="134" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="me-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#071529"/>
            <stop offset="58%" stop-color="#112E52"/>
            <stop offset="100%" stop-color="#0B223D"/>
          </linearGradient>
          <linearGradient id="me-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0D3559"/>
            <stop offset="100%" stop-color="#05172B"/>
          </linearGradient>
          <linearGradient id="me-beam" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.62"/>
            <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.02"/>
          </linearGradient>
          <radialGradient id="me-flare" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FEF08A" stop-opacity="0.95"/>
            <stop offset="48%" stop-color="#F97316" stop-opacity="0.58"/>
            <stop offset="100%" stop-color="#F97316" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="314" height="134" fill="url(#me-sky)"/>
        <!-- Subtle radar grid -->
        <circle cx="157" cy="96" r="46" fill="none" stroke="#38BDF8" stroke-opacity="0.16" stroke-width="1"/>
        <circle cx="157" cy="96" r="82" fill="none" stroke="#38BDF8" stroke-opacity="0.13" stroke-width="1" stroke-dasharray="3 4"/>
        <circle cx="157" cy="96" r="118" fill="none" stroke="#38BDF8" stroke-opacity="0.09" stroke-width="1"/>
        <!-- Distant Hormuz headlands -->
        <path d="M0 94 L42 84 L80 91 L108 94 L0 94 Z" fill="#153254"/>
        <path d="M214 94 L244 82 L284 88 L314 79 L314 94 Z" fill="#153254"/>
        <!-- Water surface -->
        <rect x="0" y="94" width="314" height="40" fill="url(#me-sea)"/>
        <path d="M0 103 Q28 99 56 103 T112 103 T168 103 T224 103 T280 103 T314 103" fill="none" stroke="#38BDF8" stroke-opacity="0.26" stroke-width="1.2"/>
        <path d="M0 116 Q32 112 64 116 T128 116 T192 116 T256 116 T314 116" fill="none" stroke="#38BDF8" stroke-opacity="0.18" stroke-width="1"/>
        <!-- Downed jet distant trajectory & splash flare -->
        <path d="M26 42 Q58 58 84 88" fill="none" stroke="#FB923C" stroke-width="1.8" stroke-dasharray="4 3" stroke-opacity="0.75"/>
        <circle cx="86" cy="90" r="15" fill="url(#me-flare)"/>
        <!-- Rescue searchlight beam from autonomous drone boat -->
        <polygon points="104,104 166,44 200,62 114,108" fill="url(#me-beam)"/>
        <!-- Parachute canopy & pilot -->
        <g transform="translate(154, 44)">
          <path d="M0 15 A20 17 0 0 1 40 15 Z" fill="#F8FAFC"/>
          <path d="M9 15 A20 17 0 0 1 20 0 A20 17 0 0 1 31 15 Z" fill="#EF4444"/>
          <line x1="2" y1="15" x2="20" y2="38" stroke="#E2E8F0" stroke-width="1"/>
          <line x1="13" y1="15" x2="20" y2="38" stroke="#E2E8F0" stroke-width="1"/>
          <line x1="27" y1="15" x2="20" y2="38" stroke="#E2E8F0" stroke-width="1"/>
          <line x1="38" y1="15" x2="20" y2="38" stroke="#E2E8F0" stroke-width="1"/>
          <circle cx="20" cy="40" r="3" fill="#FDE047"/>
          <rect x="17" y="43" width="6" height="6.5" rx="1.5" fill="#F97316"/>
        </g>
        <!-- Unmanned drone rescue boat (USV) -->
        <g transform="translate(60, 96)">
          <path d="M0 12 L10 5 L46 5 L60 12 L51 17 L6 17 Z" fill="#F1F5F9"/>
          <path d="M13 5 L23 0 L37 0 L42 5 Z" fill="#334155"/>
          <line x1="30" y1="0" x2="30" y2="-8" stroke="#94A3B8" stroke-width="1.4"/>
          <circle cx="30" cy="-9" r="2.2" fill="#38BDF8"/>
          <path d="M-26 17 Q-10 13 8 17" fill="none" stroke="#E0F2FE" stroke-width="2.2" stroke-opacity="0.82"/>
          <path d="M-16 20 Q-2 18 16 20" fill="none" stroke="#7DD3FC" stroke-width="1.4" stroke-opacity="0.55"/>
        </g>
        <!-- Badges -->
        <rect x="10" y="9" width="114" height="20" rx="3" fill="#B91C1C"/>
        <text x="67" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.8" font-weight="800" letter-spacing="0.8">STRAIT OF HORMUZ</text>
        <rect x="184" y="9" width="120" height="23" rx="3" fill="#071324" fill-opacity="0.92" stroke="#F59E0B" stroke-width="1.5"/>
        <text x="244" y="24.5" text-anchor="middle" fill="#FDE68A" font-family="Barlow Condensed, Inter, sans-serif" font-size="13" font-weight="800" letter-spacing="0.7">F-16 PILOT RESCUED</text>
        <rect x="178" y="109" width="126" height="18" rx="2.5" fill="#071526" fill-opacity="0.92" stroke="#38BDF8" stroke-opacity="0.55" stroke-width="1.1"/>
        <text x="241" y="121.5" text-anchor="middle" fill="#BAE6FD" font-family="Barlow Condensed, Inter, sans-serif" font-size="10.8" font-weight="800" letter-spacing="0.6">ISRAEL MANDATE · DEC 6</text>
      </svg>
    `,
  },
  {
    id: 'north-america',
    kicker: 'NORTH AMERICA · JUSTICE & MILITARY',
    dot: '#1D4ED8',
    headline: ['Fort Hood Firing Squad', 'Cleared for Dec 5 Execution'],
    summary:
      'After the U.S. Supreme Court denies an ACLU stay, former Maj. Nidal Hasan is set for a firing squad at Fort Hood—the first U.S. military execution since 1961.',
    svg: `
      <svg viewBox="0 0 314 134" width="314" height="134" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="na-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#111C33"/>
            <stop offset="56%" stop-color="#20263D"/>
            <stop offset="100%" stop-color="#321624"/>
          </linearGradient>
          <linearGradient id="na-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="100%" stop-color="#D97706"/>
          </linearGradient>
        </defs>
        <rect width="314" height="134" fill="url(#na-bg)"/>
        <!-- Subtle vertical divider -->
        <line x1="164" y1="36" x2="164" y2="124" stroke="#F8FAFC" stroke-opacity="0.16" stroke-width="1" stroke-dasharray="3 3"/>
        <!-- Left: U.S. Supreme Court pediment & columns -->
        <g transform="translate(18, 52)">
          <polygon points="0,24 64,0 128,24" fill="#334155" stroke="#94A3B8" stroke-width="1.2"/>
          <polygon points="14,22 64,5 114,22" fill="#1E293B"/>
          <rect x="4" y="24" width="120" height="6" fill="#475569"/>
          <rect x="13" y="30" width="9" height="40" fill="#CBD5E1" fill-opacity="0.78"/>
          <rect x="35" y="30" width="9" height="40" fill="#CBD5E1" fill-opacity="0.78"/>
          <rect x="59.5" y="30" width="9" height="40" fill="#CBD5E1" fill-opacity="0.78"/>
          <rect x="84" y="30" width="9" height="40" fill="#CBD5E1" fill-opacity="0.78"/>
          <rect x="106" y="30" width="9" height="40" fill="#CBD5E1" fill-opacity="0.78"/>
          <rect x="0" y="70" width="128" height="5.5" fill="#64748B"/>
          <rect x="-5" y="75.5" width="138" height="6" fill="#475569"/>
          <!-- Dark crest behind Scales of Justice for crisp readability -->
          <circle cx="64" cy="48" r="21" fill="#0F172A" fill-opacity="0.88" stroke="#F59E0B" stroke-width="1.3"/>
          <line x1="64" y1="34" x2="64" y2="60" stroke="url(#na-gold)" stroke-width="2.2"/>
          <line x1="48" y1="41" x2="80" y2="41" stroke="url(#na-gold)" stroke-width="2"/>
          <circle cx="64" cy="33" r="2.6" fill="#FEF08A"/>
          <path d="M48 41 L43 51 L53 51 Z" fill="none" stroke="#FBBF24" stroke-width="1.2"/>
          <path d="M42 51 Q48 56 54 51 Z" fill="#F59E0B"/>
          <path d="M80 41 L75 51 L85 51 Z" fill="none" stroke="#FBBF24" stroke-width="1.2"/>
          <path d="M74 51 Q80 56 86 51 Z" fill="#F59E0B"/>
        </g>
        <!-- Right: Military star seal + precision time pill -->
        <g transform="translate(240, 82)">
          <circle cx="0" cy="0" r="26" fill="#1A0E16" stroke="#EF4444" stroke-width="1.8"/>
          <circle cx="0" cy="0" r="21" fill="none" stroke="#FCA5A5" stroke-opacity="0.38" stroke-width="1" stroke-dasharray="2 3"/>
          <polygon points="0,-16 4,-4.5 16,-4.5 6,2.5 9.5,14 0,7 -9.5,14 -6,2.5 -16,-4.5 -4,-4.5" fill="#F59E0B"/>
        </g>
        <rect x="192" y="111" width="96" height="16" rx="2.5" fill="#2A0E16" stroke="#F87171" stroke-width="1"/>
        <text x="240" y="122.5" text-anchor="middle" fill="#FECACA" font-family="Barlow Condensed, Inter, sans-serif" font-size="10.8" font-weight="800" letter-spacing="0.8">SET: 1:00 PM CST</text>
        <!-- Top Badges -->
        <rect x="10" y="9" width="112" height="20" rx="3" fill="#1E40AF"/>
        <text x="66" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.8" font-weight="800" letter-spacing="0.8">FORT HOOD, TEXAS</text>
        <rect x="176" y="9" width="128" height="36" rx="3" fill="#140C14" fill-opacity="0.94" stroke="#EF4444" stroke-width="1.5"/>
        <text x="240" y="27" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="17" font-weight="800" letter-spacing="0.6">FIRST IN 65 YRS</text>
        <text x="240" y="40" text-anchor="middle" fill="#FCA5A5" font-family="Inter, sans-serif" font-size="8.6" font-weight="700" letter-spacing="0.7">SCOTUS DENIES STAY</text>
      </svg>
    `,
  },
  {
    id: 'europe',
    kicker: 'EUROPE · WAR & DIPLOMACY',
    dot: '#C2410C',
    headline: ['Kyiv Hit Overnight; Allies', 'Press Moscow on Peace Talks'],
    summary:
      "Overnight Russian ballistic strikes hit Kyiv's Dniprovskyi district, killing at least 2 and wounding 12. E5, EU, NATO and U.S. envoys urge Russia to set a date for peace talks.",
    svg: `
      <svg viewBox="0 0 314 134" width="314" height="134" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="eu-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#09132B"/>
            <stop offset="65%" stop-color="#192A54"/>
            <stop offset="100%" stop-color="#251F3A"/>
          </linearGradient>
          <radialGradient id="eu-burst" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="38%" stop-color="#F97316" stop-opacity="0.88"/>
            <stop offset="100%" stop-color="#DC2626" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="314" height="134" fill="url(#eu-sky)"/>
        <!-- Air defense radar dome arcs -->
        <path d="M24 128 A120 120 0 0 1 258 128" fill="none" stroke="#60A5FA" stroke-opacity="0.24" stroke-width="1.2" stroke-dasharray="4 4"/>
        <path d="M58 128 A86 86 0 0 1 224 128" fill="none" stroke="#60A5FA" stroke-opacity="0.18" stroke-width="1"/>
        <!-- Incoming missile arcs -->
        <path d="M294 28 Q216 42 132 62" fill="none" stroke="#FB7185" stroke-width="2.1" stroke-dasharray="5 3"/>
        <path d="M276 50 Q210 64 152 88" fill="none" stroke="#F87171" stroke-width="1.7" stroke-opacity="0.8"/>
        <!-- Intercept burst -->
        <circle cx="130" cy="63" r="23" fill="url(#eu-burst)"/>
        <polygon points="130,48 133,59 145,63 133,67 130,78 127,67 115,63 127,59" fill="#FEF9C3"/>
        <!-- Kyiv skyline silhouettes -->
        <g fill="#0A101E">
          <rect x="0" y="106" width="314" height="28"/>
          <rect x="14" y="88" width="24" height="24"/>
          <rect x="44" y="79" width="28" height="33"/>
          <rect x="78" y="92" width="20" height="20"/>
          <!-- Dome church silhouette -->
          <path d="M110 106 L110 88 Q120 75 130 88 L130 106 Z"/>
          <line x1="120" y1="73" x2="120" y2="80" stroke="#FBBF24" stroke-width="1.5"/>
          <!-- Residential blocks in Dniprovskyi -->
          <rect x="140" y="84" width="26" height="28"/>
          <rect x="172" y="91" width="22" height="21"/>
          <rect x="200" y="82" width="30" height="30"/>
          <rect x="238" y="93" width="24" height="19"/>
          <rect x="268" y="86" width="34" height="26"/>
        </g>
        <!-- Warm lit apartment windows -->
        <g fill="#FDE68A" fill-opacity="0.7">
          <rect x="49" y="85" width="4" height="4"/><rect x="57" y="85" width="4" height="4"/>
          <rect x="49" y="94" width="4" height="4"/><rect x="63" y="94" width="4" height="4"/>
          <rect x="146" y="90" width="4" height="4"/><rect x="155" y="96" width="4" height="4"/>
          <rect x="206" y="88" width="4" height="4"/><rect x="216" y="88" width="4" height="4"/>
        </g>
        <!-- Impact glow at building -->
        <circle cx="152" cy="88" r="11" fill="url(#eu-burst)"/>
        <!-- Top Badges -->
        <rect x="10" y="9" width="102" height="20" rx="3" fill="#B91C1C"/>
        <text x="61" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.8" font-weight="800" letter-spacing="0.8">KYIV OVERNIGHT</text>
        <rect x="172" y="9" width="132" height="35" rx="3" fill="#0B1325" fill-opacity="0.94" stroke="#F59E0B" stroke-width="1.5"/>
        <text x="238" y="26.5" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="16" font-weight="800" letter-spacing="0.6">2 KILLED · 12 HURT</text>
        <text x="238" y="39" text-anchor="middle" fill="#FDE68A" font-family="Inter, sans-serif" font-size="8.4" font-weight="700" letter-spacing="0.6">DNIPROVSKYI DISTRICT</text>
        <!-- Diplomatic alignment chip -->
        <rect x="166" y="108" width="138" height="18" rx="2.5" fill="#0F172A" fill-opacity="0.94" stroke="#60A5FA" stroke-width="1.2"/>
        <text x="235" y="121" text-anchor="middle" fill="#DBEAFE" font-family="Barlow Condensed, Inter, sans-serif" font-size="11" font-weight="800" letter-spacing="0.8">E5 · EU · NATO · US CALL</text>
      </svg>
    `,
  },
  {
    id: 'east-asia',
    kicker: 'EAST ASIA · DISASTER',
    dot: '#EA580C',
    headline: ['Fujian Expressway Tunnel', 'Truck Fire Kills 22 in China'],
    summary:
      "State media confirm 22 dead and 4 hospitalized after a truck catches fire inside Ningde's Jikeng Tunnel on China's Shenhai Expressway, trapping vehicles.",
    svg: `
      <svg viewBox="0 0 314 134" width="314" height="134" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="ea-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#141B22"/>
            <stop offset="100%" stop-color="#29211B"/>
          </linearGradient>
          <radialGradient id="ea-fire" cx="50%" cy="72%" r="58%">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="35%" stop-color="#FB923C"/>
            <stop offset="72%" stop-color="#DC2626" stop-opacity="0.85"/>
            <stop offset="100%" stop-color="#1C1917" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="ea-road" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#292524"/>
            <stop offset="100%" stop-color="#111317"/>
          </linearGradient>
        </defs>
        <rect width="314" height="134" fill="url(#ea-sky)"/>
        <!-- Fujian mountain silhouette -->
        <path d="M0 108 L0 50 L46 28 L104 42 L152 24 L208 42 L268 30 L314 50 L314 108 Z" fill="#1E2C28"/>
        <path d="M0 108 L0 66 L64 46 L150 40 L244 52 L314 68 L314 108 Z" fill="#15211E"/>
        <!-- Concrete tunnel facade (shifted slightly left for clean 22 DEAD badge separation) -->
        <rect x="64" y="48" width="144" height="62" rx="4" fill="#3F3F46" stroke="#71717A" stroke-width="1.2"/>
        <!-- Tunnel portal arch -->
        <path d="M84 110 L84 82 A52 34 0 0 1 188 82 L188 110 Z" fill="#0C0A09"/>
        <path d="M84 110 L84 82 A52 34 0 0 1 188 82 L188 110 Z" fill="url(#ea-fire)"/>
        <!-- Silhouetted burning semi-trailer truck inside tunnel glow -->
        <g fill="#1C0C08" fill-opacity="0.88">
          <rect x="111" y="88" width="44" height="17" rx="1.5"/>
          <path d="M155 92 L166 92 L169 98 L169 105 L155 105 Z"/>
          <circle cx="119" cy="106" r="3.2"/>
          <circle cx="147" cy="106" r="3.2"/>
          <circle cx="163" cy="106" r="3.2"/>
        </g>
        <!-- Smoke rising cleanly from portal arch sides -->
        <g fill="#78716C" fill-opacity="0.38">
          <circle cx="122" cy="74" r="10"/>
          <circle cx="144" cy="70" r="12"/>
          <circle cx="158" cy="76" r="9"/>
        </g>
        <!-- Express highway apron -->
        <polygon points="84,110 188,110 246,134 26,134" fill="url(#ea-road)"/>
        <line x1="136" y1="112" x2="136" y2="132" stroke="#FBBF24" stroke-width="2" stroke-dasharray="5 4"/>
        <!-- Emergency responder flashing beacons -->
        <circle cx="46" cy="118" r="11" fill="#EF4444" fill-opacity="0.36"/>
        <circle cx="46" cy="118" r="3.8" fill="#EF4444"/>
        <circle cx="242" cy="118" r="11" fill="#3B82F6" fill-opacity="0.38"/>
        <circle cx="242" cy="118" r="3.8" fill="#60A5FA"/>
        <!-- Tunnel nameplate cleanly on concrete lintel -->
        <rect x="94" y="52" width="84" height="12" rx="2" fill="#18181B" stroke="#A1A1AA" stroke-width="0.8"/>
        <text x="136" y="61" text-anchor="middle" fill="#F4F4F5" font-family="Barlow Condensed, Inter, sans-serif" font-size="8.8" font-weight="800" letter-spacing="0.8">JIKENG TUNNEL</text>
        <!-- Top Badges -->
        <rect x="10" y="9" width="102" height="20" rx="3" fill="#0F766E"/>
        <text x="61" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.8" font-weight="800" letter-spacing="0.8">NINGDE, FUJIAN</text>
        <rect x="202" y="9" width="102" height="40" rx="3" fill="#1A0B0B" fill-opacity="0.95" stroke="#EF4444" stroke-width="1.6"/>
        <text x="253" y="31" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="22.5" font-weight="800" letter-spacing="0.6">22 DEAD</text>
        <text x="253" y="44" text-anchor="middle" fill="#FCA5A5" font-family="Inter, sans-serif" font-size="8.5" font-weight="700" letter-spacing="0.5">4 HOSPITALIZED</text>
      </svg>
    `,
  },
  {
    id: 'africa',
    kicker: 'AFRICA · ELECTIONS',
    dot: '#15803D',
    headline: ['Gambians Vote With Marbles', 'as Barrow Seeks Third Term'],
    summary:
      'Polls open Dec 5 in The Gambia; incumbent Adama Barrow faces six rivals—including Ousainou Darboe and Talib Bensouda—monitored by ECOWAS and AU observers.',
    svg: `
      <svg viewBox="0 0 314 134" width="314" height="134" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="af-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#07221B"/>
            <stop offset="65%" stop-color="#10382E"/>
            <stop offset="100%" stop-color="#1B2A1E"/>
          </linearGradient>
          <radialGradient id="af-marble" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="45%" stop-color="#BAE6FD"/>
            <stop offset="100%" stop-color="#0284C7"/>
          </radialGradient>
        </defs>
        <rect width="314" height="134" fill="url(#af-bg)"/>
        <!-- Subtle Gambia river motif line -->
        <path d="M0 112 Q62 104 118 112 T236 110 T314 114" fill="none" stroke="#34D399" stroke-opacity="0.18" stroke-width="6"/>
        <!-- Ground line -->
        <rect x="0" y="114" width="314" height="20" fill="#0B1E18"/>
        <!-- Four iconic Gambian marble ballot drums -->
        <g transform="translate(32, 68)">
          <rect x="0" y="6" width="44" height="44" rx="3" fill="#B91C1C" stroke="#FCA5A5" stroke-width="1"/>
          <ellipse cx="22" cy="6" rx="22" ry="5" fill="#DC2626" stroke="#FCA5A5" stroke-width="0.9"/>
          <rect x="17" y="-2" width="10" height="8" rx="1" fill="#7F1D1D"/>
          <rect x="8" y="19" width="28" height="14" rx="2" fill="#FEF2F2" fill-opacity="0.92"/>
        </g>
        <g transform="translate(94, 62)">
          <rect x="0" y="6" width="48" height="50" rx="3" fill="#D97706" stroke="#FDE68A" stroke-width="1.3"/>
          <ellipse cx="24" cy="6" rx="24" ry="5.5" fill="#F59E0B" stroke="#FEF08A" stroke-width="1"/>
          <rect x="18" y="-3" width="12" height="9" rx="1.5" fill="#92400E" stroke="#FDE68A" stroke-width="0.8"/>
          <rect x="9" y="21" width="30" height="15" rx="2" fill="#FFFBEB" fill-opacity="0.95"/>
          <circle cx="24" cy="28.5" r="4" fill="#D97706"/>
        </g>
        <g transform="translate(160, 68)">
          <rect x="0" y="6" width="44" height="44" rx="3" fill="#1D4ED8" stroke="#93C5FD" stroke-width="1"/>
          <ellipse cx="22" cy="6" rx="22" ry="5" fill="#2563EB" stroke="#93C5FD" stroke-width="0.9"/>
          <rect x="17" y="-2" width="10" height="8" rx="1" fill="#1E3A8A"/>
          <rect x="8" y="19" width="28" height="14" rx="2" fill="#EFF6FF" fill-opacity="0.92"/>
        </g>
        <g transform="translate(222, 68)">
          <rect x="0" y="6" width="44" height="44" rx="3" fill="#15803D" stroke="#86EFAC" stroke-width="1"/>
          <ellipse cx="22" cy="6" rx="22" ry="5" fill="#16A34A" stroke="#86EFAC" stroke-width="0.9"/>
          <rect x="17" y="-2" width="10" height="8" rx="1" fill="#14532D"/>
          <rect x="8" y="19" width="28" height="14" rx="2" fill="#F0FDF4" fill-opacity="0.92"/>
        </g>
        <!-- Luminous glass marble dropping into center-left drum -->
        <line x1="118" y1="33" x2="118" y2="52" stroke="#E0F2FE" stroke-width="1.6" stroke-dasharray="3 2"/>
        <circle cx="118" cy="43" r="8.8" fill="url(#af-marble)" stroke="#FFFFFF" stroke-width="1.3"/>
        <!-- Top Badges -->
        <rect x="10" y="9" width="114" height="20" rx="3" fill="#15803D"/>
        <text x="67" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.8" font-weight="800" letter-spacing="0.8">THE GAMBIA · DEC 5</text>
        <rect x="178" y="9" width="126" height="36" rx="3" fill="#071C16" fill-opacity="0.94" stroke="#F59E0B" stroke-width="1.5"/>
        <text x="241" y="27" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="17.5" font-weight="800" letter-spacing="0.7">7 CANDIDATES</text>
        <text x="241" y="40" text-anchor="middle" fill="#A7F3D0" font-family="Inter, sans-serif" font-size="8.4" font-weight="700" letter-spacing="0.6">MARBLE VOTE · ECOWAS</text>
      </svg>
    `,
  },
  {
    id: 'oceania',
    kicker: 'OCEANIA · CLIMATE & AID',
    dot: '#D97706',
    headline: ['Australia Pledges FJD $4M', 'for Fiji; Sydney Tops 41°C'],
    summary:
      "In Suva on Dec 5, Australia pledges FJD $4M in water and farm aid for Fiji's El Niño drought emergency, while western Sydney tops 41°C under summer fire bans.",
    svg: `
      <svg viewBox="0 0 314 134" width="314" height="134" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="oc-left" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#082F3B"/>
            <stop offset="100%" stop-color="#0F5263"/>
          </linearGradient>
          <linearGradient id="oc-right" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6B1D1A"/>
            <stop offset="52%" stop-color="#C2410C"/>
            <stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
          <radialGradient id="oc-sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FEF9C3"/>
            <stop offset="68%" stop-color="#FDE047"/>
            <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <!-- Left half: Fiji drought aid -->
        <rect x="0" y="0" width="144" height="134" fill="url(#oc-left)"/>
        <!-- Stylized Fiji islands clearly above bottom label -->
        <path d="M22 92 Q40 79 62 84 Q72 91 64 100 Q44 104 22 92 Z" fill="#15803D" stroke="#86EFAC" stroke-width="1"/>
        <path d="M80 78 Q98 68 118 74 Q115 84 96 86 Z" fill="#15803D" stroke="#86EFAC" stroke-width="0.9"/>
        <!-- Water relief droplet -->
        <path d="M72 40 C72 40 55 61 55 72 A17 17 0 0 0 89 72 C89 61 72 40 72 40 Z" fill="#38BDF8" fill-opacity="0.94" stroke="#E0F2FE" stroke-width="1.4"/>
        <path d="M66 72 A6 6 0 0 0 72 78" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="12" y="109" width="120" height="18" rx="2.5" fill="#05212A" fill-opacity="0.94" stroke="#38BDF8" stroke-width="1.1"/>
        <text x="72" y="122" text-anchor="middle" fill="#E0F2FE" font-family="Barlow Condensed, Inter, sans-serif" font-size="12.2" font-weight="800" letter-spacing="0.7">FJD $4M WATER AID</text>
        <!-- Right half: Sydney 41°C heatwave -->
        <rect x="144" y="0" width="170" height="134" fill="url(#oc-right)"/>
        <line x1="144" y1="0" x2="144" y2="134" stroke="#FFFBEB" stroke-opacity="0.38" stroke-width="1.4"/>
        <!-- Blazing Australian summer sun -->
        <circle cx="216" cy="76" r="36" fill="url(#oc-sun)"/>
        <circle cx="216" cy="76" r="22" fill="#FEF08A"/>
        <!-- Sydney Harbour Bridge & Opera House silhouettes -->
        <g fill="#1F0D09">
          <rect x="144" y="112" width="170" height="22"/>
          <path d="M148 112 Q184 74 220 112" fill="none" stroke="#1F0D09" stroke-width="4.4"/>
          <line x1="152" y1="103" x2="216" y2="103" stroke="#1F0D09" stroke-width="3.2"/>
          <rect x="148" y="90" width="7" height="22"/>
          <rect x="213" y="90" width="7" height="22"/>
          <!-- Crisp Opera House sails with bright rim highlight -->
          <path d="M228 112 Q240 83 255 112 Z" stroke="#FDE68A" stroke-opacity="0.55" stroke-width="1"/>
          <path d="M246 112 Q262 74 281 112 Z" stroke="#FDE68A" stroke-opacity="0.65" stroke-width="1"/>
          <path d="M273 112 Q287 86 304 112 Z" stroke="#FDE68A" stroke-opacity="0.55" stroke-width="1"/>
        </g>
        <!-- Top Badges -->
        <rect x="10" y="9" width="124" height="20" rx="3" fill="#0E7490"/>
        <text x="72" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.4" font-weight="800" letter-spacing="0.7">FIJI EL NIÑO DROUGHT</text>
        <rect x="216" y="9" width="88" height="40" rx="3" fill="#2A0A0A" fill-opacity="0.95" stroke="#FBBF24" stroke-width="1.5"/>
        <text x="260" y="31" text-anchor="middle" fill="#FEF08A" font-family="Barlow Condensed, Inter, sans-serif" font-size="22.5" font-weight="800" letter-spacing="0.5">41°C+</text>
        <text x="260" y="43" text-anchor="middle" fill="#FED7AA" font-family="Inter, sans-serif" font-size="8.5" font-weight="700" letter-spacing="0.6">SYDNEY HEAT</text>
      </svg>
    `,
  },
  {
    id: 'south-asia',
    kicker: 'SOUTH ASIA · AVIATION',
    dot: '#BE123C',
    headline: ['SpiceJet Grounds Scheduled', 'Flights Through Dec 10'],
    summary:
      'Indian budget airline SpiceJet halts all scheduled flights Dec 5–10 amid fuel dues, a shrunk fleet and a $114M UK court ruling, stranding travelers across hubs.',
    svg: `
      <svg viewBox="0 0 314 134" width="314" height="134" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="sa-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#101B2E"/>
            <stop offset="68%" stop-color="#1F334F"/>
            <stop offset="100%" stop-color="#28283B"/>
          </linearGradient>
        </defs>
        <rect width="314" height="134" fill="url(#sa-sky)"/>
        <!-- Airport control tower silhouette -->
        <g fill="#0C1423" transform="translate(22, 44)">
          <rect x="10" y="24" width="12" height="42"/>
          <polygon points="4,14 28,14 24,24 8,24"/>
          <rect x="6" y="16" width="20" height="4" fill="#38BDF8" fill-opacity="0.62"/>
          <line x1="16" y1="0" x2="16" y2="14" stroke="#94A3B8" stroke-width="1.3"/>
          <circle cx="16" cy="0" r="2.2" fill="#EF4444"/>
        </g>
        <!-- Runway tarmac -->
        <rect x="0" y="106" width="314" height="28" fill="#0B111B"/>
        <line x1="0" y1="106" x2="314" y2="106" stroke="#64748B" stroke-width="1.2"/>
        <line x1="14" y1="120" x2="300" y2="120" stroke="#FBBF24" stroke-width="2" stroke-dasharray="14 10" stroke-opacity="0.72"/>
        <!-- Grounded commercial jet side profile -->
        <g transform="translate(66, 60)">
          <path d="M18 22 L4 2 L24 2 L42 22 Z" fill="#DC2626"/>
          <path d="M18 22 L148 22 Q168 22 178 30 Q180 34 172 36 L22 36 L14 28 Z" fill="#F1F5F9"/>
          <rect x="24" y="31" width="144" height="3.5" fill="#DC2626"/>
          <path d="M156 24 L167 24 L171 28 L156 28 Z" fill="#0F172A"/>
          <g fill="#334155">
            <rect x="44" y="25" width="4" height="3.5" rx="0.8"/>
            <rect x="53" y="25" width="4" height="3.5" rx="0.8"/>
            <rect x="62" y="25" width="4" height="3.5" rx="0.8"/>
            <rect x="71" y="25" width="4" height="3.5" rx="0.8"/>
            <rect x="80" y="25" width="4" height="3.5" rx="0.8"/>
            <rect x="89" y="25" width="4" height="3.5" rx="0.8"/>
            <rect x="98" y="25" width="4" height="3.5" rx="0.8"/>
            <rect x="107" y="25" width="4" height="3.5" rx="0.8"/>
            <rect x="116" y="25" width="4" height="3.5" rx="0.8"/>
            <rect x="125" y="25" width="4" height="3.5" rx="0.8"/>
            <rect x="134" y="25" width="4" height="3.5" rx="0.8"/>
          </g>
          <path d="M78 33 L118 33 L106 39 L70 39 Z" fill="#CBD5E1"/>
          <rect x="84" y="36" width="22" height="7" rx="3" fill="#94A3B8"/>
          <line x1="154" y1="36" x2="154" y2="45" stroke="#94A3B8" stroke-width="2"/>
          <circle cx="154" cy="45" r="3" fill="#1E293B" stroke="#CBD5E1" stroke-width="1"/>
          <line x1="96" y1="39" x2="96" y2="45" stroke="#94A3B8" stroke-width="2"/>
          <circle cx="96" cy="45" r="3" fill="#1E293B" stroke="#CBD5E1" stroke-width="1"/>
          <polygon points="146,47 151,43 151,47" fill="#EF4444"/>
          <polygon points="162,47 157,43 157,47" fill="#EF4444"/>
        </g>
        <!-- Crisp runway barricade & "GROUNDED" indicator -->
        <g transform="translate(254, 93)">
          <rect x="0" y="0" width="38" height="8" rx="1.5" fill="#DC2626" stroke="#FEF08A" stroke-width="1"/>
          <line x1="6" y1="0" x2="12" y2="8" stroke="#FEF08A" stroke-width="2.5"/>
          <line x1="18" y1="0" x2="24" y2="8" stroke="#FEF08A" stroke-width="2.5"/>
          <line x1="30" y1="0" x2="36" y2="8" stroke="#FEF08A" stroke-width="2.5"/>
          <line x1="6" y1="8" x2="4" y2="15" stroke="#CBD5E1" stroke-width="1.6"/>
          <line x1="32" y1="8" x2="34" y2="15" stroke="#CBD5E1" stroke-width="1.6"/>
        </g>
        <rect x="10" y="110" width="84" height="17" rx="2.5" fill="#7F1D1D" stroke="#FCA5A5" stroke-width="1"/>
        <text x="52" y="122" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.2" font-weight="800" letter-spacing="1.1">GROUNDED</text>
        <!-- Top Badges -->
        <rect x="10" y="9" width="106" height="20" rx="3" fill="#C2410C"/>
        <text x="63" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.8" font-weight="800" letter-spacing="0.8">INDIA · SPICEJET</text>
        <rect x="184" y="9" width="120" height="40" rx="3" fill="#1B0A10" fill-opacity="0.95" stroke="#F43F5E" stroke-width="1.6"/>
        <text x="244" y="30" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="20" font-weight="800" letter-spacing="0.8">DEC 5–10</text>
        <text x="244" y="43" text-anchor="middle" fill="#FDA4AF" font-family="Inter, sans-serif" font-size="8.4" font-weight="700" letter-spacing="0.6">$114M UK RULING</text>
      </svg>
    `,
  },
  {
    id: 'latin-america',
    kicker: 'LATIN AMERICA · POLITICS & TRADE',
    dot: '#0369A1',
    headline: ['Leaflets Dropped Over Havana;', 'Brazil Warns on Mercosur'],
    summary:
      "Cuba condemns an airspace breach after a plane drops pro-democracy leaflets on Havana; Brazil's Lula warns Mercosur is unraveling over bilateral trade pacts.",
    svg: `
      <svg viewBox="0 0 314 134" width="314" height="134" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="la-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#07243B"/>
            <stop offset="65%" stop-color="#0D4769"/>
            <stop offset="100%" stop-color="#08324E"/>
          </linearGradient>
          <linearGradient id="la-beam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#FEF08A" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#FEF08A" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <!-- Left 2/3: Havana airspace leaflet drop -->
        <rect x="0" y="0" width="194" height="134" fill="url(#la-sky)"/>
        <rect x="0" y="106" width="194" height="28" fill="#041F33"/>
        <path d="M0 106 L194 106" stroke="#38BDF8" stroke-opacity="0.38" stroke-width="1.2"/>
        <!-- Lighthouse glow beam -->
        <polygon points="151,70 194,54 194,84 151,74" fill="url(#la-beam)"/>
        <g fill="#0A1726">
          <rect x="16" y="88" width="24" height="18"/>
          <rect x="44" y="81" width="18" height="25"/>
          <rect x="66" y="92" width="28" height="14"/>
          <polygon points="134,106 139,72 149,72 154,106"/>
          <rect x="137" y="68" width="14" height="5" fill="#FDE047"/>
          <path d="M138 68 Q144 61 150 68 Z"/>
        </g>
        <!-- Small aircraft banking overhead (larger & crisper) -->
        <g transform="translate(84, 41) scale(1.18) rotate(-8)">
          <path d="M0 6 L26 2 L32 5 L26 8 L0 9 Z" fill="#FFFFFF"/>
          <polygon points="10,4 18,-5 22,-5 18,4" fill="#CBD5E1"/>
          <polygon points="12,8 20,16 24,16 18,8" fill="#E2E8F0"/>
          <polygon points="0,6 -4,1 -1,1 4,6" fill="#38BDF8"/>
        </g>
        <!-- Fluttering leaflets descending over Havana -->
        <g fill="#FFFFFF" fill-opacity="0.94">
          <rect x="58" y="60" width="7.5" height="4.8" transform="rotate(-18 58 60)"/>
          <rect x="76" y="68" width="7.5" height="4.8" transform="rotate(14 76 68)"/>
          <rect x="48" y="75" width="7.5" height="4.8" transform="rotate(22 48 75)"/>
          <rect x="94" y="74" width="7.5" height="4.8" transform="rotate(-12 94 74)"/>
          <rect x="68" y="82" width="7.5" height="4.8" transform="rotate(-24 68 82)"/>
          <rect x="108" y="84" width="7" height="4.4" transform="rotate(16 108 84)"/>
          <rect x="86" y="92" width="7" height="4.4" transform="rotate(-8 86 92)"/>
          <rect x="120" y="64" width="7" height="4.4" transform="rotate(25 120 64)"/>
        </g>
        <!-- Right 1/3: Mercosur South America trade rift -->
        <rect x="194" y="0" width="120" height="134" fill="#131E24"/>
        <line x1="194" y1="0" x2="194" y2="134" stroke="#E2E8F0" stroke-opacity="0.3" stroke-width="1.3"/>
        <g transform="translate(212, 46)">
          <path d="M22 4 L58 10 L70 34 L50 52 L22 44 L14 22 Z" fill="#15803D" stroke="#86EFAC" stroke-width="1.1"/>
          <text x="42" y="33" text-anchor="middle" fill="#DCFCE7" font-family="Barlow Condensed, Inter, sans-serif" font-size="11" font-weight="800">BR</text>
          <path d="M18 50 L49 58 L35 81 L21 77 L14 60 Z" fill="#1D4ED8" stroke="#93C5FD" stroke-width="1.1"/>
          <text x="31" y="67.5" text-anchor="middle" fill="#DBEAFE" font-family="Barlow Condensed, Inter, sans-serif" font-size="8.4" font-weight="800">AR·UY</text>
          <polyline points="8,43 24,48 36,46 48,55 62,52 74,56" fill="none" stroke="#FBBF24" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
        <!-- Top Badges -->
        <rect x="10" y="9" width="112" height="20" rx="3" fill="#0369A1"/>
        <text x="66" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.8" font-weight="800" letter-spacing="0.8">HAVANA AIRSPACE</text>
        <rect x="202" y="9" width="102" height="33" rx="3" fill="#1C1917" fill-opacity="0.95" stroke="#F59E0B" stroke-width="1.5"/>
        <text x="253" y="24.5" text-anchor="middle" fill="#FDE68A" font-family="Barlow Condensed, Inter, sans-serif" font-size="13.5" font-weight="800" letter-spacing="0.7">MERCOSUR RIFT</text>
        <text x="253" y="36.5" text-anchor="middle" fill="#D6D3D1" font-family="Inter, sans-serif" font-size="8" font-weight="700" letter-spacing="0.5">BRAZIL WARNING</text>
      </svg>
    `,
  },
  {
    id: 'earth-science',
    kicker: 'EARTH & SCIENCE · PACIFIC & UN',
    dot: '#9A3412',
    headline: ['Shiveluch Blasts 10 km Plume;', 'UN Marks World Soil Day'],
    summary:
      "Russia's Shiveluch volcano erupts a 10 km ash column, prompting a Red aviation alert on North Pacific routes; the UN and FAO mark World Soil Day on Dec 5.",
    svg: `
      <svg viewBox="0 0 314 134" width="314" height="134" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="es-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#172036"/>
            <stop offset="62%" stop-color="#2B2435"/>
            <stop offset="100%" stop-color="#3B211A"/>
          </linearGradient>
          <radialGradient id="es-lava" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="45%" stop-color="#FB923C"/>
            <stop offset="100%" stop-color="#DC2626" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="es-ash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#A8A29E"/>
            <stop offset="55%" stop-color="#78716C"/>
            <stop offset="100%" stop-color="#57534E"/>
          </linearGradient>
        </defs>
        <rect width="314" height="134" fill="url(#es-sky)"/>
        <!-- Altitude calibration grid -->
        <line x1="16" y1="33" x2="298" y2="33" stroke="#FCA5A5" stroke-opacity="0.38" stroke-width="1.1" stroke-dasharray="3 3"/>
        <line x1="16" y1="68" x2="298" y2="68" stroke="#CBD5E1" stroke-opacity="0.18" stroke-width="1" stroke-dasharray="2 4"/>
        <!-- High-contrast billowing 10 km ash column with warm rim lighting -->
        <g>
          <ellipse cx="136" cy="40" rx="56" ry="15" fill="url(#es-ash)" stroke="#D6D3D1" stroke-opacity="0.45" stroke-width="1"/>
          <ellipse cx="118" cy="52" rx="28" ry="13" fill="#78716C" stroke="#D6D3D1" stroke-opacity="0.3" stroke-width="0.9"/>
          <ellipse cx="148" cy="54" rx="24" ry="12" fill="#8C857E" stroke="#E7E5E4" stroke-opacity="0.3" stroke-width="0.9"/>
          <polygon points="116,90 124,52 146,52 154,90" fill="#68615B"/>
          <!-- Orange magma underglow on bottom of plume -->
          <ellipse cx="135" cy="64" rx="22" ry="7" fill="#F97316" fill-opacity="0.32"/>
        </g>
        <!-- Volcanic crater glow -->
        <circle cx="135" cy="86" r="20" fill="url(#es-lava)"/>
        <!-- Shiveluch snow-streaked cone -->
        <polygon points="56,114 124,84 146,84 216,114" fill="#1C1917"/>
        <polygon points="124,84 114,98 124,95 130,104 135,92 146,97 146,84" fill="#F1F5F9" fill-opacity="0.8"/>
        <path d="M126 84 L135 89 L144 84" fill="none" stroke="#FDE047" stroke-width="2.5"/>
        <!-- Rerouted North Pacific jet path -->
        <path d="M196 90 Q242 74 294 60" fill="none" stroke="#38BDF8" stroke-width="1.8" stroke-dasharray="4 3"/>
        <polygon points="296,59 286,57 289,64" fill="#38BDF8"/>
        <!-- Altitude vertical scale on left -->
        <line x1="25" y1="33" x2="25" y2="108" stroke="#FECACA" stroke-width="1.5"/>
        <line x1="20" y1="33" x2="30" y2="33" stroke="#FECACA" stroke-width="1.5"/>
        <line x1="20" y1="108" x2="30" y2="108" stroke="#FECACA" stroke-width="1.5"/>
        <text x="33" y="54" fill="#FEF2F2" font-family="Barlow Condensed, Inter, sans-serif" font-size="12" font-weight="800">10 KM</text>
        <!-- Bottom UN World Soil Day ribbon -->
        <rect x="0" y="114" width="314" height="20" fill="#143628"/>
        <line x1="0" y1="114" x2="314" y2="114" stroke="#34D399" stroke-opacity="0.65" stroke-width="1.1"/>
        <text x="157" y="128" text-anchor="middle" fill="#ECFDF5" font-family="Barlow Condensed, Inter, sans-serif" font-size="12" font-weight="800" letter-spacing="1.1">UN WORLD SOIL DAY · DEC 5 · FAO</text>
        <!-- Top Badges -->
        <rect x="10" y="9" width="114" height="20" rx="3" fill="#9A3412"/>
        <text x="67" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.6" font-weight="800" letter-spacing="0.8">KAMCHATKA, RUSSIA</text>
        <rect x="192" y="9" width="112" height="40" rx="3" fill="#1C0909" fill-opacity="0.95" stroke="#EF4444" stroke-width="1.6"/>
        <text x="248" y="29" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="19" font-weight="800" letter-spacing="0.7">10 KM ASH</text>
        <text x="248" y="42" text-anchor="middle" fill="#FCA5A5" font-family="Inter, sans-serif" font-size="8.4" font-weight="700" letter-spacing="0.6">RED AVIATION ALERT</text>
      </svg>
    `,
  },
];

function buildHtml() {
  const cardsHtml = PANELS.map((panel, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const classes = ['card'];
    if (col < 2) classes.push('border-right');
    if (row < 2) classes.push('border-bottom');
    return `
      <article class="${classes.join(' ')}">
        <div class="art-frame">${panel.svg.trim()}</div>
        <div class="kicker">
          <span class="dot" style="background:${panel.dot}"></span>
          <span>${panel.kicker}</span>
        </div>
        <h2 class="headline">${panel.headline[0]}<br/>${panel.headline[1]}</h2>
        <p class="summary">${panel.summary}</p>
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
      padding: 13px 18px 11px 18px;
      display: flex;
      flex-direction: column;
      background: linear-gradient(180deg, #F8F4EA 0%, #F4EFE2 100%);
    }
    .masthead {
      flex: 0 0 auto;
    }
    .top-rule {
      border-top: 2.5px solid #111827;
      border-bottom: 1px solid #111827;
      height: 5px;
      margin-bottom: 5px;
    }
    .title-bar {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      padding: 0 2px 5px 2px;
    }
    .side-stamp {
      font-family: 'Barlow Condensed', 'Inter', sans-serif;
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 1.4px;
      color: #374151;
      text-transform: uppercase;
      width: 175px;
    }
    .side-stamp.right { text-align: right; }
    h1.brand {
      font-family: 'Playfair Display', 'DejaVu Serif', Georgia, serif;
      font-size: 39px;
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
      height: 31px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      font-family: 'Barlow Condensed', 'Inter', sans-serif;
      font-size: 21px;
      font-weight: 800;
      letter-spacing: 2.8px;
      text-transform: uppercase;
    }
    .diamond {
      color: #EF4444;
      font-size: 12px;
      line-height: 1;
    }
    .region-deck {
      text-align: center;
      font-family: 'Inter', sans-serif;
      font-size: 9.6px;
      font-weight: 700;
      letter-spacing: 1.25px;
      color: #334155;
      padding: 5px 0 4px 0;
      border-bottom: 1.5px solid #1E293B;
      text-transform: uppercase;
    }
    .grid {
      flex: 1 1 auto;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      grid-template-rows: repeat(3, 1fr);
      margin-top: 6px;
    }
    .card {
      padding: 4px 8px 6px 8px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .card:nth-child(3n+1) { padding-left: 0; }
    .card:nth-child(3n) { padding-right: 0; }
    .card.border-right { border-right: 1px solid #D5CCB8; }
    .card.border-bottom { border-bottom: 1px solid #D5CCB8; }
    .card:nth-child(n+4) { padding-top: 7px; }
    .art-frame {
      width: 100%;
      height: 134px;
      border-radius: 4px;
      overflow: hidden;
      border: 1px solid rgba(15, 23, 42, 0.22);
      background: #0F172A;
      flex: 0 0 134px;
    }
    .art-frame svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .kicker {
      display: flex;
      align-items: center;
      gap: 5px;
      margin-top: 6px;
      font-family: 'Inter', sans-serif;
      font-size: 9.2px;
      font-weight: 800;
      letter-spacing: 0.75px;
      color: #475569;
      text-transform: uppercase;
      line-height: 1.1;
    }
    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      flex: 0 0 6px;
    }
    .headline {
      margin-top: 3px;
      font-family: 'Playfair Display', 'DejaVu Serif', Georgia, serif;
      font-size: 17.4px;
      font-weight: 800;
      font-variant-numeric: lining-nums;
      line-height: 1.15;
      color: #0F172A;
      letter-spacing: -0.15px;
    }
    .summary {
      margin-top: 5px;
      font-family: 'Inter', 'DejaVu Sans', sans-serif;
      font-size: 11.7px;
      font-weight: 500;
      line-height: 1.34;
      color: #242E3D;
    }
    .footer {
      flex: 0 0 auto;
      margin-top: 5px;
      padding-top: 5px;
      border-top: 1.5px solid #1E293B;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: 'Barlow Condensed', 'Inter', sans-serif;
      font-size: 10.6px;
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
        <div class="side-stamp right">Illustrated Front Page</div>
      </div>
      <div class="date-ribbon">
        <span class="diamond">◆</span>
        <span>Saturday, 5 December 2026</span>
        <span class="diamond">◆</span>
      </div>
      <div class="region-deck">
        Middle East · North America · Europe · East Asia · Africa · Oceania · South Asia · Latin America · Earth &amp; UN
      </div>
    </header>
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
      '--virtual-time-budget=6000',
      `--screenshot=${OUTPUT_PNG}`,
      `file://${HTML_PATH}`,
    ],
    { stdio: 'inherit' },
  );

  const size = statSync(OUTPUT_PNG).size;
  console.log(`Rendered ${OUTPUT_PNG} (${size.toLocaleString('en-US')} bytes)`);
}

render();
