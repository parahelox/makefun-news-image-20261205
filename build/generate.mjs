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
    kicker: 'MIDDLE EAST · GULF, ISRAEL & GAZA',
    dot: '#DC2626',
    headline: ['U.S. F-16 Down Near Hormuz;', 'Pilot Rescued by Drone Boat'],
    summary:
      "A U.S. F-16 goes down near Hormuz; an unmanned drone boat rescues the ejected pilot as the cause is probed. Storms flood Gaza camps while Israel's Eisenkot faces a Dec 6 coalition deadline.",
    svg: `
      <svg viewBox="0 0 314 136" width="314" height="136" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="p1-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#051124"/>
            <stop offset="60%" stop-color="#0E2A4D"/>
            <stop offset="100%" stop-color="#143A61"/>
          </linearGradient>
          <linearGradient id="p1-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0B3357"/>
            <stop offset="100%" stop-color="#041526"/>
          </linearGradient>
          <linearGradient id="p1-beam" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.68"/>
            <stop offset="75%" stop-color="#38BDF8" stop-opacity="0.16"/>
            <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
          </linearGradient>
          <radialGradient id="p1-flare" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FEF9C3"/>
            <stop offset="42%" stop-color="#F97316" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="#DC2626" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="314" height="136" fill="url(#p1-sky)"/>
        <!-- Subtle nautical radar rings & coordinates -->
        <circle cx="157" cy="96" r="44" fill="none" stroke="#38BDF8" stroke-opacity="0.16" stroke-width="1"/>
        <circle cx="157" cy="96" r="80" fill="none" stroke="#38BDF8" stroke-opacity="0.12" stroke-width="1" stroke-dasharray="3 4"/>
        <circle cx="157" cy="96" r="118" fill="none" stroke="#38BDF8" stroke-opacity="0.08" stroke-width="1"/>
        <!-- Hormuz mountainous coastlines -->
        <path d="M0 94 L32 82 L68 89 L104 94 Z" fill="#0F2947"/>
        <path d="M214 94 L244 83 L282 88 L314 78 L314 94 Z" fill="#0F2947"/>
        <!-- Distant tanker on horizon -->
        <g transform="translate(232, 85)" fill="#081728">
          <path d="M0 9 L5 5 L56 5 L61 9 Z"/>
          <rect x="44" y="0" width="9" height="5"/>
          <rect x="47" y="-3" width="3" height="3" fill="#EF4444"/>
        </g>
        <!-- Water surface -->
        <rect x="0" y="94" width="314" height="42" fill="url(#p1-sea)"/>
        <path d="M0 103 Q28 99 56 103 T112 103 T168 103 T224 103 T280 103 T314 103" fill="none" stroke="#38BDF8" stroke-opacity="0.28" stroke-width="1.2"/>
        <path d="M0 116 Q32 112 64 116 T128 116 T192 116 T256 116 T314 116" fill="none" stroke="#38BDF8" stroke-opacity="0.18" stroke-width="1"/>
        <!-- Downed jet trajectory & splash flare -->
        <path d="M22 40 Q56 56 84 88" fill="none" stroke="#FB923C" stroke-width="1.9" stroke-dasharray="4 3" stroke-opacity="0.82"/>
        <circle cx="86" cy="90" r="17" fill="url(#p1-flare)"/>
        <!-- Searchlight cone from drone boat -->
        <polygon points="104,104 164,42 202,62 114,109" fill="url(#p1-beam)"/>
        <!-- Parachute canopy & pilot -->
        <g transform="translate(154, 42)">
          <path d="M0 16 A21 18 0 0 1 42 16 Z" fill="#F8FAFC"/>
          <path d="M9 16 A21 18 0 0 1 21 0 A21 18 0 0 1 33 16 Z" fill="#DC2626"/>
          <path d="M16 16 A21 18 0 0 1 21 0 A21 18 0 0 1 26 16 Z" fill="#F8FAFC"/>
          <line x1="2" y1="16" x2="21" y2="40" stroke="#E2E8F0" stroke-width="1"/>
          <line x1="13" y1="16" x2="21" y2="40" stroke="#E2E8F0" stroke-width="1"/>
          <line x1="29" y1="16" x2="21" y2="40" stroke="#E2E8F0" stroke-width="1"/>
          <line x1="40" y1="16" x2="21" y2="40" stroke="#E2E8F0" stroke-width="1"/>
          <circle cx="21" cy="42" r="3" fill="#FEF08A"/>
          <rect x="18" y="45" width="6" height="6.5" rx="1.5" fill="#F97316"/>
        </g>
        <!-- Unmanned drone rescue boat (USV) -->
        <g transform="translate(56, 95)">
          <path d="M0 12 L11 5 L50 5 L64 12 L55 18 L6 18 Z" fill="#F1F5F9"/>
          <path d="M14 5 L25 0 L39 0 L45 5 Z" fill="#1E293B" stroke="#94A3B8" stroke-width="0.7"/>
          <line x1="32" y1="0" x2="32" y2="-8" stroke="#CBD5E1" stroke-width="1.4"/>
          <circle cx="32" cy="-9" r="2.2" fill="#38BDF8"/>
          <path d="M-28 18 Q-12 14 8 18" fill="none" stroke="#E0F2FE" stroke-width="2.2" stroke-opacity="0.85"/>
          <path d="M-18 21 Q-2 19 16 21" fill="none" stroke="#7DD3FC" stroke-width="1.4" stroke-opacity="0.58"/>
        </g>
        <!-- Top Badges -->
        <rect x="10" y="9" width="114" height="20" rx="3" fill="#B91C1C"/>
        <text x="67" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="12" font-weight="800" letter-spacing="0.8">STRAIT OF HORMUZ</text>
        <rect x="176" y="9" width="128" height="24" rx="3" fill="#071324" fill-opacity="0.94" stroke="#F59E0B" stroke-width="1.5"/>
        <text x="240" y="25" text-anchor="middle" fill="#FEF08A" font-family="Barlow Condensed, Inter, sans-serif" font-size="13.5" font-weight="800" letter-spacing="0.7">F-16 PILOT RESCUED</text>
        <!-- Bottom companion pill -->
        <rect x="150" y="111" width="154" height="17" rx="2.5" fill="#061426" fill-opacity="0.94" stroke="#38BDF8" stroke-opacity="0.55" stroke-width="1"/>
        <text x="227" y="123" text-anchor="middle" fill="#BAE6FD" font-family="Barlow Condensed, Inter, sans-serif" font-size="10.4" font-weight="800" letter-spacing="0.5">GAZA FLOODS · ISRAEL DEC 6</text>
      </svg>
    `,
  },
  {
    id: 'north-america',
    kicker: 'NORTH AMERICA · JUSTICE & G20',
    dot: '#1D4ED8',
    headline: ['Fort Hood Firing Squad', 'Cleared for Today, Dec 5'],
    summary:
      "After the U.S. Supreme Court denies an ACLU stay, former Maj. Nidal Hasan is set for execution by firing squad—first U.S. military execution since 1961. Trump says Putin isn't expected at G20.",
    svg: `
      <svg viewBox="0 0 314 136" width="314" height="136" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="p2-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0E182D"/>
            <stop offset="56%" stop-color="#1E253D"/>
            <stop offset="100%" stop-color="#331524"/>
          </linearGradient>
          <linearGradient id="p2-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="100%" stop-color="#D97706"/>
          </linearGradient>
        </defs>
        <rect width="314" height="136" fill="url(#p2-bg)"/>
        <!-- Subtle architectural grid lines -->
        <line x1="164" y1="36" x2="164" y2="126" stroke="#F8FAFC" stroke-opacity="0.16" stroke-width="1" stroke-dasharray="3 3"/>
        <!-- U.S. Supreme Court architectural facade -->
        <g transform="translate(16, 48)">
          <polygon points="0,24 66,0 132,24" fill="#334155" stroke="#94A3B8" stroke-width="1.2"/>
          <polygon points="14,22 66,5 118,22" fill="#1E293B"/>
          <rect x="4" y="24" width="124" height="6" fill="#475569"/>
          <rect x="12" y="30" width="9" height="44" fill="#CBD5E1" fill-opacity="0.82"/>
          <rect x="34" y="30" width="9" height="44" fill="#CBD5E1" fill-opacity="0.82"/>
          <rect x="61.5" y="30" width="9" height="44" fill="#CBD5E1" fill-opacity="0.82"/>
          <rect x="89" y="30" width="9" height="44" fill="#CBD5E1" fill-opacity="0.82"/>
          <rect x="111" y="30" width="9" height="44" fill="#CBD5E1" fill-opacity="0.82"/>
          <rect x="0" y="74" width="132" height="5" fill="#64748B"/>
          <rect x="-5" y="79" width="142" height="6" fill="#475569"/>
          <!-- Dark medallion holding gilded Scales of Justice -->
          <circle cx="66" cy="50" r="22" fill="#0B1221" fill-opacity="0.94" stroke="#F59E0B" stroke-width="1.5"/>
          <line x1="66" y1="35" x2="66" y2="63" stroke="url(#p2-gold)" stroke-width="2.2"/>
          <line x1="49" y1="42" x2="83" y2="42" stroke="url(#p2-gold)" stroke-width="2"/>
          <circle cx="66" cy="34" r="2.8" fill="#FEF08A"/>
          <path d="M49 42 L44 53 L54 53 Z" fill="none" stroke="#FBBF24" stroke-width="1.2"/>
          <path d="M43 53 Q49 58 55 53 Z" fill="#F59E0B"/>
          <path d="M83 42 L78 53 L88 53 Z" fill="none" stroke="#FBBF24" stroke-width="1.2"/>
          <path d="M77 53 Q83 58 89 53 Z" fill="#F59E0B"/>
        </g>
        <!-- Right: Texas military emblem & time stamp -->
        <g transform="translate(240, 82)">
          <circle cx="0" cy="0" r="27" fill="#180C14" stroke="#EF4444" stroke-width="1.8"/>
          <circle cx="0" cy="0" r="21.5" fill="none" stroke="#FCA5A5" stroke-opacity="0.4" stroke-width="1" stroke-dasharray="2 3"/>
          <polygon points="0,-16 4,-4.5 16,-4.5 6,2.5 9.5,14 0,7 -9.5,14 -6,2.5 -16,-4.5 -4,-4.5" fill="#F59E0B"/>
        </g>
        <rect x="190" y="112" width="100" height="17" rx="2.5" fill="#2A0E16" stroke="#F87171" stroke-width="1.1"/>
        <text x="240" y="124" text-anchor="middle" fill="#FECACA" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.2" font-weight="800" letter-spacing="0.8">SET: 1:00 PM CST</text>
        <!-- Top Badges -->
        <rect x="10" y="9" width="114" height="20" rx="3" fill="#1E40AF"/>
        <text x="67" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="12" font-weight="800" letter-spacing="0.8">FORT HOOD, TEXAS</text>
        <rect x="176" y="9" width="128" height="36" rx="3" fill="#140C14" fill-opacity="0.95" stroke="#EF4444" stroke-width="1.6"/>
        <text x="240" y="27" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="17.5" font-weight="800" letter-spacing="0.6">FIRST IN 65 YRS</text>
        <text x="240" y="40" text-anchor="middle" fill="#FCA5A5" font-family="Inter, sans-serif" font-size="8.6" font-weight="700" letter-spacing="0.7">SCOTUS DENIES STAY</text>
      </svg>
    `,
  },
  {
    id: 'europe',
    kicker: 'EUROPE · WAR & DIPLOMACY',
    dot: '#C2410C',
    headline: ['Kyiv Hit Overnight; Allies', 'Press Moscow on Talks'],
    summary:
      "Overnight Russian ballistic strikes hit Kyiv's Dniprovskyi district (2 dead, 12 hurt). E5, EU, NATO & U.S. envoys press Russia for talks as the 57-nation OSCE closes with no 2027 chair.",
    svg: `
      <svg viewBox="0 0 314 136" width="314" height="136" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="p3-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#081229"/>
            <stop offset="65%" stop-color="#182954"/>
            <stop offset="100%" stop-color="#271F3C"/>
          </linearGradient>
          <radialGradient id="p3-burst" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FEF9C3"/>
            <stop offset="40%" stop-color="#F97316" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#DC2626" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="314" height="136" fill="url(#p3-sky)"/>
        <!-- Air defense radar dome arcs -->
        <path d="M20 128 A124 124 0 0 1 262 128" fill="none" stroke="#60A5FA" stroke-opacity="0.25" stroke-width="1.2" stroke-dasharray="4 4"/>
        <path d="M56 128 A88 88 0 0 1 226 128" fill="none" stroke="#60A5FA" stroke-opacity="0.18" stroke-width="1"/>
        <!-- Incoming missile arcs -->
        <path d="M294 28 Q216 42 130 62" fill="none" stroke="#FB7185" stroke-width="2.1" stroke-dasharray="5 3"/>
        <path d="M276 50 Q210 64 152 88" fill="none" stroke="#F87171" stroke-width="1.7" stroke-opacity="0.82"/>
        <!-- Intercept burst -->
        <circle cx="128" cy="63" r="24" fill="url(#p3-burst)"/>
        <polygon points="128,47 131.5,58.5 144,63 131.5,67.5 128,79 124.5,67.5 112,63 124.5,58.5" fill="#FEF9C3"/>
        <!-- Kyiv skyline silhouettes with domes & residential towers -->
        <g fill="#0A101E">
          <rect x="0" y="106" width="314" height="30"/>
          <rect x="14" y="88" width="24" height="24"/>
          <rect x="44" y="79" width="28" height="33"/>
          <rect x="78" y="92" width="20" height="20"/>
          <path d="M108 106 L108 88 Q119 74 130 88 L130 106 Z"/>
          <line x1="119" y1="71" x2="119" y2="79" stroke="#FBBF24" stroke-width="1.5"/>
          <rect x="140" y="84" width="26" height="28"/>
          <rect x="172" y="91" width="22" height="21"/>
          <rect x="200" y="82" width="30" height="30"/>
          <rect x="238" y="93" width="24" height="19"/>
          <rect x="268" y="86" width="34" height="26"/>
        </g>
        <!-- Lit residential windows -->
        <g fill="#FDE68A" fill-opacity="0.72">
          <rect x="49" y="85" width="4" height="4"/><rect x="57" y="85" width="4" height="4"/>
          <rect x="49" y="94" width="4" height="4"/><rect x="63" y="94" width="4" height="4"/>
          <rect x="146" y="90" width="4" height="4"/><rect x="155" y="96" width="4" height="4"/>
          <rect x="206" y="88" width="4" height="4"/><rect x="216" y="88" width="4" height="4"/>
        </g>
        <circle cx="152" cy="88" r="11" fill="url(#p3-burst)"/>
        <!-- Top Badges -->
        <rect x="10" y="9" width="104" height="20" rx="3" fill="#B91C1C"/>
        <text x="62" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="12" font-weight="800" letter-spacing="0.8">KYIV OVERNIGHT</text>
        <rect x="172" y="9" width="132" height="35" rx="3" fill="#0B1325" fill-opacity="0.95" stroke="#F59E0B" stroke-width="1.5"/>
        <text x="238" y="26.5" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="16.5" font-weight="800" letter-spacing="0.6">2 DEAD · 12 HURT</text>
        <text x="238" y="39" text-anchor="middle" fill="#FDE68A" font-family="Inter, sans-serif" font-size="8.4" font-weight="700" letter-spacing="0.6">DNIPROVSKYI STRIKES</text>
        <!-- Bottom diplomacy chip -->
        <rect x="146" y="110" width="158" height="18" rx="2.5" fill="#0F172A" fill-opacity="0.95" stroke="#60A5FA" stroke-width="1.2"/>
        <text x="225" y="122.5" text-anchor="middle" fill="#DBEAFE" font-family="Barlow Condensed, Inter, sans-serif" font-size="10.8" font-weight="800" letter-spacing="0.7">E5 · NATO · US · OSCE CRISIS</text>
      </svg>
    `,
  },
  {
    id: 'east-asia',
    kicker: 'EAST ASIA · DISASTER & TECH',
    dot: '#EA580C',
    headline: ['Fujian Tunnel Blaze Kills 22;', 'U.S. Probes AI Chip Smuggling'],
    summary:
      "State media confirm 22 dead and 4 hospitalized after a truck catches fire in Ningde's Jikeng Tunnel on Fujian's Shenhai Expressway; U.S. lawmakers probe restricted Nvidia GB300 chips in Shanghai.",
    svg: `
      <svg viewBox="0 0 314 136" width="314" height="136" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="p4-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#131B22"/>
            <stop offset="100%" stop-color="#2A211B"/>
          </linearGradient>
          <radialGradient id="p4-fire" cx="50%" cy="72%" r="58%">
            <stop offset="0%" stop-color="#FEF9C3"/>
            <stop offset="35%" stop-color="#FB923C"/>
            <stop offset="74%" stop-color="#DC2626" stop-opacity="0.88"/>
            <stop offset="100%" stop-color="#1C1917" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="314" height="136" fill="url(#p4-sky)"/>
        <!-- Layered Fujian mountain ridges -->
        <path d="M0 110 L0 50 L46 28 L104 42 L152 24 L208 42 L268 30 L314 50 L314 110 Z" fill="#1E2C28"/>
        <path d="M0 110 L0 66 L64 46 L150 40 L244 52 L314 68 L314 110 Z" fill="#15211E"/>
        <!-- Concrete tunnel facade -->
        <rect x="58" y="48" width="144" height="62" rx="4" fill="#3F3F46" stroke="#71717A" stroke-width="1.2"/>
        <!-- Tunnel portal arch with blazing radial firelight -->
        <path d="M78 110 L78 82 A52 34 0 0 1 182 82 L182 110 Z" fill="#0C0A09"/>
        <path d="M78 110 L78 82 A52 34 0 0 1 182 82 L182 110 Z" fill="url(#p4-fire)"/>
        <!-- Silhouetted semi-trailer truck inside blazing tunnel -->
        <g fill="#1C0C08" fill-opacity="0.9">
          <rect x="105" y="88" width="44" height="17" rx="1.5"/>
          <path d="M149 92 L160 92 L163 98 L163 105 L149 105 Z"/>
          <circle cx="113" cy="106" r="3.2"/><circle cx="141" cy="106" r="3.2"/><circle cx="157" cy="106" r="3.2"/>
        </g>
        <!-- Smoke curls inside top of arch -->
        <g fill="#78716C" fill-opacity="0.4">
          <circle cx="116" cy="74" r="10"/><circle cx="138" cy="70" r="12"/><circle cx="152" cy="76" r="9"/>
        </g>
        <!-- Highway apron -->
        <polygon points="78,110 182,110 242,136 18,136" fill="#15171C"/>
        <line x1="130" y1="112" x2="130" y2="134" stroke="#FBBF24" stroke-width="2" stroke-dasharray="5 4"/>
        <!-- Flashing responder beacons -->
        <circle cx="42" cy="120" r="11" fill="#EF4444" fill-opacity="0.38"/><circle cx="42" cy="120" r="3.8" fill="#EF4444"/>
        <circle cx="216" cy="120" r="11" fill="#3B82F6" fill-opacity="0.4"/><circle cx="216" cy="120" r="3.8" fill="#60A5FA"/>
        <!-- Tunnel lintel sign -->
        <rect x="88" y="52" width="84" height="12" rx="2" fill="#18181B" stroke="#A1A1AA" stroke-width="0.8"/>
        <text x="130" y="61" text-anchor="middle" fill="#F4F4F5" font-family="Barlow Condensed, Inter, sans-serif" font-size="8.8" font-weight="800" letter-spacing="0.8">JIKENG TUNNEL</text>
        <!-- Top Badges -->
        <rect x="10" y="9" width="102" height="20" rx="3" fill="#0F766E"/>
        <text x="61" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="12" font-weight="800" letter-spacing="0.8">NINGDE, FUJIAN</text>
        <rect x="202" y="9" width="102" height="40" rx="3" fill="#1A0B0B" fill-opacity="0.96" stroke="#EF4444" stroke-width="1.6"/>
        <text x="253" y="31" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="23" font-weight="800" letter-spacing="0.6">22 DEAD</text>
        <text x="253" y="44" text-anchor="middle" fill="#FCA5A5" font-family="Inter, sans-serif" font-size="8.5" font-weight="700" letter-spacing="0.5">4 HOSPITALIZED</text>
        <!-- Bottom AI chip probe companion pill -->
        <rect x="180" y="111" width="124" height="17" rx="2.5" fill="#1E1436" fill-opacity="0.94" stroke="#A78BFA" stroke-width="1"/>
        <text x="242" y="123" text-anchor="middle" fill="#DDD6FE" font-family="Barlow Condensed, Inter, sans-serif" font-size="10.4" font-weight="800" letter-spacing="0.6">NVIDIA GB300 PROBE</text>
      </svg>
    `,
  },
  {
    id: 'africa',
    kicker: 'AFRICA · ELECTIONS & CRISIS',
    dot: '#15803D',
    headline: ['The Gambia Votes With Marbles;', 'Sudan & Tunisia Crisis Alerts'],
    summary:
      'Polls open Dec 5 in The Gambia as incumbent Adama Barrow faces six rivals under ECOWAS and AU watch; UN warns famine flashes red in Sudan as 23 migrants die in a boat sinking off Tunisia.',
    svg: `
      <svg viewBox="0 0 314 136" width="314" height="136" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="p5-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#06221B"/>
            <stop offset="65%" stop-color="#10392E"/>
            <stop offset="100%" stop-color="#18281D"/>
          </linearGradient>
          <radialGradient id="p5-marble" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="45%" stop-color="#BAE6FD"/>
            <stop offset="100%" stop-color="#0284C7"/>
          </radialGradient>
        </defs>
        <rect width="314" height="136" fill="url(#p5-bg)"/>
        <!-- Subtle Gambia river wave motif -->
        <path d="M0 106 Q62 98 118 106 T236 104 T314 108" fill="none" stroke="#34D399" stroke-opacity="0.18" stroke-width="6"/>
        <rect x="0" y="108" width="314" height="28" fill="#091C16"/>
        <!-- Four iconic Gambian metallic marble ballot drums -->
        <g transform="translate(28, 62)">
          <rect x="0" y="6" width="46" height="44" rx="3" fill="#B91C1C" stroke="#FCA5A5" stroke-width="1"/>
          <ellipse cx="23" cy="6" rx="23" ry="5" fill="#DC2626" stroke="#FCA5A5" stroke-width="0.9"/>
          <rect x="18" y="-2" width="10" height="8" rx="1" fill="#7F1D1D"/>
          <rect x="9" y="19" width="28" height="14" rx="2" fill="#FEF2F2" fill-opacity="0.92"/>
        </g>
        <g transform="translate(92, 56)">
          <rect x="0" y="6" width="50" height="50" rx="3" fill="#D97706" stroke="#FDE68A" stroke-width="1.3"/>
          <ellipse cx="25" cy="6" rx="25" ry="5.5" fill="#F59E0B" stroke="#FEF08A" stroke-width="1"/>
          <rect x="19" y="-3" width="12" height="9" rx="1.5" fill="#92400E" stroke="#FDE68A" stroke-width="0.8"/>
          <rect x="10" y="21" width="30" height="15" rx="2" fill="#FFFBEB" fill-opacity="0.96"/>
          <circle cx="25" cy="28.5" r="4.2" fill="#D97706"/>
        </g>
        <g transform="translate(160, 62)">
          <rect x="0" y="6" width="46" height="44" rx="3" fill="#1D4ED8" stroke="#93C5FD" stroke-width="1"/>
          <ellipse cx="23" cy="6" rx="23" ry="5" fill="#2563EB" stroke="#93C5FD" stroke-width="0.9"/>
          <rect x="18" y="-2" width="10" height="8" rx="1" fill="#1E3A8A"/>
          <rect x="9" y="19" width="28" height="14" rx="2" fill="#EFF6FF" fill-opacity="0.92"/>
        </g>
        <g transform="translate(224, 62)">
          <rect x="0" y="6" width="46" height="44" rx="3" fill="#15803D" stroke="#86EFAC" stroke-width="1"/>
          <ellipse cx="23" cy="6" rx="23" ry="5" fill="#16A34A" stroke="#86EFAC" stroke-width="0.9"/>
          <rect x="18" y="-2" width="10" height="8" rx="1" fill="#14532D"/>
          <rect x="9" y="19" width="28" height="14" rx="2" fill="#F0FDF4" fill-opacity="0.92"/>
        </g>
        <!-- Glass marble mid-drop -->
        <line x1="117" y1="30" x2="117" y2="47" stroke="#E0F2FE" stroke-width="1.6" stroke-dasharray="3 2"/>
        <circle cx="117" cy="39" r="8.8" fill="url(#p5-marble)" stroke="#FFFFFF" stroke-width="1.3"/>
        <!-- Bottom regional crisis ribbon -->
        <rect x="10" y="114" width="294" height="16" rx="2.5" fill="#200E12" stroke="#F87171" stroke-opacity="0.6" stroke-width="1"/>
        <text x="157" y="125.5" text-anchor="middle" fill="#FECACA" font-family="Barlow Condensed, Inter, sans-serif" font-size="10.4" font-weight="800" letter-spacing="0.6">TUNISIA: 23 MIGRANTS DIE  ·  SUDAN FAMINE ALERT</text>
        <!-- Top Badges -->
        <rect x="10" y="9" width="114" height="20" rx="3" fill="#15803D"/>
        <text x="67" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="12" font-weight="800" letter-spacing="0.8">THE GAMBIA · DEC 5</text>
        <rect x="178" y="9" width="126" height="36" rx="3" fill="#071C16" fill-opacity="0.95" stroke="#F59E0B" stroke-width="1.5"/>
        <text x="241" y="27" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="17.5" font-weight="800" letter-spacing="0.7">7 CANDIDATES</text>
        <text x="241" y="40" text-anchor="middle" fill="#A7F3D0" font-family="Inter, sans-serif" font-size="8.4" font-weight="700" letter-spacing="0.6">MARBLE VOTE · ECOWAS</text>
      </svg>
    `,
  },
  {
    id: 'south-asia',
    kicker: 'SOUTH ASIA · ECONOMY & AVIATION',
    dot: '#BE123C',
    headline: ['India Hikes Rate to 6.0%;', 'SpiceJet Halts All Flights'],
    summary:
      "India's RBI delivers a surprise 50 bps rate hike to 6.0% amid inflation pressures, while budget carrier SpiceJet grounds scheduled flights Dec 5–10 following a $114M UK court ruling.",
    svg: `
      <svg viewBox="0 0 314 136" width="314" height="136" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="p6-left" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0A2229"/>
            <stop offset="100%" stop-color="#0F353B"/>
          </linearGradient>
          <linearGradient id="p6-right" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#131D30"/>
            <stop offset="100%" stop-color="#22314A"/>
          </linearGradient>
        </defs>
        <!-- Left half: RBI Rate Hike data chart -->
        <rect x="0" y="0" width="132" height="136" fill="url(#p6-left)"/>
        <line x1="12" y1="98" x2="120" y2="98" stroke="#64748B" stroke-width="1"/>
        <line x1="12" y1="74" x2="120" y2="74" stroke="#34D399" stroke-opacity="0.2" stroke-width="1" stroke-dasharray="2 3"/>
        <rect x="18" y="80" width="22" height="18" rx="1.5" fill="#1E4E57"/>
        <rect x="48" y="72" width="22" height="26" rx="1.5" fill="#0F766E"/>
        <rect x="78" y="54" width="30" height="44" rx="2" fill="#10B981" stroke="#A7F3D0" stroke-width="1.2"/>
        <text x="93" y="79" text-anchor="middle" fill="#042F2E" font-family="Barlow Condensed, Inter, sans-serif" font-size="13.5" font-weight="800">6.0%</text>
        <path d="M29 76 L59 68 L93 48" fill="none" stroke="#FDE047" stroke-width="2" stroke-linecap="round"/>
        <polygon points="96,46 87,47 92,54" fill="#FDE047"/>
        <rect x="10" y="106" width="112" height="21" rx="2.5" fill="#061A1E" stroke="#34D399" stroke-width="1.1"/>
        <text x="66" y="120.5" text-anchor="middle" fill="#A7F3D0" font-family="Barlow Condensed, Inter, sans-serif" font-size="12.8" font-weight="800" letter-spacing="0.7">RBI +50 bps HIKE</text>
        <!-- Right half: Grounded SpiceJet jet -->
        <rect x="132" y="0" width="182" height="136" fill="url(#p6-right)"/>
        <line x1="132" y1="0" x2="132" y2="136" stroke="#E2E8F0" stroke-opacity="0.32" stroke-width="1.3"/>
        <rect x="132" y="106" width="182" height="30" fill="#0B111B"/>
        <line x1="132" y1="106" x2="314" y2="106" stroke="#64748B" stroke-width="1.1"/>
        <line x1="142" y1="120" x2="304" y2="120" stroke="#FBBF24" stroke-width="2" stroke-dasharray="10 8" stroke-opacity="0.7"/>
        <g transform="translate(136, 61) scale(0.80)">
          <path d="M18 22 L4 2 L24 2 L42 22 Z" fill="#DC2626"/>
          <path d="M18 22 L148 22 Q168 22 178 30 Q180 34 172 36 L22 36 L14 28 Z" fill="#F1F5F9"/>
          <rect x="24" y="31" width="144" height="3.5" fill="#DC2626"/>
          <path d="M156 24 L167 24 L171 28 L156 28 Z" fill="#0F172A"/>
          <g fill="#334155">
            <rect x="46" y="25" width="4" height="3.5"/><rect x="56" y="25" width="4" height="3.5"/>
            <rect x="66" y="25" width="4" height="3.5"/><rect x="76" y="25" width="4" height="3.5"/>
            <rect x="86" y="25" width="4" height="3.5"/><rect x="96" y="25" width="4" height="3.5"/>
            <rect x="106" y="25" width="4" height="3.5"/><rect x="116" y="25" width="4" height="3.5"/>
            <rect x="126" y="25" width="4" height="3.5"/><rect x="136" y="25" width="4" height="3.5"/>
          </g>
          <path d="M78 33 L118 33 L106 39 L70 39 Z" fill="#CBD5E1"/>
          <line x1="154" y1="36" x2="154" y2="46" stroke="#94A3B8" stroke-width="2.2"/>
          <circle cx="154" cy="46" r="3.4" fill="#1E293B" stroke="#CBD5E1" stroke-width="1"/>
          <line x1="96" y1="39" x2="96" y2="46" stroke="#94A3B8" stroke-width="2.2"/>
          <circle cx="96" cy="46" r="3.4" fill="#1E293B" stroke="#CBD5E1" stroke-width="1"/>
        </g>
        <!-- Runway barricade -->
        <rect x="274" y="96" width="30" height="7" rx="1.5" fill="#DC2626" stroke="#FEF08A" stroke-width="1"/>
        <line x1="280" y1="96" x2="285" y2="103" stroke="#FEF08A" stroke-width="2"/>
        <line x1="292" y1="96" x2="297" y2="103" stroke="#FEF08A" stroke-width="2"/>
        <!-- Top Badges -->
        <rect x="10" y="9" width="112" height="20" rx="3" fill="#0F766E"/>
        <text x="66" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.8" font-weight="800" letter-spacing="0.8">INDIA CENTRAL BANK</text>
        <rect x="184" y="9" width="120" height="40" rx="3" fill="#1B0A10" fill-opacity="0.96" stroke="#F43F5E" stroke-width="1.6"/>
        <text x="244" y="30" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="19.5" font-weight="800" letter-spacing="0.7">DEC 5–10</text>
        <text x="244" y="43" text-anchor="middle" fill="#FDA4AF" font-family="Inter, sans-serif" font-size="8.4" font-weight="700" letter-spacing="0.5">SPICEJET GROUNDED</text>
      </svg>
    `,
  },
  {
    id: 'oceania',
    kicker: 'OCEANIA · CLIMATE & AID',
    dot: '#D97706',
    headline: ['Sydney Tops 41°C Under Fire', 'Bans; Fiji Gets FJD $4M Aid'],
    summary:
      "Early-summer heat pushes western Sydney past 41°C under total fire bans, while Australia pledges FJD $4M in Suva on Dec 5 to support water and farm relief in Fiji's El Niño drought.",
    svg: `
      <svg viewBox="0 0 314 136" width="314" height="136" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="p7-left" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#072E3B"/>
            <stop offset="100%" stop-color="#0E5366"/>
          </linearGradient>
          <linearGradient id="p7-right" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6B1D1A"/>
            <stop offset="52%" stop-color="#C2410C"/>
            <stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
          <radialGradient id="p7-sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FEF9C3"/>
            <stop offset="68%" stop-color="#FDE047"/>
            <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <!-- Left half: Fiji drought aid -->
        <rect x="0" y="0" width="142" height="136" fill="url(#p7-left)"/>
        <path d="M20 93 Q38 80 60 85 Q70 92 62 101 Q42 105 20 93 Z" fill="#15803D" stroke="#86EFAC" stroke-width="1"/>
        <path d="M78 79 Q96 69 116 75 Q113 85 94 87 Z" fill="#15803D" stroke="#86EFAC" stroke-width="0.9"/>
        <path d="M70 40 C70 40 53 61 53 72 A17 17 0 0 0 87 72 C87 61 70 40 70 40 Z" fill="#38BDF8" fill-opacity="0.95" stroke="#E0F2FE" stroke-width="1.4"/>
        <path d="M64 72 A6 6 0 0 0 70 78" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="10" y="110" width="122" height="18" rx="2.5" fill="#05212A" fill-opacity="0.95" stroke="#38BDF8" stroke-width="1.1"/>
        <text x="71" y="123" text-anchor="middle" fill="#E0F2FE" font-family="Barlow Condensed, Inter, sans-serif" font-size="12.4" font-weight="800" letter-spacing="0.7">FJD $4M WATER AID</text>
        <!-- Right half: Sydney 41°C heatwave -->
        <rect x="142" y="0" width="172" height="136" fill="url(#p7-right)"/>
        <line x1="142" y1="0" x2="142" y2="136" stroke="#FFFBEB" stroke-opacity="0.4" stroke-width="1.4"/>
        <circle cx="214" cy="76" r="36" fill="url(#p7-sun)"/>
        <circle cx="214" cy="76" r="22" fill="#FEF08A"/>
        <g fill="#1F0D09">
          <rect x="142" y="114" width="172" height="22"/>
          <path d="M146 114 Q183 74 220 114" fill="none" stroke="#1F0D09" stroke-width="4.4"/>
          <line x1="150" y1="104" x2="216" y2="104" stroke="#1F0D09" stroke-width="3.2"/>
          <rect x="146" y="91" width="7" height="23"/>
          <rect x="213" y="91" width="7" height="23"/>
          <path d="M228 114 Q240 84 255 114 Z" stroke="#FDE68A" stroke-opacity="0.58" stroke-width="1"/>
          <path d="M246 114 Q262 75 281 114 Z" stroke="#FDE68A" stroke-opacity="0.68" stroke-width="1"/>
          <path d="M273 114 Q287 87 304 114 Z" stroke="#FDE68A" stroke-opacity="0.58" stroke-width="1"/>
        </g>
        <!-- Top Badges -->
        <rect x="10" y="9" width="122" height="20" rx="3" fill="#0E7490"/>
        <text x="71" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.5" font-weight="800" letter-spacing="0.7">FIJI EL NIÑO DROUGHT</text>
        <rect x="214" y="9" width="90" height="40" rx="3" fill="#2A0A0A" fill-opacity="0.96" stroke="#FBBF24" stroke-width="1.5"/>
        <text x="259" y="31" text-anchor="middle" fill="#FEF08A" font-family="Barlow Condensed, Inter, sans-serif" font-size="23" font-weight="800" letter-spacing="0.5">41°C+</text>
        <text x="259" y="43" text-anchor="middle" fill="#FED7AA" font-family="Inter, sans-serif" font-size="8.5" font-weight="700" letter-spacing="0.6">SYDNEY HEAT</text>
      </svg>
    `,
  },
  {
    id: 'latin-america',
    kicker: 'LATIN AMERICA · POLITICS & TRADE',
    dot: '#0369A1',
    headline: ['Leaflets Dropped Over Havana;', 'Brazil Warns on Mercosur'],
    summary:
      "Cuba condemns an airspace breach and scrambles jets after a plane drops pro-democracy flyers on Havana; Brazil's Lula warns Mercosur is unraveling over bilateral trade pacts.",
    svg: `
      <svg viewBox="0 0 314 136" width="314" height="136" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="p8-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#07243B"/>
            <stop offset="65%" stop-color="#0D4769"/>
            <stop offset="100%" stop-color="#08324E"/>
          </linearGradient>
          <linearGradient id="p8-beam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#FEF08A" stop-opacity="0.48"/>
            <stop offset="100%" stop-color="#FEF08A" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="194" height="136" fill="url(#p8-sky)"/>
        <rect x="0" y="108" width="194" height="28" fill="#041F33"/>
        <path d="M0 108 L194 108" stroke="#38BDF8" stroke-opacity="0.4" stroke-width="1.2"/>
        <polygon points="151,71 194,55 194,85 151,75" fill="url(#p8-beam)"/>
        <g fill="#0A1726">
          <rect x="16" y="90" width="24" height="18"/>
          <rect x="44" y="83" width="18" height="25"/>
          <rect x="66" y="94" width="28" height="14"/>
          <polygon points="134,108 139,73 149,73 154,108"/>
          <rect x="137" y="69" width="14" height="5" fill="#FDE047"/>
          <path d="M138 69 Q144 62 150 69 Z"/>
        </g>
        <g transform="translate(82, 41) scale(1.18) rotate(-8)">
          <path d="M0 6 L26 2 L32 5 L26 8 L0 9 Z" fill="#FFFFFF"/>
          <polygon points="10,4 18,-5 22,-5 18,4" fill="#CBD5E1"/>
          <polygon points="12,8 20,16 24,16 18,8" fill="#E2E8F0"/>
          <polygon points="0,6 -4,1 -1,1 4,6" fill="#38BDF8"/>
        </g>
        <g fill="#FFFFFF" fill-opacity="0.95">
          <rect x="58" y="61" width="7.5" height="4.8" transform="rotate(-18 58 61)"/>
          <rect x="76" y="69" width="7.5" height="4.8" transform="rotate(14 76 69)"/>
          <rect x="48" y="76" width="7.5" height="4.8" transform="rotate(22 48 76)"/>
          <rect x="94" y="75" width="7.5" height="4.8" transform="rotate(-12 94 75)"/>
          <rect x="68" y="83" width="7.5" height="4.8" transform="rotate(-24 68 83)"/>
          <rect x="108" y="85" width="7" height="4.4" transform="rotate(16 108 85)"/>
          <rect x="86" y="93" width="7" height="4.4" transform="rotate(-8 86 93)"/>
          <rect x="120" y="65" width="7" height="4.4" transform="rotate(25 120 65)"/>
        </g>
        <!-- Right 1/3: Mercosur rift -->
        <rect x="194" y="0" width="120" height="136" fill="#131E24"/>
        <line x1="194" y1="0" x2="194" y2="136" stroke="#E2E8F0" stroke-opacity="0.32" stroke-width="1.3"/>
        <g transform="translate(212, 47)">
          <path d="M22 4 L58 10 L70 34 L50 52 L22 44 L14 22 Z" fill="#15803D" stroke="#86EFAC" stroke-width="1.1"/>
          <text x="42" y="33" text-anchor="middle" fill="#DCFCE7" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.5" font-weight="800">BR</text>
          <path d="M18 50 L49 58 L35 81 L21 77 L14 60 Z" fill="#1D4ED8" stroke="#93C5FD" stroke-width="1.1"/>
          <text x="31" y="67.5" text-anchor="middle" fill="#DBEAFE" font-family="Barlow Condensed, Inter, sans-serif" font-size="8.4" font-weight="800">AR·UY</text>
          <polyline points="8,43 24,48 36,46 48,55 62,52 74,56" fill="none" stroke="#FBBF24" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
        <!-- Top Badges -->
        <rect x="10" y="9" width="112" height="20" rx="3" fill="#0369A1"/>
        <text x="66" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="12" font-weight="800" letter-spacing="0.8">HAVANA AIRSPACE</text>
        <rect x="202" y="9" width="102" height="33" rx="3" fill="#1C1917" fill-opacity="0.96" stroke="#F59E0B" stroke-width="1.5"/>
        <text x="253" y="24.5" text-anchor="middle" fill="#FDE68A" font-family="Barlow Condensed, Inter, sans-serif" font-size="13.5" font-weight="800" letter-spacing="0.7">MERCOSUR RIFT</text>
        <text x="253" y="36.5" text-anchor="middle" fill="#D6D3D1" font-family="Inter, sans-serif" font-size="8" font-weight="700" letter-spacing="0.5">BRAZIL WARNING</text>
      </svg>
    `,
  },
  {
    id: 'earth-global',
    kicker: 'EARTH, NUCLEAR & UN · GLOBAL',
    dot: '#9A3412',
    headline: ['Shiveluch 10 km Plume; Sarov', 'Blast Kills 5; UN Soil Day'],
    summary:
      "Kamchatka's Shiveluch volcano triggers a Red aviation alert with a 10 km plume; a blast at Russia's Sarov nuclear center kills 5 (no radiation leak); UN marks World Soil Day Dec 5.",
    svg: `
      <svg viewBox="0 0 314 136" width="314" height="136" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="p9-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#172138"/>
            <stop offset="62%" stop-color="#2C2436"/>
            <stop offset="100%" stop-color="#3D221B"/>
          </linearGradient>
          <radialGradient id="p9-lava" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="45%" stop-color="#FB923C"/>
            <stop offset="100%" stop-color="#DC2626" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="p9-ash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#B5AEA8"/>
            <stop offset="55%" stop-color="#7D7670"/>
            <stop offset="100%" stop-color="#57534E"/>
          </linearGradient>
        </defs>
        <rect width="314" height="136" fill="url(#p9-sky)"/>
        <line x1="16" y1="33" x2="298" y2="33" stroke="#FCA5A5" stroke-opacity="0.4" stroke-width="1.1" stroke-dasharray="3 3"/>
        <line x1="16" y1="68" x2="298" y2="68" stroke="#CBD5E1" stroke-opacity="0.18" stroke-width="1" stroke-dasharray="2 4"/>
        <!-- Volumetric rim-lit 10 km ash column -->
        <g>
          <ellipse cx="136" cy="40" rx="56" ry="15" fill="url(#p9-ash)" stroke="#E7E5E4" stroke-opacity="0.48" stroke-width="1"/>
          <ellipse cx="118" cy="52" rx="28" ry="13" fill="#7D7670" stroke="#D6D3D1" stroke-opacity="0.32" stroke-width="0.9"/>
          <ellipse cx="148" cy="54" rx="24" ry="12" fill="#918A83" stroke="#E7E5E4" stroke-opacity="0.32" stroke-width="0.9"/>
          <polygon points="116,90 124,52 146,52 154,90" fill="#68615B"/>
          <ellipse cx="135" cy="64" rx="22" ry="7" fill="#F97316" fill-opacity="0.36"/>
        </g>
        <circle cx="135" cy="86" r="20" fill="url(#p9-lava)"/>
        <!-- Shiveluch stratovolcano cone -->
        <polygon points="56,115 124,84 146,84 216,115" fill="#1C1917"/>
        <polygon points="124,84 114,98 124,95 130,104 135,92 146,97 146,84" fill="#F1F5F9" fill-opacity="0.82"/>
        <path d="M126 84 L135 89 L144 84" fill="none" stroke="#FDE047" stroke-width="2.5"/>
        <!-- Rerouted North Pacific jet path -->
        <path d="M196 90 Q242 74 294 60" fill="none" stroke="#38BDF8" stroke-width="1.8" stroke-dasharray="4 3"/>
        <polygon points="296,59 286,57 289,64" fill="#38BDF8"/>
        <!-- Altitude vertical gauge -->
        <line x1="25" y1="33" x2="25" y2="108" stroke="#FECACA" stroke-width="1.5"/>
        <line x1="20" y1="33" x2="30" y2="33" stroke="#FECACA" stroke-width="1.5"/>
        <line x1="20" y1="108" x2="30" y2="108" stroke="#FECACA" stroke-width="1.5"/>
        <text x="33" y="54" fill="#FEF2F2" font-family="Barlow Condensed, Inter, sans-serif" font-size="12.2" font-weight="800">10 KM</text>
        <!-- Bottom split UN Soil Day + Sarov ribbon -->
        <rect x="0" y="115" width="314" height="21" fill="#133527"/>
        <line x1="0" y1="115" x2="314" y2="115" stroke="#34D399" stroke-opacity="0.68" stroke-width="1.1"/>
        <text x="157" y="129" text-anchor="middle" fill="#ECFDF5" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.2" font-weight="800" letter-spacing="0.8">SAROV BLAST: 5 DEAD  ·  UN WORLD SOIL DAY (DEC 5)</text>
        <!-- Top Badges -->
        <rect x="10" y="9" width="114" height="20" rx="3" fill="#9A3412"/>
        <text x="67" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="11.8" font-weight="800" letter-spacing="0.8">KAMCHATKA, RUSSIA</text>
        <rect x="192" y="9" width="112" height="40" rx="3" fill="#1C0909" fill-opacity="0.96" stroke="#EF4444" stroke-width="1.6"/>
        <text x="248" y="29" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Inter, sans-serif" font-size="19.5" font-weight="800" letter-spacing="0.7">10 KM ASH</text>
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
    .masthead { flex: 0 0 auto; }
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
      font-size: 11.8px;
      font-weight: 800;
      letter-spacing: 1.4px;
      color: #374151;
      text-transform: uppercase;
      width: 188px;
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
    .diamond { color: #EF4444; font-size: 12px; line-height: 1; }
    .region-deck {
      text-align: center;
      font-family: 'Inter', sans-serif;
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: 1.15px;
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
      padding: 4px 8px 5px 8px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .card:nth-child(3n+1) { padding-left: 0; }
    .card:nth-child(3n) { padding-right: 0; }
    .card.border-right { border-right: 1px solid #D5CCB8; }
    .card.border-bottom { border-bottom: 1px solid #D5CCB8; }
    .card:nth-child(n+4) { padding-top: 6px; }
    .art-frame {
      width: 100%;
      height: 136px;
      border-radius: 4px;
      overflow: hidden;
      border: 1px solid rgba(15, 23, 42, 0.24);
      background: #0F172A;
      flex: 0 0 136px;
    }
    .art-frame svg { width: 100%; height: 100%; display: block; }
    .kicker {
      display: flex;
      align-items: center;
      gap: 5px;
      margin-top: 6px;
      font-family: 'Inter', sans-serif;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 0.7px;
      color: #475569;
      text-transform: uppercase;
      line-height: 1.1;
    }
    .dot { width: 6px; height: 6px; border-radius: 50%; flex: 0 0 6px; }
    .headline {
      margin-top: 3px;
      font-family: 'Playfair Display', 'DejaVu Serif', Georgia, serif;
      font-size: 17.2px;
      font-weight: 800;
      font-variant-numeric: lining-nums;
      line-height: 1.15;
      color: #0F172A;
      letter-spacing: -0.15px;
    }
    .summary {
      margin-top: 4px;
      font-family: 'Inter', 'DejaVu Sans', sans-serif;
      font-size: 11.4px;
      font-weight: 500;
      line-height: 1.33;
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
        Middle East · North America · Europe · East Asia · Africa · South Asia · Oceania · Latin America · Earth &amp; UN
      </div>
    </header>
    <section class="grid">
      ${cardsHtml}
    </section>
    <footer class="footer">
      <span>Saturday, 5 December 2026 · All 6 Continents · Economy, Diplomacy, Justice, Tech &amp; Climate</span>
      <span>Sources: Reuters · AP · AFP · BBC · UN/FAO · RBI · SCOTUS · KVERT · DGCA</span>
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
