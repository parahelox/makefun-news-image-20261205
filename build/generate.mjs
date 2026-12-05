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

const HERO_SVG = `
<svg viewBox="0 0 568 156" width="568" height="156" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="h-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#051022"/>
      <stop offset="56%" stop-color="#0D2646"/>
      <stop offset="100%" stop-color="#17385C"/>
    </linearGradient>
    <linearGradient id="h-sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0B3357"/>
      <stop offset="55%" stop-color="#07213B"/>
      <stop offset="100%" stop-color="#041323"/>
    </linearGradient>
    <linearGradient id="h-beam" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.65"/>
      <stop offset="70%" stop-color="#38BDF8" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="h-flare" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FEF9C3" stop-opacity="0.96"/>
      <stop offset="42%" stop-color="#F97316" stop-opacity="0.68"/>
      <stop offset="100%" stop-color="#DC2626" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="h-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="568" height="156" fill="url(#h-sky)"/>
  <!-- Subtle atmospheric radar sweep rings -->
  <circle cx="284" cy="110" r="56" fill="none" stroke="#38BDF8" stroke-opacity="0.15" stroke-width="1"/>
  <circle cx="284" cy="110" r="102" fill="none" stroke="#38BDF8" stroke-opacity="0.12" stroke-width="1" stroke-dasharray="4 4"/>
  <circle cx="284" cy="110" r="154" fill="none" stroke="#38BDF8" stroke-opacity="0.09" stroke-width="1"/>
  <circle cx="284" cy="110" r="212" fill="none" stroke="#38BDF8" stroke-opacity="0.06" stroke-width="1" stroke-dasharray="2 5"/>
  <!-- Stylized Strait of Hormuz mountain silhouettes -->
  <path d="M0 106 L36 91 L78 97 L126 86 L174 100 L202 106 Z" fill="#102945"/>
  <path d="M388 106 L426 93 L474 84 L524 92 L568 80 L568 106 Z" fill="#102945"/>
  <!-- Distant escorted commercial oil tanker silhouette on horizon -->
  <g transform="translate(422, 93)" fill="#0A1A2D">
    <path d="M0 13 L8 7 L92 7 L100 13 Z"/>
    <rect x="72" y="0" width="14" height="7"/>
    <rect x="76" y="-4" width="4" height="4" fill="#DC2626"/>
    <circle cx="79" cy="3" r="1.2" fill="#FDE047"/>
  </g>
  <!-- Persian Gulf water plane -->
  <rect x="0" y="106" width="568" height="50" fill="url(#h-sea)"/>
  <path d="M0 114 Q36 110 72 114 T144 114 T216 114 T288 114 T360 114 T432 114 T504 114 T568 114" fill="none" stroke="#38BDF8" stroke-opacity="0.25" stroke-width="1.3"/>
  <path d="M0 129 Q42 125 84 129 T168 129 T252 129 T336 129 T420 129 T504 129 T568 129" fill="none" stroke="#38BDF8" stroke-opacity="0.16" stroke-width="1"/>
  <!-- Downed F-16 smoke trajectory & surface impact glow -->
  <path d="M48 44 Q102 58 152 99" fill="none" stroke="#FB923C" stroke-width="2.2" stroke-dasharray="5 3" stroke-opacity="0.82"/>
  <path d="M54 48 Q100 62 146 96" fill="none" stroke="#94A3B8" stroke-width="5" stroke-opacity="0.15"/>
  <circle cx="154" cy="102" r="24" fill="url(#h-flare)"/>
  <!-- Searchlight cone from autonomous drone rescue boat -->
  <polygon points="218,114 294,39 348,66 234,120" fill="url(#h-beam)"/>
  <!-- Ejected F-16 pilot descending under red-and-white parachute canopy -->
  <g transform="translate(286, 40)">
    <circle cx="24" cy="24" r="32" fill="url(#h-glow)"/>
    <path d="M0 18 A24 20 0 0 1 48 18 Z" fill="#F8FAFC"/>
    <path d="M10 18 A24 20 0 0 1 24 0 A24 20 0 0 1 38 18 Z" fill="#DC2626"/>
    <path d="M18 18 A24 20 0 0 1 24 0 A24 20 0 0 1 30 18 Z" fill="#F8FAFC"/>
    <line x1="2" y1="18" x2="24" y2="44" stroke="#E2E8F0" stroke-width="1.1"/>
    <line x1="14" y1="18" x2="24" y2="44" stroke="#E2E8F0" stroke-width="1.1"/>
    <line x1="34" y1="18" x2="24" y2="44" stroke="#E2E8F0" stroke-width="1.1"/>
    <line x1="46" y1="18" x2="24" y2="44" stroke="#E2E8F0" stroke-width="1.1"/>
    <circle cx="24" cy="46" r="3.4" fill="#FEF08A"/>
    <rect x="20.5" y="49.5" width="7" height="8" rx="2" fill="#F97316"/>
  </g>
  <!-- Sleek autonomous unmanned rescue boat (USV) slicing waves -->
  <g transform="translate(150, 106)">
    <path d="M0 14 L14 6 L66 6 L86 14 L74 20 L8 20 Z" fill="#F1F5F9"/>
    <path d="M18 6 L32 0 L50 0 L58 6 Z" fill="#1E293B" stroke="#94A3B8" stroke-width="0.8"/>
    <line x1="41" y1="0" x2="41" y2="-11" stroke="#CBD5E1" stroke-width="1.6"/>
    <circle cx="41" cy="-12" r="2.6" fill="#38BDF8"/>
    <text x="41" y="15.5" text-anchor="middle" fill="#0F172A" font-family="Barlow Condensed, Inter, sans-serif" font-size="8.5" font-weight="800" letter-spacing="0.8">USV DRONE BOAT</text>
    <path d="M-44 20 Q-20 15 10 20" fill="none" stroke="#E0F2FE" stroke-width="2.6" stroke-opacity="0.88"/>
    <path d="M-30 24 Q-8 21 20 24" fill="none" stroke="#7DD3FC" stroke-width="1.6" stroke-opacity="0.6"/>
  </g>
  <!-- Top-left location badge -->
  <rect x="12" y="10" width="136" height="22" rx="3" fill="#B91C1C"/>
  <text x="80" y="25.5" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="13.5" font-weight="800" letter-spacing="1">STRAIT OF HORMUZ</text>
  <!-- Top-right hero stat badge (generous inner margin) -->
  <rect x="330" y="10" width="226" height="40" rx="3" fill="#071324" fill-opacity="0.94" stroke="#F59E0B" stroke-width="1.6"/>
  <text x="443" y="28.5" text-anchor="middle" fill="#FEF08A" font-family="Barlow Condensed, Inter, sans-serif" font-size="18.2" font-weight="800" letter-spacing="0.7">F-16 DOWN · PILOT RESCUED</text>
  <text x="443" y="42.5" text-anchor="middle" fill="#BAE6FD" font-family="Inter, sans-serif" font-size="8.5" font-weight="700" letter-spacing="0.55">DRONE BOAT RECOVERY · CAUSE PROBED</text>
  <!-- Bottom regional companion banner (fits cleanly with padding) -->
  <rect x="274" y="129" width="282" height="19" rx="2.5" fill="#061424" fill-opacity="0.94" stroke="#38BDF8" stroke-opacity="0.6" stroke-width="1.1"/>
  <text x="415" y="142" text-anchor="middle" fill="#E0F2FE" font-family="Barlow Condensed, Inter, sans-serif" font-size="10.8" font-weight="800" letter-spacing="0.6">ISRAEL: DEC 6 DEADLINE  ·  GAZA FLOODS &amp; 500-TROOP ISF</text>
</svg>
`;

const COLEAD_US_SVG = `
<svg viewBox="0 0 128 124" width="128" height="124" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="cu-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#111C33"/>
      <stop offset="100%" stop-color="#321422"/>
    </linearGradient>
    <linearGradient id="cu-gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FEF08A"/>
      <stop offset="100%" stop-color="#D97706"/>
    </linearGradient>
  </defs>
  <rect width="128" height="124" fill="url(#cu-bg)"/>
  <!-- Top crimson stat banner -->
  <rect x="6" y="6" width="116" height="31" rx="3" fill="#170A12" stroke="#EF4444" stroke-width="1.5"/>
  <text x="64" y="21.5" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="15.5" font-weight="800" letter-spacing="0.6">FIRST IN 65 YRS</text>
  <text x="64" y="33" text-anchor="middle" fill="#FCA5A5" font-family="Inter, sans-serif" font-size="7.6" font-weight="700" letter-spacing="0.6">FORT HOOD · 1 PM CST</text>
  <!-- Supreme Court pediment & golden scales -->
  <g transform="translate(10, 44)">
    <polygon points="0,18 54,0 108,18" fill="#334155" stroke="#94A3B8" stroke-width="1.1"/>
    <rect x="4" y="18" width="100" height="5" fill="#475569"/>
    <rect x="12" y="23" width="8" height="34" fill="#CBD5E1" fill-opacity="0.78"/>
    <rect x="33" y="23" width="8" height="34" fill="#CBD5E1" fill-opacity="0.78"/>
    <rect x="67" y="23" width="8" height="34" fill="#CBD5E1" fill-opacity="0.78"/>
    <rect x="88" y="23" width="8" height="34" fill="#CBD5E1" fill-opacity="0.78"/>
    <rect x="0" y="57" width="108" height="5" fill="#64748B"/>
    <circle cx="54" cy="40" r="18" fill="#0F172A" stroke="#F59E0B" stroke-width="1.4"/>
    <line x1="54" y1="28" x2="54" y2="51" stroke="url(#cu-gold)" stroke-width="2"/>
    <line x1="40" y1="34" x2="68" y2="34" stroke="url(#cu-gold)" stroke-width="1.8"/>
    <path d="M40 34 L36 43 L44 43 Z" fill="none" stroke="#FBBF24" stroke-width="1.1"/>
    <path d="M35 43 Q40 47 45 43 Z" fill="#F59E0B"/>
    <path d="M68 34 L64 43 L72 43 Z" fill="none" stroke="#FBBF24" stroke-width="1.1"/>
    <path d="M63 43 Q68 47 73 43 Z" fill="#F59E0B"/>
  </g>
  <rect x="6" y="106" width="116" height="13" rx="2" fill="#1E3A8A"/>
  <text x="64" y="115.5" text-anchor="middle" fill="#EFF6FF" font-family="Barlow Condensed, Inter, sans-serif" font-size="9.5" font-weight="800" letter-spacing="0.7">SCOTUS DENIES STAY</text>
</svg>
`;

const COLEAD_EU_SVG = `
<svg viewBox="0 0 128 124" width="128" height="124" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="ce-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#09132B"/>
      <stop offset="100%" stop-color="#231D3B"/>
    </linearGradient>
    <radialGradient id="ce-burst" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FEF08A"/>
      <stop offset="40%" stop-color="#F97316" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#DC2626" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="128" height="124" fill="url(#ce-bg)"/>
  <!-- Radar dome -->
  <path d="M6 108 A60 60 0 0 1 122 108" fill="none" stroke="#60A5FA" stroke-opacity="0.25" stroke-width="1.2" stroke-dasharray="3 3"/>
  <!-- Incoming trajectories & intercept flash -->
  <path d="M122 36 Q84 48 56 64" fill="none" stroke="#FB7185" stroke-width="1.8" stroke-dasharray="4 2.5"/>
  <path d="M114 54 Q88 64 70 84" fill="none" stroke="#F87171" stroke-width="1.4" stroke-opacity="0.8"/>
  <circle cx="56" cy="64" r="19" fill="url(#ce-burst)"/>
  <polygon points="56,52 58.5,61 68,64 58.5,67 56,76 53.5,67 44,64 53.5,61" fill="#FEF9C3"/>
  <!-- Kyiv skyline -->
  <g fill="#0A101E">
    <rect x="0" y="96" width="128" height="28"/>
    <rect x="8" y="80" width="18" height="20"/>
    <path d="M32 96 L32 80 Q41 69 50 80 L50 96 Z"/>
    <line x1="41" y1="67" x2="41" y2="73" stroke="#FBBF24" stroke-width="1.3"/>
    <rect x="56" y="76" width="22" height="22"/>
    <rect x="84" y="84" width="18" height="14"/>
    <rect x="106" y="79" width="16" height="19"/>
  </g>
  <circle cx="70" cy="84" r="9" fill="url(#ce-burst)"/>
  <!-- Top Amber Stat Badge -->
  <rect x="6" y="6" width="116" height="31" rx="3" fill="#0B1325" fill-opacity="0.94" stroke="#F59E0B" stroke-width="1.5"/>
  <text x="64" y="21.5" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="14.8" font-weight="800" letter-spacing="0.6">2 KILLED · 12 HURT</text>
  <text x="64" y="33" text-anchor="middle" fill="#FDE68A" font-family="Inter, sans-serif" font-size="7.6" font-weight="700" letter-spacing="0.5">KYIV OVERNIGHT</text>
  <!-- Bottom diplomacy chip -->
  <rect x="6" y="105" width="116" height="14" rx="2" fill="#0F172A" stroke="#60A5FA" stroke-width="1"/>
  <text x="64" y="115" text-anchor="middle" fill="#DBEAFE" font-family="Barlow Condensed, Inter, sans-serif" font-size="9.5" font-weight="800" letter-spacing="0.7">E5 · EU · NATO · US</text>
</svg>
`;

const CONTINENT_CARDS = [
  {
    kicker: 'ASIA · DISASTER & AVIATION',
    dot: '#EA580C',
    headline: ['Fujian Tunnel Blaze', 'Kills 22 on Expressway'],
    summary:
      "Chinese state media confirm 22 dead and 4 hospitalized after a semi-trailer catches fire inside Ningde's Jikeng Tunnel on the Shenhai Expressway.",
    alsoLabel: 'INDIA & INDONESIA:',
    alsoText: 'SpiceJet halts scheduled flights Dec 5–10 ($114M UK ruling); Papua unrest toll hits 62 dead.',
    svg: `
      <svg viewBox="0 0 236 112" width="236" height="112" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="a-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#141B22"/><stop offset="100%" stop-color="#28201B"/>
          </linearGradient>
          <radialGradient id="a-fire" cx="50%" cy="72%" r="58%">
            <stop offset="0%" stop-color="#FEF08A"/><stop offset="38%" stop-color="#FB923C"/>
            <stop offset="76%" stop-color="#DC2626" stop-opacity="0.86"/><stop offset="100%" stop-color="#1C1917" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="236" height="112" fill="url(#a-bg)"/>
        <path d="M0 92 L0 44 L40 24 L94 36 L142 22 L194 36 L236 48 L236 92 Z" fill="#1D2B27"/>
        <rect x="44" y="42" width="114" height="50" rx="3" fill="#3F3F46" stroke="#71717A" stroke-width="1.1"/>
        <path d="M60 92 L60 69 A41 27 0 0 1 142 69 L142 92 Z" fill="#0C0A09"/>
        <path d="M60 92 L60 69 A41 27 0 0 1 142 69 L142 92 Z" fill="url(#a-fire)"/>
        <g fill="#1C0C08" fill-opacity="0.9">
          <rect x="81" y="75" width="35" height="13" rx="1"/>
          <path d="M116 78 L125 78 L127 83 L127 88 L116 88 Z"/>
          <circle cx="88" cy="89" r="2.6"/><circle cx="109" cy="89" r="2.6"/><circle cx="122" cy="89" r="2.6"/>
        </g>
        <polygon points="60,92 142,92 192,112 10,112" fill="#15171B"/>
        <line x1="101" y1="94" x2="101" y2="110" stroke="#FBBF24" stroke-width="1.8" stroke-dasharray="4 3"/>
        <circle cx="30" cy="99" r="9" fill="#EF4444" fill-opacity="0.36"/><circle cx="30" cy="99" r="3" fill="#EF4444"/>
        <circle cx="196" cy="99" r="9" fill="#3B82F6" fill-opacity="0.38"/><circle cx="196" cy="99" r="3" fill="#60A5FA"/>
        <rect x="66" y="45" width="70" height="10" rx="1.5" fill="#18181B"/>
        <text x="101" y="53" text-anchor="middle" fill="#E4E4E7" font-family="Barlow Condensed, Inter, sans-serif" font-size="8" font-weight="800" letter-spacing="0.6">JIKENG TUNNEL</text>
        <rect x="8" y="8" width="90" height="18" rx="2.5" fill="#0F766E"/>
        <text x="53" y="20.5" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11" font-weight="800" letter-spacing="0.7">NINGDE, FUJIAN</text>
        <rect x="140" y="8" width="88" height="36" rx="3" fill="#1A0B0B" fill-opacity="0.95" stroke="#EF4444" stroke-width="1.5"/>
        <text x="184" y="28" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="20.5" font-weight="800">22 DEAD</text>
        <text x="184" y="40" text-anchor="middle" fill="#FCA5A5" font-family="Inter, sans-serif" font-size="7.6" font-weight="700">4 HOSPITALIZED</text>
      </svg>
    `,
  },
  {
    kicker: 'AFRICA · ELECTIONS & CRISIS',
    dot: '#15803D',
    headline: ['The Gambia Votes With', 'Marbles on Dec 5'],
    summary:
      'Polls open Dec 5 in The Gambia; incumbent Adama Barrow seeks a 3rd term against 6 rivals (Darboe, Bensouda) under ECOWAS and AU observation.',
    alsoLabel: 'TUNISIA & SUDAN:',
    alsoText: '23 migrants die off Mahdia; UN warns famine flashes red after UAE exits Sudan Quad.',
    svg: `
      <svg viewBox="0 0 236 112" width="236" height="112" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="f-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#07221B"/><stop offset="100%" stop-color="#143B30"/>
          </linearGradient>
          <radialGradient id="f-marble" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stop-color="#FFFFFF"/><stop offset="48%" stop-color="#BAE6FD"/><stop offset="100%" stop-color="#0284C7"/>
          </radialGradient>
        </defs>
        <rect width="236" height="112" fill="url(#f-bg)"/>
        <rect x="0" y="96" width="236" height="16" fill="#0B1E18"/>
        <g transform="translate(18, 56)">
          <rect x="0" y="5" width="38" height="37" rx="2.5" fill="#B91C1C" stroke="#FCA5A5" stroke-width="0.9"/>
          <ellipse cx="19" cy="5" rx="19" ry="4.2" fill="#DC2626"/>
          <rect x="15" y="-1" width="8" height="6" fill="#7F1D1D"/>
          <rect x="7" y="16" width="24" height="11" rx="1.5" fill="#FEF2F2"/>
        </g>
        <g transform="translate(68, 50)">
          <rect x="0" y="5" width="42" height="43" rx="2.5" fill="#D97706" stroke="#FDE68A" stroke-width="1.2"/>
          <ellipse cx="21" cy="5" rx="21" ry="4.6" fill="#F59E0B"/>
          <rect x="16" y="-2" width="10" height="7" fill="#92400E" stroke="#FDE68A" stroke-width="0.7"/>
          <rect x="8" y="18" width="26" height="12" rx="1.5" fill="#FFFBEB"/>
          <circle cx="21" cy="24" r="3.4" fill="#D97706"/>
        </g>
        <g transform="translate(122, 56)">
          <rect x="0" y="5" width="38" height="37" rx="2.5" fill="#1D4ED8" stroke="#93C5FD" stroke-width="0.9"/>
          <ellipse cx="19" cy="5" rx="19" ry="4.2" fill="#2563EB"/>
          <rect x="15" y="-1" width="8" height="6" fill="#1E3A8A"/>
          <rect x="7" y="16" width="24" height="11" rx="1.5" fill="#EFF6FF"/>
        </g>
        <g transform="translate(172, 56)">
          <rect x="0" y="5" width="38" height="37" rx="2.5" fill="#15803D" stroke="#86EFAC" stroke-width="0.9"/>
          <ellipse cx="19" cy="5" rx="19" ry="4.2" fill="#16A34A"/>
          <rect x="15" y="-1" width="8" height="6" fill="#14532D"/>
          <rect x="7" y="16" width="24" height="11" rx="1.5" fill="#F0FDF4"/>
        </g>
        <line x1="89" y1="29" x2="89" y2="43" stroke="#E0F2FE" stroke-width="1.4" stroke-dasharray="2.5 2"/>
        <circle cx="89" cy="36" r="7.5" fill="url(#f-marble)" stroke="#FFFFFF" stroke-width="1.1"/>
        <rect x="8" y="8" width="96" height="18" rx="2.5" fill="#15803D"/>
        <text x="56" y="20.5" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11" font-weight="800" letter-spacing="0.7">THE GAMBIA · DEC 5</text>
        <rect x="122" y="8" width="106" height="33" rx="3" fill="#071C16" fill-opacity="0.95" stroke="#F59E0B" stroke-width="1.4"/>
        <text x="175" y="24" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="15.5" font-weight="800" letter-spacing="0.5">7 CANDIDATES</text>
        <text x="175" y="36" text-anchor="middle" fill="#A7F3D0" font-family="Inter, sans-serif" font-size="7.4" font-weight="700">MARBLE VOTE · ECOWAS</text>
      </svg>
    `,
  },
  {
    kicker: 'OCEANIA & PACIFIC · WEATHER',
    dot: '#D97706',
    headline: ['Sydney Tops 41°C; Shiveluch', 'Blasts 10 km Ash Plume'],
    summary:
      "Western Sydney bakes past 41°C under fire bans as Australia pledges FJD $4M for Fiji's El Niño drought; Kamchatka's Shiveluch prompts a Red alert.",
    alsoLabel: 'NEW ZEALAND:',
    alsoText: 'Auckland & NZ Rugby study finds ex-elite players live longer but face higher dementia risk.',
    svg: `
      <svg viewBox="0 0 236 112" width="236" height="112" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="o-left" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6B1D1A"/><stop offset="56%" stop-color="#C2410C"/><stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
          <linearGradient id="o-right" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#172036"/><stop offset="100%" stop-color="#38201B"/>
          </linearGradient>
          <radialGradient id="o-sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FEF9C3"/><stop offset="70%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <!-- Left half: Sydney 41°C & Fiji -->
        <rect x="0" y="0" width="118" height="112" fill="url(#o-left)"/>
        <circle cx="58" cy="68" r="28" fill="url(#o-sun)"/>
        <circle cx="58" cy="68" r="17" fill="#FEF08A"/>
        <g fill="#1F0D09">
          <rect x="0" y="94" width="118" height="18"/>
          <path d="M4 94 Q32 64 60 94" fill="none" stroke="#1F0D09" stroke-width="3.6"/>
          <line x1="8" y1="86" x2="56" y2="86" stroke="#1F0D09" stroke-width="2.6"/>
          <path d="M66 94 Q76 70 88 94 Z" stroke="#FDE68A" stroke-opacity="0.55" stroke-width="0.9"/>
          <path d="M82 94 Q95 64 111 94 Z" stroke="#FDE68A" stroke-opacity="0.65" stroke-width="0.9"/>
        </g>
        <rect x="6" y="8" width="90" height="34" rx="3" fill="#2A0A0A" fill-opacity="0.94" stroke="#FBBF24" stroke-width="1.4"/>
        <text x="51" y="27" text-anchor="middle" fill="#FEF08A" font-family="Barlow Condensed, Inter, sans-serif" font-size="19.5" font-weight="800">41°C+</text>
        <text x="51" y="38" text-anchor="middle" fill="#FED7AA" font-family="Inter, sans-serif" font-size="7.3" font-weight="700">SYDNEY · FIJI $4M</text>
        <!-- Right half: Shiveluch 10 km volcano -->
        <rect x="118" y="0" width="118" height="112" fill="url(#o-right)"/>
        <line x1="118" y1="0" x2="118" y2="112" stroke="#FFFBEB" stroke-opacity="0.38" stroke-width="1.2"/>
        <ellipse cx="176" cy="51" rx="36" ry="11" fill="#8C857E" stroke="#E7E5E4" stroke-opacity="0.4" stroke-width="0.9"/>
        <polygon points="164,84 170,56 184,56 190,84" fill="#68615B"/>
        <circle cx="177" cy="80" r="14" fill="#F97316" fill-opacity="0.78"/>
        <polygon points="124,104 169,78 185,78 232,104" fill="#1C1917"/>
        <polygon points="169,78 163,89 177,85 185,89 185,78" fill="#F1F5F9" fill-opacity="0.78"/>
        <rect x="118" y="102" width="118" height="10" fill="#111319"/>
        <rect x="128" y="8" width="100" height="34" rx="3" fill="#1C0909" fill-opacity="0.95" stroke="#EF4444" stroke-width="1.5"/>
        <text x="178" y="26.5" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="17.5" font-weight="800">10 KM ASH</text>
        <text x="178" y="38" text-anchor="middle" fill="#FCA5A5" font-family="Inter, sans-serif" font-size="7.4" font-weight="700">RED ALERT · RUSSIA</text>
      </svg>
    `,
  },
  {
    kicker: 'LATIN AMERICA · POLITICS & TRADE',
    dot: '#0369A1',
    headline: ['Leaflets Over Havana;', 'Mercosur Rift Deepens'],
    summary:
      "Cuba condemns an airspace breach and scrambles jets after a small plane drops pro-democracy flyers over Havana; Brazil's Lula warns Mercosur is unraveling.",
    alsoLabel: 'SOUTH AMERICA:',
    alsoText: 'Lula breaks with joint-trade rules over Argentina & Uruguay bilateral trade pacts.',
    svg: `
      <svg viewBox="0 0 236 112" width="236" height="112" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="l-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#07243B"/><stop offset="100%" stop-color="#0D4769"/>
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="142" height="112" fill="url(#l-sky)"/>
        <rect x="0" y="92" width="142" height="20" fill="#041F33"/>
        <g fill="#0A1726">
          <rect x="10" y="76" width="18" height="16"/>
          <rect x="32" y="70" width="15" height="22"/>
          <polygon points="100,92 104,63 112,63 116,92"/>
          <rect x="102" y="59" width="12" height="4.5" fill="#FDE047"/>
        </g>
        <g transform="translate(56, 36) rotate(-8)">
          <path d="M0 5 L22 2 L27 4.5 L22 7 L0 7.5 Z" fill="#FFFFFF"/>
          <polygon points="8,3 15,-4 19,-4 15,3" fill="#CBD5E1"/>
          <polygon points="10,7 16,14 20,14 15,7" fill="#E2E8F0"/>
        </g>
        <g fill="#FFFFFF" fill-opacity="0.92">
          <rect x="38" y="52" width="6.5" height="4" transform="rotate(-18 38 52)"/>
          <rect x="54" y="59" width="6.5" height="4" transform="rotate(14 54 59)"/>
          <rect x="70" y="64" width="6.5" height="4" transform="rotate(-12 70 64)"/>
          <rect x="46" y="70" width="6.5" height="4" transform="rotate(-22 46 70)"/>
          <rect x="82" y="74" width="6" height="3.8" transform="rotate(18 82 74)"/>
          <rect x="64" y="79" width="6" height="3.8" transform="rotate(-8 64 79)"/>
        </g>
        <rect x="142" y="0" width="94" height="112" fill="#131E24"/>
        <line x1="142" y1="0" x2="142" y2="112" stroke="#E2E8F0" stroke-opacity="0.3" stroke-width="1.2"/>
        <g transform="translate(154, 42)">
          <path d="M16 4 L46 9 L56 28 L40 42 L17 36 L10 18 Z" fill="#15803D" stroke="#86EFAC" stroke-width="1"/>
          <text x="33" y="27" text-anchor="middle" fill="#DCFCE7" font-family="Barlow Condensed, Inter, sans-serif" font-size="10.5" font-weight="800">BR</text>
          <path d="M13 42 L40 48 L28 66 L16 63 L11 49 Z" fill="#1D4ED8" stroke="#93C5FD" stroke-width="1"/>
          <text x="24.5" y="56" text-anchor="middle" fill="#DBEAFE" font-family="Barlow Condensed, Inter, sans-serif" font-size="7.8" font-weight="800">AR·UY</text>
          <polyline points="5,35 19,40 31,38 41,46 58,45" fill="none" stroke="#FBBF24" stroke-width="2.5" stroke-linecap="round"/>
        </g>
        <rect x="8" y="8" width="94" height="18" rx="2.5" fill="#0369A1"/>
        <text x="55" y="20.5" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="10.8" font-weight="800" letter-spacing="0.7">HAVANA AIRSPACE</text>
        <rect x="148" y="8" width="82" height="29" rx="2.5" fill="#1C1917" fill-opacity="0.95" stroke="#F59E0B" stroke-width="1.3"/>
        <text x="189" y="21.5" text-anchor="middle" fill="#FDE68A" font-family="Barlow Condensed, Inter, sans-serif" font-size="12" font-weight="800" letter-spacing="0.5">MERCOSUR RIFT</text>
        <text x="189" y="32.5" text-anchor="middle" fill="#D6D3D1" font-family="Inter, sans-serif" font-size="7.2" font-weight="700">LULA WARNING</text>
      </svg>
    `,
  },
];

const BRIEFINGS = [
  {
    tag: 'ECONOMY & CENTRAL BANKS',
    stat: 'FTSE HIGH · RBI 6.0%',
    accent: '#0F766E',
    barBg: '#0B2B2C',
    headline: 'Markets Weigh U.S. Jobs Dip & RBI Hike',
    body: 'Entering the weekend off a record FTSE 100 intraday high, global markets digest a 6,000 U.S. Nov payroll dip (4.0% jobless) and India’s surprise 50 bps RBI rate hike to 6.0%.',
    icon: `<svg viewBox="0 0 28 24" width="24" height="20"><polyline points="2,19 8,14 14,16 21,6 26,8" fill="none" stroke="#34D399" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="21" cy="6" r="2.4" fill="#FEF08A"/></svg>`,
  },
  {
    tag: 'TECH & AI CONTROLS',
    stat: 'NVIDIA GB300 · BIS',
    accent: '#7C3AED',
    barBg: '#1D1433',
    headline: 'AI Chip Smuggling Probe & Asia Rules',
    body: 'U.S. lawmakers grill Nvidia CEO Jensen Huang as Shanghai loan records reveal restricted GB300 racks as collateral; new U.S. BIS rules tighten Asian AI data-center oversight.',
    icon: `<svg viewBox="0 0 28 24" width="24" height="20"><rect x="6" y="4" width="16" height="16" rx="2.5" fill="none" stroke="#C4B5FD" stroke-width="2"/><rect x="10.5" y="8.5" width="7" height="7" rx="1" fill="#A78BFA"/><line x1="2" y1="9" x2="6" y2="9" stroke="#C4B5FD" stroke-width="1.8"/><line x1="2" y1="15" x2="6" y2="15" stroke="#C4B5FD" stroke-width="1.8"/><line x1="22" y1="9" x2="26" y2="9" stroke="#C4B5FD" stroke-width="1.8"/><line x1="22" y1="15" x2="26" y2="15" stroke="#C4B5FD" stroke-width="1.8"/></svg>`,
  },
  {
    tag: 'SECURITY & NUCLEAR',
    stat: 'SAROV: 5 DEAD · OSCE',
    accent: '#B91C1C',
    barBg: '#2B1014',
    headline: 'Russian Nuclear Site Blast; OSCE Crisis',
    body: 'An accidental powder charge detonation at Russia’s Sarov nuclear research center kills 5 with no public radiation threat; the 57-nation OSCE closes without a 2027 chair.',
    icon: `<svg viewBox="0 0 28 24" width="24" height="20"><polygon points="14,2 26,21 2,21" fill="none" stroke="#FCA5A5" stroke-width="2" stroke-linejoin="round"/><line x1="14" y1="9" x2="14" y2="15" stroke="#FEF08A" stroke-width="2.2" stroke-linecap="round"/><circle cx="14" cy="18.2" r="1.4" fill="#FEF08A"/></svg>`,
  },
  {
    tag: 'LAW & ROBOTICS · EAST ASIA',
    stat: 'YOON: 23 YRS · 0.081s',
    accent: '#1D4ED8',
    barBg: '#10203D',
    headline: 'Yoon Term Cut to 23 Yrs; Robot Record',
    body: 'Seoul High Court trims ex-president Yoon Suk Yeol’s martial-law treason term from 30 to 23 years; Japan’s Mitsubishi Electric sets a 0.081s puzzle-cube robot world record.',
    icon: `<svg viewBox="0 0 28 24" width="24" height="20"><rect x="4" y="4" width="8" height="8" rx="1.2" fill="#60A5FA"/><rect x="14" y="4" width="8" height="8" rx="1.2" fill="#FBBF24"/><rect x="4" y="14" width="8" height="8" rx="1.2" fill="#34D399"/><rect x="14" y="14" width="8" height="8" rx="1.2" fill="#F87171"/></svg>`,
  },
  {
    tag: 'UNITED NATIONS & CLIMATE',
    stat: 'SOIL DAY · IPCC',
    accent: '#15803D',
    barBg: '#0E291D',
    headline: 'UN Marks Soil Day; IPCC Budget Cleared',
    body: 'On Dec 5, UN & FAO mark World Soil Day targeting soil compaction; an emergency IPCC session clears its 2027 budget as its AR7 timeline stays deadlocked.',
    icon: `<svg viewBox="0 0 28 24" width="24" height="20"><circle cx="14" cy="12" r="9" fill="none" stroke="#6EE7B7" stroke-width="2"/><path d="M5 12 H23 M14 3 C18 7 18 17 14 21 M14 3 C10 7 10 17 14 21" fill="none" stroke="#6EE7B7" stroke-width="1.3"/></svg>`,
  },
  {
    tag: 'WORLD SPORT · DEC 5',
    stat: 'F1 ABU DHABI · PARIS',
    accent: '#C2410C',
    barBg: '#2C180E',
    headline: 'F1 Finale Qualifying & Breaking Worlds',
    body: 'Formula 1 holds Abu Dhabi GP qualifying Dec 5 at Yas Marina as Russell, Hamilton and Norris battle for P3 behind champ Kimi Antonelli; Paris hosts WDSF Breaking Worlds.',
    icon: `<svg viewBox="0 0 28 24" width="24" height="20"><rect x="4" y="4" width="20" height="14" rx="1.5" fill="none" stroke="#FDBA74" stroke-width="1.8"/><rect x="5" y="5" width="4.5" height="4" fill="#FDBA74"/><rect x="14" y="5" width="4.5" height="4" fill="#FDBA74"/><rect x="9.5" y="9" width="4.5" height="4" fill="#FDBA74"/><rect x="18.5" y="9" width="4.5" height="4" fill="#FDBA74"/><rect x="5" y="13" width="4.5" height="4" fill="#FDBA74"/><rect x="14" y="13" width="4.5" height="4" fill="#FDBA74"/></svg>`,
  },
];

function buildHtml() {
  const continentsHtml = CONTINENT_CARDS.map((card, i) => `
    <article class="cont-card ${i < 3 ? 'cont-border-right' : ''}">
      <div class="cont-art">${card.svg.trim()}</div>
      <div class="kicker">
        <span class="dot" style="background:${card.dot}"></span>
        <span>${card.kicker}</span>
      </div>
      <h3 class="cont-headline">${card.headline[0]}<br/>${card.headline[1]}</h3>
      <p class="cont-summary">${card.summary}</p>
      <div class="also-box">
        <span class="also-label">${card.alsoLabel}</span> ${card.alsoText}
      </div>
    </article>
  `).join('\n');

  const briefingsHtml = BRIEFINGS.map((b) => `
    <article class="brief-card">
      <div class="brief-head" style="background:${b.barBg}; border-left: 4px solid ${b.accent};">
        <div class="brief-icon">${b.icon}</div>
        <div class="brief-meta">
          <div class="brief-tag">${b.tag}</div>
          <div class="brief-stat">${b.stat}</div>
        </div>
      </div>
      <div class="brief-body-wrap">
        <h4 class="brief-headline">${b.headline}</h4>
        <p class="brief-body">${b.body}</p>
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
      background: #F6F1E5;
      color: #111827;
      font-family: 'Inter', 'DejaVu Sans', sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .sheet {
      width: 1024px;
      height: 1024px;
      padding: 11px 16px 9px 16px;
      display: flex;
      flex-direction: column;
      background: linear-gradient(180deg, #F8F4EA 0%, #F3EDE0 100%);
    }
    /* MASTHEAD */
    .masthead { flex: 0 0 auto; }
    .top-rule {
      border-top: 2.5px solid #0F172A;
      border-bottom: 1px solid #0F172A;
      height: 4.5px;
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
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 1.3px;
      color: #334155;
      text-transform: uppercase;
      width: 190px;
    }
    .side-stamp.right { text-align: right; }
    h1.brand {
      font-family: 'Playfair Display', 'DejaVu Serif', Georgia, serif;
      font-size: 37px;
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
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      font-family: 'Barlow Condensed', 'Inter', sans-serif;
      font-size: 20.5px;
      font-weight: 800;
      letter-spacing: 2.8px;
      text-transform: uppercase;
    }
    .diamond { color: #EF4444; font-size: 11px; line-height: 1; }
    .region-deck {
      text-align: center;
      font-size: 9.2px;
      font-weight: 700;
      letter-spacing: 1.2px;
      color: #334155;
      padding: 4px 0 3px 0;
      border-bottom: 1.5px solid #1E293B;
      text-transform: uppercase;
    }

    /* SHARED EDITORIAL TOKENS */
    .kicker {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 8.8px;
      font-weight: 800;
      letter-spacing: 0.7px;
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

    /* HERO LEAD BAND */
    .hero-band {
      flex: 0 0 274px;
      display: grid;
      grid-template-columns: 580px 1fr;
      gap: 12px;
      padding: 6px 0 6px 0;
      border-bottom: 1.5px solid #1E293B;
    }
    .hero-main {
      padding-right: 12px;
      border-right: 1px solid #D3C9B4;
      display: flex;
      flex-direction: column;
    }
    .hero-art {
      width: 568px;
      height: 156px;
      border-radius: 4px;
      overflow: hidden;
      border: 1px solid rgba(15, 23, 42, 0.25);
      background: #071324;
      flex: 0 0 156px;
    }
    .hero-art svg { width: 100%; height: 100%; display: block; }
    .hero-main .kicker { margin-top: 6px; }
    .hero-headline {
      margin-top: 2px;
      font-family: 'Playfair Display', 'DejaVu Serif', Georgia, serif;
      font-size: 20.5px;
      font-weight: 900;
      font-variant-numeric: lining-nums;
      line-height: 1.13;
      color: #0F172A;
      letter-spacing: -0.2px;
    }
    .hero-deck {
      margin-top: 4px;
      font-size: 11.2px;
      font-weight: 500;
      line-height: 1.32;
      color: #242E3D;
    }

    .co-leads {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 8px;
    }
    .co-lead {
      display: grid;
      grid-template-columns: 128px 1fr;
      gap: 9px;
      align-items: start;
      flex: 1 1 0;
    }
    .co-lead.top {
      padding-bottom: 7px;
      border-bottom: 1px solid #D3C9B4;
    }
    .co-art {
      width: 128px;
      height: 124px;
      border-radius: 4px;
      overflow: hidden;
      border: 1px solid rgba(15, 23, 42, 0.22);
      background: #0F172A;
    }
    .co-art svg { width: 100%; height: 100%; display: block; }
    .co-headline {
      margin-top: 3px;
      font-family: 'Playfair Display', 'DejaVu Serif', Georgia, serif;
      font-size: 15.8px;
      font-weight: 800;
      font-variant-numeric: lining-nums;
      line-height: 1.15;
      color: #0F172A;
    }
    .co-summary {
      margin-top: 4px;
      font-size: 10.9px;
      font-weight: 500;
      line-height: 1.31;
      color: #242E3D;
    }

    /* CONTINENTAL 4-COLUMN ILLUSTRATED ROW */
    .continents-band {
      flex: 0 0 288px;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      padding: 6px 0 6px 0;
      border-bottom: 1.5px solid #1E293B;
    }
    .cont-card {
      padding: 0 8px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .cont-card:first-child { padding-left: 0; }
    .cont-card:last-child { padding-right: 0; }
    .cont-border-right { border-right: 1px solid #D3C9B4; }
    .cont-art {
      width: 100%;
      height: 112px;
      border-radius: 4px;
      overflow: hidden;
      border: 1px solid rgba(15, 23, 42, 0.22);
      background: #0F172A;
      flex: 0 0 112px;
    }
    .cont-art svg { width: 100%; height: 100%; display: block; }
    .cont-card .kicker { margin-top: 6px; }
    .cont-headline {
      margin-top: 3px;
      font-family: 'Playfair Display', 'DejaVu Serif', Georgia, serif;
      font-size: 15px;
      font-weight: 800;
      font-variant-numeric: lining-nums;
      line-height: 1.15;
      color: #0F172A;
    }
    .cont-summary {
      margin-top: 4px;
      font-size: 10.7px;
      font-weight: 500;
      line-height: 1.31;
      color: #242E3D;
    }
    .also-box {
      margin-top: auto;
      padding-top: 5px;
      border-top: 1px dotted #C6BAA1;
      font-size: 10.2px;
      font-weight: 500;
      line-height: 1.28;
      color: #334155;
    }
    .also-label {
      font-weight: 800;
      color: #0F172A;
      letter-spacing: 0.2px;
    }

    /* GLOBAL BRIEFINGS 2x3 MODULE BAND */
    .briefings-section {
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      padding-top: 6px;
    }
    .section-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 5px;
    }
    .section-title {
      font-family: 'Barlow Condensed', 'Inter', sans-serif;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 1.4px;
      color: #0F172A;
      text-transform: uppercase;
    }
    .section-sub {
      font-family: 'Inter', sans-serif;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.9px;
      color: #475569;
      text-transform: uppercase;
    }
    .briefings-grid {
      flex: 1 1 auto;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      grid-template-rows: repeat(2, 1fr);
      gap: 7px 9px;
    }
    .brief-card {
      background: #EFE9DA;
      border: 1px solid #D3C9B4;
      border-radius: 4px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .brief-head {
      height: 33px;
      padding: 0 8px;
      display: flex;
      align-items: center;
      gap: 7px;
      flex: 0 0 33px;
    }
    .brief-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 24px;
    }
    .brief-meta {
      display: flex;
      flex-direction: column;
      min-width: 0;
      flex: 1;
    }
    .brief-tag {
      font-size: 7.7px;
      font-weight: 700;
      letter-spacing: 0.75px;
      color: #CBD5E1;
      text-transform: uppercase;
      line-height: 1.05;
    }
    .brief-stat {
      font-family: 'Barlow Condensed', 'Inter', sans-serif;
      font-size: 13.8px;
      font-weight: 800;
      letter-spacing: 0.7px;
      color: #FFFFFF;
      line-height: 1.1;
    }
    .brief-body-wrap {
      padding: 5px 8px 6px 8px;
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .brief-headline {
      font-family: 'Playfair Display', 'DejaVu Serif', Georgia, serif;
      font-size: 13.3px;
      font-weight: 800;
      font-variant-numeric: lining-nums;
      line-height: 1.14;
      color: #0F172A;
    }
    .brief-body {
      margin-top: 3px;
      font-size: 10.3px;
      font-weight: 500;
      line-height: 1.29;
      color: #242E3D;
    }

    /* FOOTER */
    .footer {
      flex: 0 0 auto;
      margin-top: 6px;
      padding-top: 4px;
      border-top: 1.5px solid #1E293B;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: 'Barlow Condensed', 'Inter', sans-serif;
      font-size: 10.5px;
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
        <div class="side-stamp right">22 Verified Global Dispatches</div>
      </div>
      <div class="date-ribbon">
        <span class="diamond">◆</span>
        <span>Saturday, 5 December 2026</span>
        <span class="diamond">◆</span>
      </div>
      <div class="region-deck">
        War &amp; Diplomacy · Justice · Disasters · Elections · Economy &amp; Central Banks · Tech &amp; AI · Climate &amp; UN · World Sport
      </div>
    </header>

    <section class="hero-band">
      <article class="hero-main">
        <div class="hero-art">${HERO_SVG.trim()}</div>
        <div class="kicker">
          <span class="dot" style="background:#DC2626"></span>
          <span>MIDDLE EAST · PERSIAN GULF, ISRAEL &amp; GAZA</span>
        </div>
        <h2 class="hero-headline">U.S. F-16 Down Near Strait of Hormuz; Pilot Rescued by Drone Boat</h2>
        <p class="hero-deck">
          A U.S. Air Force F-16 crashes near Hormuz as the Pentagon probes whether hostile fire or malfunction downed it; the pilot ejects safely and is picked up by an unmanned drone boat. In Israel, Gadi Eisenkot races a Dec 6 coalition deadline while storms flood Gaza camps and commanders warn a 500-troop stabilization force carries high risk.
        </p>
      </article>

      <div class="co-leads">
        <article class="co-lead top">
          <div class="co-art">${COLEAD_US_SVG.trim()}</div>
          <div>
            <div class="kicker">
              <span class="dot" style="background:#1D4ED8"></span>
              <span>NORTH AMERICA · JUSTICE &amp; G20</span>
            </div>
            <h2 class="co-headline">Fort Hood Firing Squad<br/>Cleared for Today, Dec 5</h2>
            <p class="co-summary">
              After the U.S. Supreme Court rejects an ACLU stay, former Maj. Nidal Hasan is set for execution by firing squad at Fort Hood—the first U.S. military execution since 1961. Separately, President Trump says Russia’s Putin is not expected at Florida’s G20 summit.
            </p>
          </div>
        </article>

        <article class="co-lead">
          <div class="co-art">${COLEAD_EU_SVG.trim()}</div>
          <div>
            <div class="kicker">
              <span class="dot" style="background:#C2410C"></span>
              <span>EUROPE · WAR &amp; DIPLOMACY</span>
            </div>
            <h2 class="co-headline">Kyiv Struck Overnight;<br/>Allies Press Peace Talks</h2>
            <p class="co-summary">
              Overnight Russian ballistic strikes hit Kyiv’s Dniprovskyi district, killing at least 2 and wounding 12. E5, EU, NATO and U.S. envoys urge Moscow to name a talks date as allies weigh Polish proposals to intercept Russian drones near NATO airspace.
            </p>
          </div>
        </article>
      </div>
    </section>

    <section class="continents-band">
      ${continentsHtml}
    </section>

    <section class="briefings-section">
      <div class="section-bar">
        <span class="section-title">Global Briefings · Economy, Tech, Security, Science &amp; Sport</span>
        <span class="section-sub">Six Global Beats · Verified Wire Reports</span>
      </div>
      <div class="briefings-grid">
        ${briefingsHtml}
      </div>
    </section>

    <footer class="footer">
      <span>Saturday, 5 December 2026 · All 6 Continents · 22 Verified Dispatches Across 8 Beats</span>
      <span>Sources: Reuters · AP · AFP · BBC · UN/FAO · BLS · SCOTUS · KVERT · DGCA</span>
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
