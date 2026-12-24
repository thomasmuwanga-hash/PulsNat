import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  BookOpen,
  Clock,
  Flag,
  Sun,
  Moon,
  Settings,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  Strikethrough,
  Search,
  ShieldCheck,
  X,
  Heart,
  Infinity as InfinityIcon,
  Coins,
  Award,
  Shield,
  Volume2,
  VolumeX,
  Highlighter,
  FileText,
  Activity,
  BookMarked,
  Send,
  Download,
  RefreshCw,
  BarChart2,
  Brain,
  Calculator,
  Lock,
  Star,
  MapPin,
  Compass,
  ChevronDown,
  ChevronUp,
  Info,
  Columns,
  Check,
  Grid,
  Layers,
  Gamepad2,
  MessageSquare,
  Gift,
  Trophy,
  User,
  LogIn,
  LogOut,
  Users
} from 'lucide-react';

// ============================================================================
// 0. SUPABASE & GLOBALER WARTUNGSMODUS
// ============================================================================
const SUPABASE_URL = 'https://osydegblwwhvufwxzdek.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9zeWRlZ2Jsd3dodnVmd3h6ZGVrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgxMTg4MjEsImV4cCI6MjExMzY5NDgyMX0.3U_bV-ETxZFY6lz1nv8ZvWu-ssRlhWH4rqRCOmebkVo';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Setze GLOBAL_MAINTENANCE_MODE auf false, sobald PulsNat öffentlich starten soll.
const GLOBAL_MAINTENANCE_MODE = true;
const ADMIN_SECRET_PIN = '2027';
const ADMIN_UNLOCK_KEY = 'pulsnat_admin_unlocked';

// ISO-Kalenderwoche berechnen (z. B. "2026-W52")
function getCurrentWeekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function getPreviousWeekKey(date = new Date()) {
  const prev = new Date(date.getTime() - 7 * 86400000);
  return getCurrentWeekKey(prev);
}

// ============================================================================
// 1. WEB-AUDIO-SOUNDSYSTEM (0% - 200% LAUTSTÄRKE, OHNE EXTERNE DATEIEN)
// ============================================================================

const SoundEngine = {
  ctx: null,
  volume: 80,
  muted: false,
  ensure() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  },
  tone(freq, dur, type = 'sine', baseVol = 0.04, delay = 0) {
    if (this.muted || this.volume <= 0) return;
    try {
      this.ensure();
      if (!this.ctx) return;
      const gainVal = Math.min(0.42, baseVol * (this.volume / 100));
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);
      gain.gain.setValueAtTime(0.0008, this.ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(gainVal, this.ctx.currentTime + delay + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + delay + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(this.ctx.currentTime + delay);
      osc.stop(this.ctx.currentTime + delay + dur + 0.02);
    } catch {
      // Web Audio blockiert
    }
  },
  ok() {
    this.tone(523.25, 0.11, 'sine', 0.045, 0);
    this.tone(659.25, 0.15, 'sine', 0.045, 0.07);
  },
  err() {
    this.tone(220, 0.14, 'triangle', 0.045, 0);
    this.tone(175, 0.16, 'triangle', 0.04, 0.08);
  },
  coin() {
    this.tone(987.77, 0.08, 'sine', 0.045, 0);
    this.tone(1318.5, 0.16, 'sine', 0.045, 0.06);
  },
  win() {
    this.tone(523.25, 0.15, 'sine', 0.045, 0);
    this.tone(659.25, 0.15, 'sine', 0.045, 0.08);
    this.tone(783.99, 0.18, 'sine', 0.05, 0.16);
    this.tone(1046.5, 0.26, 'sine', 0.045, 0.24);
  }
};

// ============================================================================
// 2. MASKOTTCHEN "PULS" (ANIMIERTE SVG-HERZSCHLAG-FIGUR, 4 AUSDRÜCKE)
// ============================================================================

const PULS_SKINS = {
  classic: { name: 'Klassisch Blutrot', fill: '#991B1B', stroke: '#7F1D1D', accent: '#FCA5A5' },
  clinic: { name: 'Klinikblau', fill: '#1D4ED8', stroke: '#1E3A8A', accent: '#93C5FD' },
  night: { name: 'Nachtschicht Schiefer', fill: '#1E293B', stroke: '#0F172A', accent: '#F87171' }
};

function PulsMascot({ mood = 'neutral', skin = 'classic', size = 64, className = '' }) {
  const palette = PULS_SKINS[skin] || PULS_SKINS.classic;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      role="img"
      aria-label={`Maskottchen Puls, Ausdruck: ${mood}`}
      className={`shrink-0 ${className}`}
    >
      <style>{`
        @keyframes pulsnatHeartbeat {
          0%, 100% { transform: scale(1); }
          14% { transform: scale(1.06); }
          28% { transform: scale(1); }
          42% { transform: scale(1.04); }
          56% { transform: scale(1); }
        }
        .puls-beat {
          transform-origin: 40px 42px;
          animation: pulsnatHeartbeat 1.8s ease-in-out infinite;
        }
      `}</style>
      <g className="puls-beat">
        <path
          d="M40 69C40 69 12 52 12 30.5C12 20.5 19.8 13 29 13C34.4 13 38.2 15.8 40 19.2C41.8 15.8 45.6 13 51 13C60.2 13 68 20.5 68 30.5C68 52 40 69 40 69Z"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth="2.5"
        />
        <path
          d="M21 50H30L34 42L39 56L44 45L47 50H59"
          stroke={palette.accent}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.88"
        />
        {mood === 'neutral' && (
          <>
            <circle cx="31" cy="31" r="3" fill="#FFFFFF" />
            <circle cx="49" cy="31" r="3" fill="#FFFFFF" />
            <path d="M35 38Q40 41 45 38" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          </>
        )}
        {mood === 'happy' && (
          <>
            <path d="M27.5 31.5Q31 27.5 34.5 31.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M45.5 31.5Q49 27.5 52.5 31.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M33.5 37Q40 43.5 46.5 37" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}
        {mood === 'thinking' && (
          <>
            <circle cx="31" cy="31" r="2.8" fill="#FFFFFF" />
            <circle cx="49" cy="29.5" r="3.2" fill="#FFFFFF" />
            <line x1="27" y1="25" x2="34" y2="26" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="45" y1="24" x2="53" y2="23" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="36" y1="38.5" x2="44" y2="37.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          </>
        )}
        {mood === 'alert' && (
          <>
            <circle cx="31" cy="31" r="3.4" fill="#FFFFFF" />
            <circle cx="49" cy="31" r="3.4" fill="#FFFFFF" />
            <circle cx="31" cy="31" r="1.4" fill="#0F172A" />
            <circle cx="49" cy="31" r="1.4" fill="#0F172A" />
            <path d="M34.5 40Q40 35.5 45.5 40" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  );
}

// ============================================================================
// 3. KARRIERESTUFEN, EKG-KURVE & FORMAT-HILFSFUNKTIONEN
// ============================================================================

const CAREER_LEVELS = [
  { level: 1, title: 'Ersthelfer', minXp: 0 },
  { level: 2, title: 'Sanitäter', minXp: 150 },
  { level: 3, title: 'Famulant', minXp: 350 },
  { level: 4, title: 'PJler', minXp: 650 },
  { level: 5, title: 'Assistenzarzt', minXp: 1050 },
  { level: 6, title: 'Facharzt', minXp: 1550 },
  { level: 7, title: 'Oberarzt', minXp: 2200 },
  { level: 8, title: 'Chefarzt / Chefärztin', minXp: 3000 }
];

function getCareerProgress(xp) {
  let current = CAREER_LEVELS[0];
  let next = CAREER_LEVELS[1];
  for (let i = 0; i < CAREER_LEVELS.length; i++) {
    if (xp >= CAREER_LEVELS[i].minXp) {
      current = CAREER_LEVELS[i];
      next = CAREER_LEVELS[i + 1] || null;
    }
  }
  const pct = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;
  return { current, next, pct };
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function EkgProgressChart({ xp, streak, darkMode }) {
  const strength = Math.min(1, (xp + streak * 60) / 1200);
  const amp = Math.round(14 + strength * 24);
  const base = 52;
  const beat = (x) =>
    `L ${x + 12} ${base} L ${x + 18} ${base - 4} L ${x + 24} ${base} L ${x + 30} ${base + 5} L ${x + 36} ${base - amp} L ${x + 42} ${base + 9} L ${x + 48} ${base} L ${x + 60} ${base - 6} L ${x + 70} ${base}`;
  const pathD = `M 0 ${base} ${beat(10)} ${beat(100)} ${beat(190)} ${beat(280)} L 380 ${base}`;

  return (
    <div className={`rounded-xl border p-3.5 ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
      <div className="flex items-center justify-between text-xs font-bold mb-1.5">
        <span className="flex items-center gap-1.5 text-red-800 dark:text-red-400">
          <Activity className="w-4 h-4" />
          EKG-Fortschrittskurve
        </span>
        <span className={darkMode ? 'text-slate-400' : 'text-slate-600'}>
          Signal: {Math.round(35 + strength * 65)} % · Serie: {streak} Tag(e)
        </span>
      </div>
      <svg viewBox="0 0 380 84" className="w-full h-20" role="img" aria-label="EKG-Fortschrittskurve deines Lernstands">
        {[20, 40, 60].map((y) => (
          <line key={y} x1="0" y1={y} x2="380" y2={y} stroke={darkMode ? '#1E293B' : '#E2E8F0'} strokeWidth="1" />
        ))}
        {[40, 80, 120, 160, 200, 240, 280, 320, 360].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="84" stroke={darkMode ? '#1E293B' : '#E2E8F0'} strokeWidth="1" />
        ))}
        <path
          d={pathD}
          fill="none"
          stroke="#991B1B"
          strokeWidth={2.2 + strength * 1.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

// ============================================================================
// 4. LEHRBUCH-DATENBANK (ALLE 14 UNTERKAPITEL, SVGS, KARTEIKARTEN, GLOSSAR)
// ============================================================================

const SUBTESTS = [
  { id: 'nat', name: 'Naturwiss. Kenntnisse', short: '40 Aufg. · 60 Min. · Bio, Chemie, Physik' },
  { id: 'mednat', name: 'Med.-nat. Grundverständnis', short: '20 Aufg. · 50 Min. · Wirkungsketten' },
  { id: 'quanti', name: 'Quantitative Probleme', short: '20 Aufg. · 50 Min. · Einheiten & Formeln' },
  { id: 'fakten', name: 'Fakten lernen', short: '20 Aufg. · 6+7 Min. · 2-Phasen-Simulator' },
  { id: 'text', name: 'Textverständnis', short: '20 Aufg. · 50 Min. · Mit Markierfunktion' },
  { id: 'dia', name: 'Diagramme & Tabellen', short: '20 Aufg. · 50 Min. · Daten & Statistik' },
  { id: 'arith', name: 'Arithmetisches Problemlösen', short: '16 Aufg. · 25 Min. · Ohne Rechner' }
];

const CHAPTERS_DB = [
  {
    id: '1.1',
    subtest: 'nat',
    chapterTitle: 'Kapitel 1: Naturwissenschaftliche Kenntnisse',
    title: '1.1 Chemie: Atombau, Isotope und Periodensystem',
    intro: 'Radioaktives Iod-131 zerstört gezielt Schilddrüsentumorzellen, während stabiles Iod-127 im Speisesalz harmlos ist. Chemisch verhalten sich beide identisch – der gesamte Unterschied liegt in vier ungeladenen Neutronen im Kern.',
    simple: 'Jedes Atom besteht aus Protonen und Neutronen im Kern sowie Elektronen in der Hülle. Die Protonenzahl bestimmt das Element eindeutig. Im Periodensystem zeigt die Zeile die Schalenzahl und die Spalte die Valenzelektronen.',
    steps: [
      'Ordnungszahl Z = Protonenzahl (legt das Element fest). Massenzahl A = Protonen + Neutronen. Neutronenzahl N = A - Z.',
      'Isotope haben dieselbe Protonenzahl, aber verschiedene Neutronenzahlen (Wasserstoff: Protium 0 n, Deuterium 1 n, Tritium 2 n).',
      'Perioden (Zeilen 1-7) = Anzahl der Elektronenschalen. Hauptgruppen (Spalten I-VIII) = Anzahl der Valenzelektronen.',
      'Elektronegativität (EN, Maximum: Fluor) und erste Ionisierungsenergie (IE, Maximum: Helium inkl. Edelgase) steigen nach rechts und oben.'
    ],
    examples: [
      'Nuklearmedizin: Iod-131 (53 Protonen, 78 Neutronen) wird wegen identischer Elektronenhülle genauso von der Schilddrüse aufgenommen wie Iod-127 (74 Neutronen).',
      'Elektrolyte: Natrium (1. HG) gibt 1 Elektron zu Na+ ab; Chlor (7. HG) nimmt 1 Elektron zu Cl- auf.'
    ],
    mnemonic: 'Ka+ion hat ein Plus im „t“ (positiv). Fluor fängt Bindungselektronen (max. EN), Helium hält sein Elektron am festesten (max. IE).',
    mistakes: [
      'Helium als elektronegativstes Element ankreuzen (richtig: Fluor; Helium hat max. IE).',
      'Massenzahl A direkt als Neutronenzahl ablesen statt N = A - Z zu rechnen.',
      'Bei Ca2+ zwei Elektronen addieren statt zwei Elektronen abzuziehen.'
    ],
    summary: 'Protonenzahl = Element; A - Z = Neutronen; Isotope variieren in N; Periode = Schalen; Hauptgruppe = Valenzelektronen; max. EN = Fluor, max. IE = Helium.',
    glossary: [
      { term: 'Ordnungszahl (Z)', def: 'Anzahl der Protonen im Atomkern; legt das chemische Element eindeutig fest.' },
      { term: 'Isotope', def: 'Atome desselben Elements mit gleicher Protonenzahl, aber unterschiedlicher Neutronenzahl.' },
      { term: 'Elektronegativität (EN)', def: 'Fähigkeit eines Atoms, gemeinsame Bindungselektronen anzuziehen (Max: Fluor).' },
      { term: 'Ionisierungsenergie (IE)', def: 'Energie zum Entfernen eines Elektrons aus einem freien Atom (Max: Helium).' }
    ],
    svgCaption: 'Abb. 1.1: Kohlenstoff-12-Schalenmodell links und periodische Trends (EN & IE) rechts.',
    svgAria: 'Schaubild eines Kohlenstoff-12-Atoms mit 6 Protonen, 6 Neutronen und 6 Elektronen sowie Trendpfeilen im Periodensystem zu Fluor und Helium',
    flashcards: [
      { q: 'Wie berechnet man die Neutronenzahl N?', a: 'N = Massenzahl A minus Ordnungszahl Z.' },
      { q: 'Welches Element hat die höchste EN, welches die höchste IE?', a: 'Höchste EN: Fluor. Höchste erste IE: Helium.' },
      { q: 'Was zeigen Periode und Hauptgruppe im PSE an?', a: 'Periode = Anzahl Elektronenschalen. Hauptgruppe = Anzahl Valenzelektronen.' }
    ]
  },
  {
    id: '1.2',
    subtest: 'nat',
    chapterTitle: 'Kapitel 1: Naturwissenschaftliche Kenntnisse',
    title: '1.2 Biologie: Ohr, Hörphysiologie und Hörstörungen',
    intro: 'Beim Landeanflug im Flugzeug öffnet der Druckausgleich die Eustachische Röhre zwischen Rachen und Mittelohr. Derselbe Gang lässt bei Kindern allerdings auch Schnupfenkeime ins Mittelohr aufsteigen.',
    simple: 'Das Außenohr fängt Schall ein, das Mittelohr verstärkt ihn über drei Gehörknöchelchen, und im Innenohr wandeln Haarzellen der Cochlea Flüssigkeitswellen in elektrische Signale für den Hörnerv um.',
    steps: [
      'Weg des Schalls: Ohrmuschel -> Gehörgang -> Trommelfell -> Hammer -> Amboss -> Steigbügel -> ovales Fenster -> Cochlea -> Haarzellen -> Hörnerv.',
      'Eustachische Röhre verbindet das luftgefüllte Mittelohr mit dem Rachen zum Druckausgleich.',
      'Tonotopie: Hohe Frequenzen werden an der Cochlea-Basis verarbeitet und fallen bei Lärm-/Altersschäden zuerst aus. Haarzellschäden sind irreversibel.',
      'Audiogramm: Schallleitungsstörung (Außen-/Mittelohr) = Knochenleitung normal, Luftleitung schlecht. Schallempfindungsstörung (Innenohr) = beide Kurven fallen gemeinsam ab.'
    ],
    examples: [
      'Paukenerguss bei Kindern: Flüssigkeit hinter dem Trommelfell dämpft die Mechanik (reversible Schallleitungsstörung).',
      'Konzert ohne Gehörschutz: Überlastung basaler Haarzellen führt zu Hochtonabfall in Luft- und Knochenleitung (Schallempfindungsstörung).'
    ],
    mnemonic: 'Gehörknöchelchen: H-A-S wie der Hase (Hammer -> Amboss -> Steigbügel).',
    mistakes: [
      'Eustachische Röhre dem Innenohr statt dem Mittelohr zuordnen.',
      'Audiogramm-Achse falsch lesen: 0 dB (gutes Hören) steht oben, 80 dB (Hörverlust) steht unten.',
      'Ovales Fenster (Eingang am Steigbügel) mit rundem Fenster (Druckausgleich) verwechseln.'
    ],
    summary: 'Außen- und Mittelohr leiten Schall mechanisch; die Cochlea wandelt ihn über nicht regenerierbare Haarzellen um. Die Knochenleitung trennt im Audiogramm Leitungs- von Empfindungsstörungen.',
    glossary: [
      { term: 'Cochlea', def: 'Flüssigkeitsgefüllte Hörschnecke im Innenohr mit dem Corti-Organ.' },
      { term: 'Eustachische Röhre', def: 'Verbindung zwischen Mittelohr und Nasen-Rachen-Raum zum Druckausgleich.' },
      { term: 'Schallleitungsstörung', def: 'Störung in Außen- oder Mittelohr; Knochenleitung bleibt normal.' },
      { term: 'Schallempfindungsstörung', def: 'Schädigung von Innenohr/Hörnerv; Luft- und Knochenleitung fallen gemeinsam ab.' }
    ],
    svgCaption: 'Abb. 1.2: Schallweg durch Außen-, Mittel- und Innenohr sowie Vergleichs-Audiogramm.',
    svgAria: 'Schaubild des Schallwegs und Vergleich zweier Tonaudiogramme für Schallleitungs- und Schallempfindungsstörung',
    flashcards: [
      { q: 'Nenne die Reihenfolge der drei Gehörknöchelchen.', a: 'Hammer (Malleus) -> Amboss (Incus) -> Steigbügel (Stapes).' },
      { q: 'Wie sieht eine Schallleitungsstörung im Audiogramm aus?', a: 'Knochenleitung ist normal, Luftleitung deutlich schlechter (Air-Bone-Gap).' },
      { q: 'Welche Frequenzen fallen bei Innenohrschäden typischerweise zuerst aus?', a: 'Hohe Frequenzen (an der Basis der Cochlea); der Schaden ist irreversibel.' }
    ]
  },
  {
    id: '1.3',
    subtest: 'nat',
    chapterTitle: 'Kapitel 1: Naturwissenschaftliche Kenntnisse',
    title: '1.3 Biologie: Zellbiologie, Biomembran und Stofftransport',
    intro: 'Wird versehentlich reines destilliertes Wasser statt 0,9 % Kochsalzlösung infundiert, platzen rote Blutkörperchen binnen Minuten durch Osmose (Hämolyse).',
    simple: 'Eukaryotische Zellen trennen Aufgaben über Organellen. Ihre Phospholipid-Doppelschicht steuert passiven Transport (Diffusion, Osmose ohne ATP) und aktiven Transport (mit ATP gegen das Gefälle).',
    steps: [
      'Organellen: Zellkern (DNA), Mitochondrien (ATP), rER (Proteine), sER (Lipide/Entgiftung), Golgi (Sortierung), Lysosomen (Abbau im sauren Milieu).',
      'Biomembran: Phospholipid-Doppelschicht (hydrophile Köpfe außen/innen, hydrophobe Schwänze im Inneren).',
      'Osmose: Wasser wandert passiv zur höheren Teilchenkonzentration. Hypoton -> Zelle platzt; isoton (0,9 % NaCl) -> stabil; hyperton -> Zelle schrumpft.',
      'Aktiver Transport: Die Na+/K+-ATPase pumpt pro 1 ATP genau 3 Na+ aus der Zelle hinaus und 2 K+ hinein.'
    ],
    examples: [
      'Infusionstherapie: 0,9 % NaCl ist isoton zum Blutplasma (~308 mosmol/l) und schützt Erythrozyten.',
      'Alltag: Gesalzene Gurkenscheiben verlieren durch die hypertone Umgebung Wasser und werden weich.'
    ],
    mnemonic: '3-2-1-NOKIA: 3 Natrium Out (raus), 2 Kalium In (rein), 1 ATP verbraucht. Osmose: „Wasser folgt dem Salz“.',
    mistakes: [
      'Hypoton/hyperton auf das Zellinnere statt auf die Umgebungslösung beziehen.',
      'Erleichterte Diffusion (mit Kanalprotein, aber ohne ATP) mit aktivem Transport verwechseln.'
    ],
    summary: 'Organellen sichern die Kompartimentierung. Osmose bewegt Wasser passiv Richtung höherer Teilchenkonzentration; die Na+/K+-Pumpe hält unter ATP-Verbrauch das Ruhepotenzial aufrecht.',
    glossary: [
      { term: 'Osmose', def: 'Passiver Wasserfluss durch eine semipermeable Membran zur höheren Teilchenkonzentration.' },
      { term: 'Hämolyse', def: 'Platzen roter Blutkörperchen in hypotoner Umgebung.' },
      { term: 'Na+/K+-ATPase', def: 'Primär aktiver Transporter: 3 Na+ raus, 2 K+ rein pro 1 ATP.' }
    ],
    svgCaption: 'Abb. 1.3: Eukaryotische Zelle links und passiver vs. aktiver Membrantransport rechts.',
    svgAria: 'Schaubild einer eukaryotischen Zelle mit Organellen sowie einer Biomembran mit Diffusion und Natrium-Kalium-Pumpe',
    flashcards: [
      { q: 'Was passiert mit Erythrozyten in hypotoner Lösung?', a: 'Wasser strömt durch Osmose ein -> Zellen schwellen an und platzen (Hämolyse).' },
      { q: 'Wie lautet die Stöchiometrie der Na+/K+-ATPase?', a: '3 Na+ raus, 2 K+ rein, 1 ATP verbraucht.' },
      { q: 'Welche Aufgabe haben Lysosomen?', a: 'Enzymatischer Abbau von Zellabfällen und Erregern im sauren Milieu.' }
    ]
  },
  {
    id: '1.4',
    subtest: 'nat',
    chapterTitle: 'Kapitel 1: Naturwissenschaftliche Kenntnisse',
    title: '1.4 Physik: Druck, Hagen-Poiseuille und Elektrizitätslehre',
    intro: 'Halbiert sich der Innenradius eines Herzkranzgefäßes durch Ablagerungen, steigt der Strömungswiderstand nicht auf das Doppelte, sondern auf das 16-Fache.',
    simple: 'Druck ist Kraft pro Fläche (p = F/A). In Blutgefäßen hängt der Widerstand extrem stark von der vierten Potenz des Radius ab (r^4). Im Stromkreis verknüpft U = R * I Spannung, Widerstand und Stromstärke.',
    steps: [
      'Druck: p = F / A (1 Pa = 1 N/m^2). Hydrostatischer Druck: p = rho * g * h (hängt nur von der Höhe h ab).',
      'Kontinuitätsgleichung: A1 * v1 = A2 * v2 (großer Gesamtquerschnitt der Kapillaren -> langsame Strömung für Gasaustausch).',
      'Hagen-Poiseuille: R = (8 * eta * l) / (pi * r^4). Halber Radius -> (1/2)^4 = 1/16 im Nenner -> 16-facher Widerstand.',
      'Ohmsches Gesetz: U = R * I. Reihe: R_ges = R1 + R2. Parallel: 1/R_ges = 1/R1 + 1/R2 (immer kleiner als kleinster Einzelwiderstand).'
    ],
    examples: [
      'Blutdruckmessung: Hängt der Arm 30 cm unter Herzhöhe, verfälscht der hydrostatische Druck den Wert um ca. +23 mmHg.',
      'Parallelschaltung: Zwei 10-Ohm-Widerstände parallel ergeben exakt 5 Ohm Gesamtwiderstand.'
    ],
    mnemonic: 'URI (U = R * I). „In der Reihe wird addiert, parallel wird reduziert.“',
    mistakes: [
      'Radius-Änderung quadratisch (r^2) statt hoch vier (r^4) rechnen.',
      'Bei Parallelschaltung am Ende den Kehrwert vergessen (1/R_ges statt R_ges).'
    ],
    summary: 'Hydrostatischer Druck wächst linear mit der Höhe; Strömungswiderstand wächst mit 1/r^4; parallele Widerstände senken den Gesamtwiderstand unter den kleinsten Einzelwert.',
    glossary: [
      { term: 'Hydrostatischer Druck', def: 'Druck durch Eigengewicht einer Flüssigkeitssäule (p = rho * g * h).' },
      { term: 'Hagen-Poiseuille', def: 'Gesetz für laminare Strömung viskoser Flüssigkeiten (R proportional 1/r^4).' },
      { term: 'Ohmsches Gesetz', def: 'Zusammenhang zwischen Spannung, Widerstand und Stromstärke (U = R * I).' }
    ],
    svgCaption: 'Abb. 1.4: Radius-Halbierung (16-facher Widerstand) links und Schaltungen rechts.',
    svgAria: 'Vergleichsgrafik des Strömungswiderstands nach Hagen-Poiseuille sowie Reihen- und Parallelschaltung elektrischer Widerstände',
    flashcards: [
      { q: 'Wie ändert sich R nach Hagen-Poiseuille bei halbem Gefäßradius?', a: 'Der Widerstand steigt auf das 16-Fache (da r^4 im Nenner steht).' },
      { q: 'Wie groß ist R_ges bei zwei parallelgeschalteten 10-Ohm-Widerständen?', a: '5 Ohm (1/10 + 1/10 = 2/10 -> Kehrwert = 5).' },
      { q: 'Warum fließt Blut in Kapillaren am langsamsten?', a: 'Weil Milliarden paralleler Kapillaren einen riesigen Gesamtquerschnitt A haben (A * v = konstant).' }
    ]
  },
  {
    id: '2.1',
    subtest: 'mednat',
    chapterTitle: 'Kapitel 2: Med.-nat. Grundverständnis',
    title: '2.1 Wirkungsketten und Rückkopplungssysteme',
    intro: '„Hormon X hemmt Enzym Y, das den Abbau von Botenstoff Z blockiert.“ Wer solche Sätze im Kopf rät, tappt in die Falle der doppelten Verneinung – mit drei Pfeilen am Rand ist die Lösung in 10 Sekunden sicher.',
    simple: 'Es zählt ausschließlich die Textlogik (Textimmanenz). Übersetze jeden Satz sofort in eine Pfeilkette mit Plus (+) für Förderung und Minus (-) für Hemmung.',
    steps: [
      'Textimmanenz: Eigenes Vorwissen komplett ausblenden; nur die vorgegebene Textlogik gilt.',
      'Pfeilnotation: Förderung = (+), Hemmung = (-), „Abbau“ wirkt selbst wie ein (-).',
      'Vorzeichenregel: Gerade Anzahl an Minuszeichen (0, 2, 4) = Netto-Steigerung; ungerade Anzahl (1, 3, 5) = Netto-Senkung.',
      'Negative Rückkopplung: Das Endprodukt (z. B. T3/T4) hemmt seinen eigenen Start (Hypothalamus/Hypophyse) und stabilisiert das System.'
    ],
    examples: [
      'Schilddrüsenunterfunktion: Wenig T3/T4 -> negative Rückkopplung entfällt -> gesunde Hypophyse schüttet massiv TSH aus.',
      'Heizungsthermostat: Zu warm -> Heizung aus (negative Rückkopplung).'
    ],
    mnemonic: '„Zähle die Minuszeichen!“ Gerade = Anstieg, ungerade = Abfall.',
    mistakes: [
      'Das Wort „Abbau“ überlesen (Hemmung eines Abbaus führt zum Anstieg!).',
      'Absolutheitswörter wie „immer“ oder „ausschließlich“ in den Optionen übersehen.'
    ],
    summary: 'Pfeilketten mit Plus/Minus und das Zählen von Hemmungen lösen selbst vierstufige Regulationssysteme und Rückkopplungsschleifen fehlerfrei.',
    glossary: [
      { term: 'Textimmanenz', def: 'Lösung ausschließlich auf Basis der im Text gegebenen Informationen ohne Vorwissen.' },
      { term: 'Doppelte Negation', def: 'Hemmung einer Hemmung ergibt insgesamt eine Aktivierung.' },
      { term: 'Negative Rückkopplung', def: 'Endprodukt bremst den Anfang der Kette zur Stabilisierung.' }
    ],
    svgCaption: 'Abb. 2.1: Negative Rückkopplung am Modell der Hypothalamus-Hypophysen-Schilddrüsen-Achse.',
    svgAria: 'Ablaufdiagramm der negativen Rückkopplung von Hypothalamus über Hypophyse zur Schilddrüse',
    flashcards: [
      { q: 'Was passiert mit Stoff Z, wenn sein Abbau gehemmt wird?', a: 'Seine Konzentration steigt (doppelte Negation: Minus mal Minus = Plus).' },
      { q: 'Warum ist TSH bei primärer Schilddrüsenunterfunktion erhöht?', a: 'Weil wenig T3/T4 die negative Rückkopplung auf die Hypophyse aufhebt.' }
    ]
  },
  {
    id: '2.2',
    subtest: 'mednat',
    chapterTitle: 'Kapitel 2: Med.-nat. Grundverständnis',
    title: '2.2 Aussagenkombinationen (I / II / III) und Logik',
    intro: 'Bei I/II/III-Aufgaben reicht oft die Prüfung einer einzigen gezielten Aussage, um sofort drei der fünf Antwortoptionen zu streichen.',
    simple: 'Prüfe zuerst die Aussage, die in 2 oder 3 Optionen vorkommt. Unterscheide streng zwischen notwendigen und hinreichenden Bedingungen und vermeide unzulässige Umkehrschlüsse.',
    steps: [
      'Ausschlussverfahren: Wähle die Aussage (I, II oder III), die das Antwortfeld halbiert.',
      'Hinreichend („Wenn A, dann B“): A allein genügt für B.',
      'Notwendig („Nur wenn A, dann B“): Ohne A ist B unmöglich.',
      'Gegenschluss (Kontraposition): Aus „Wenn A -> B“ folgt zwingend „Wenn NICHT B -> NICHT A“, aber niemals „Wenn B -> A“.'
    ],
    examples: [
      'Regen -> nasse Straße: Trockene Straße beweist „kein Regen“ (Gegenschluss); nasse Straße beweist nicht „Regen“ (Umkehrschluss falsch).',
      'Ist Aussage II falsch, scheiden alle Optionen mit II sofort aus – oft bleibt nur noch eine einzige Option übrig.'
    ],
    mnemonic: '„WENN A -> B, dann NICHT B -> NICHT A.“',
    mistakes: [
      'Nach zwei richtigen Aussagen vorschnell „Nur I und II“ wählen, ohne III zu prüfen.',
      'Verneinungen in der Fragestellung („trifft NICHT zu“) überlesen.'
    ],
    summary: 'Gezieltes Ausschließen spart bis zu 40 % Zeit; Kontraposition ist erlaubt, der einfache Umkehrschluss fast immer falsch.',
    glossary: [
      { term: 'Kontraposition', def: 'Logisch gleichwertige Umkehrung mit doppelter Verneinung (nicht B -> nicht A).' },
      { term: 'Ausschlussverfahren', def: 'Systematisches Streichen mehrerer Optionen durch Prüfen einer einzelnen Aussage.' }
    ],
    svgCaption: 'Abb. 2.2: Entscheidungsbaum für das schnelle Ausschlussverfahren bei I/II/III-Aufgaben.',
    svgAria: 'Entscheidungsbaum zum Streichen von Antwortoptionen bei Aussagenkombinationen',
    flashcards: [
      { q: 'Wie lautet der zulässige Gegenschluss zu „Wenn A, dann B“?', a: '„Wenn nicht B, dann nicht A“ (Kontraposition).' },
      { q: 'Welche Aussage prüft man bei I/II/III-Aufgaben zuerst?', a: 'Diejenige, die in 2 oder 3 Antwortoptionen vorkommt, um maximal viele Optionen auszuschließen.' }
    ]
  },
  {
    id: '3.1',
    subtest: 'quanti',
    chapterTitle: 'Kapitel 3: Quantitative & formale Probleme',
    title: '3.1 Einheiten, Dreisatz und Mischungskreuz',
    intro: 'Bei der Perfusor-Berechnung auf der Intensivstation bedeutet ein einziger Kommafehler zwischen Mikrogramm und Milligramm eine 1000-fache Überdosierung.',
    simple: 'Arbeite strikt nach Gegeben -> Gesucht -> Einheiten vereinheitlichen -> Rechnen. Metrische Standard-Präfixe springen in 1000er-Schritten.',
    steps: [
      'Präfixe: Giga (10^9), Mega (10^6), Kilo (10^3), Basis (10^0), Milli (10^-3), Mikro (10^-6), Nano (10^-9).',
      'Flächen/Volumen: 1 m^2 = 10.000 cm^2; 1 m^3 = 1000 l = 1.000.000 cm^3.',
      'Dreisatz: Direkt („je mehr, desto mehr“) vs. antiproportional („je mehr, desto weniger“ -> links mal, rechts geteilt).',
      'Mischungskreuz: Volumenverhältnis V1 : V2 = |c_Ziel - c2| : |c1 - c_Ziel|.'
    ],
    examples: [
      'Perfusor: 80 kg * 5 ug/(kg*min) = 400 ug/min = 24 mg/h -> bei 1 mg/ml genau 24 ml/h.',
      'Mischungskreuz: 90 % Alkohol + 0 % Wasser zu 70 % -> 70 Teile Alkohol : 20 Teile Wasser.'
    ],
    mnemonic: 'Kilo - Basis - Milli - Mikro - Nano: jeder Sprung nach rechts = geteilt durch 1000.',
    mistakes: [
      '1,5 Stunden als 150 Minuten statt 90 Minuten rechnen.',
      'Anteile im Mischungskreuz oben und unten vertauschen.'
    ],
    summary: 'Saubere Zehnerpotenzen, klare Trennung von direktem und indirektem Dreisatz sowie das Mischungskreuz decken den Großteil aller Dosierungsaufgaben ab.',
    glossary: [
      { term: 'Mischungskreuz', def: 'Grafisches Schema zur Bestimmung des Volumenverhältnisses zweier Konzentrationen.' },
      { term: 'Antiproportionalität', def: 'Produkt zweier Größen bleibt konstant (doppelte Gerätezahl = halbe Zeit).' }
    ],
    svgCaption: 'Abb. 3.1: Zehnerpotenz-Skala (Giga bis Nano) und visuelles Mischungskreuz.',
    svgAria: 'Infografik mit metrischer Zehnerpotenz-Skala oben und Mischungskreuz unten',
    flashcards: [
      { q: 'Wie viel Mikrogramm sind 2,5 mg?', a: '2.500 ug (Faktor 1000 von Milli zu Mikro).' },
      { q: 'Wie viele cm^2 sind 1 m^2?', a: '10.000 cm^2 (100 cm * 100 cm).' }
    ]
  },
  {
    id: '3.2',
    subtest: 'quanti',
    chapterTitle: 'Kapitel 3: Quantitative & formale Probleme',
    title: '3.2 Formelumstellung, Potenzen, pH und Halbwertszeit',
    intro: 'Nach zwei Halbwertszeiten ist ein Medikament nicht zu 0 % abgebaut, sondern noch zu exakt 25 % im Blut vorhanden.',
    simple: 'Stelle Formeln schrittweise mit Einheiten-Probe um. Beherrsche Potenzgesetze, den logarithmischen pH-Wert (1 Schritt = Faktor 10) und exponentiellen Zerfall.',
    steps: [
      'Formelumstellung: Zuerst Summen/Differenzen, dann Produkte/Quotienten, zuletzt Potenzen/Wurzeln lösen.',
      'Potenzen: a^m * a^n = a^(m+n); a^m / a^n = a^(m-n); a^-n = 1 / a^n.',
      'pH-Wert: pH = -log10([H+]). 1 pH-Einheit = Faktor 10; 2 pH-Einheiten = Faktor 100.',
      'Halbwertszeit: N(t) = N0 * (1/2)^n mit n = t / t_1/2 (100% -> 50% -> 25% -> 12,5% -> 6,25%).'
    ],
    examples: [
      '400 mg Wirkstoff, t_1/2 = 4 h -> nach 12 h (n = 3) bleiben 400 / 8 = 50 mg.',
      'Verdünnung von pH 1 um Faktor 100 -> neuer pH-Wert = 3.'
    ],
    mnemonic: '1 pH-Schritt = Faktor 10, 2 Schritte = Faktor 100, 3 Schritte = Faktor 1000.',
    mistakes: [
      'Aus Summen kürzen: (a+b)/a darf niemals gekürzt werden!',
      'Vorzeichenfehler bei Division negativer Exponenten (10^-2 / 10^-5 = 10^+3).'
    ],
    summary: 'Äquivalenzumformungen, Potenzgesetze, dekadischer Logarithmus und exponentielle Halbwertszeiten bilden das mathematische Kern-Toolkit.',
    glossary: [
      { term: 'Halbwertszeit', def: 'Zeitspanne, nach der sich eine Stoffmenge exakt halbiert hat.' },
      { term: 'pH-Wert', def: 'Negativer dekadischer Logarithmus der Protonenkonzentration [H+].' }
    ],
    svgCaption: 'Abb. 3.2: Exponentielle Abnahme einer Wirkstoffmenge über vier Halbwertszeiten.',
    svgAria: 'Koordinatensystem mit exponentieller Zerfallskurve von 100 Prozent auf 6,25 Prozent nach vier Halbwertszeiten',
    flashcards: [
      { q: 'Wie viel Prozent bleiben nach 3 Halbwertszeiten übrig?', a: '12,5 % (1/8 der Ausgangsmenge).' },
      { q: 'Um welchen Faktor ist pH 3 saurer als pH 6?', a: 'Um den Faktor 1.000 (10^3).' }
    ]
  },
  {
    id: '4.1',
    subtest: 'fakten',
    chapterTitle: 'Kapitel 4: Fakten lernen',
    title: '4.1 Strukturierung, Chunking und Bildgeschichten',
    intro: 'In 6 Minuten 15 Patienten mit je 5 Merkmalen einprägen und nach 50 Minuten Textverständnis abrufen – das gelingt zuverlässig nur mit Bildern statt sturem Auswendiglernen.',
    simple: 'Bündle je 3 Patienten mit gleicher Diagnose zu einem Cluster und übersetze Namen, Berufe und Eigenschaften in übertriebene, bewegte Szenen.',
    steps: [
      'Chunking: Nutze die 5 Dreiergruppen als feste Kulissen (gemeinsame Diagnose nur einmal speichern).',
      'Klangassoziation: Namen sofort in Objekte verwandeln (Brenner -> Bunsenbrenner).',
      'B-A-B-E-Regel: Bewegung, Absurdität, Bildhaftigkeit und Emotion verankern Merkmale.',
      'Zeitplan: Min. 0-4 alle 5 Gruppen zügig aufbauen (~45 s/Gruppe); Min. 4-6 blind im Kopf wiederholen.'
    ],
    examples: [
      'Cluster Migräne (dunkles Gewitterzimmer): Bäcker Brenner (24, ledig) hält sich einen Bunsenbrenner an die Stirn und sitzt allein mit 24 Brötchen.',
      'Berufe klar trennen: Arzt = Stethoskop, Apotheker = grüne Pillendose.'
    ],
    mnemonic: 'B-A-B-E: Bewegung, Absurdität, Bildhaftigkeit, Emotion.',
    mistakes: [
      'Zu lange an Gruppe 1 feilen und Gruppe 5 hetzen.',
      'Die blinde Abschlusswiederholung in den letzten 2 Minuten weglassen.'
    ],
    summary: '5 Cluster, skurrile Bildgeschichten und ein konsequenter 2-Minuten-Abruf am Ende der Einprägephase sichern fast alle 20 Punkte.',
    glossary: [
      { term: 'Chunking', def: 'Bündelung vieler Einzelinfos zu wenigen, strukturierten Gruppen.' },
      { term: 'Klangassoziation', def: 'Übersetzung eines abstrakten Namens über seinen Klang in ein konkretes Objekt.' }
    ],
    svgCaption: 'Abb. 4.1: Mindmap eines Patienten-Clusters mit Bildgeschichten und 6-Minuten-Zeitplan.',
    svgAria: 'Mindmap des Migräne-Clusters mit drei Patienten-Karten und 6-Minuten-Zeitbalken',
    flashcards: [
      { q: 'Wie teilt man die 6 Minuten Einprägezeit optimal auf?', a: 'Min. 0-4: Alle 5 Gruppen aufbauen (~45 s/Gruppe). Min. 4-6: Blind im Kopf wiederholen.' },
      { q: 'Wofür steht die B-A-B-E-Regel?', a: 'Bewegung, Absurdität, Bildhaftigkeit, Emotion.' }
    ]
  },
  {
    id: '4.2',
    subtest: 'fakten',
    chapterTitle: 'Kapitel 4: Fakten lernen',
    title: '4.2 Routenmethode (Loci) und Interferenzschutz',
    intro: 'Gedächtnisprofis legen Fakten an festen Orten ihrer eigenen Wohnung ab – so bleiben die Patienten selbst nach 50 Minuten Textverständnis abrufbar.',
    simple: 'Verknüpfe die 5 Patientengruppen mit 5 festen Räumen und je 3 Möbelplätzen. Räumliche Bilder werden durch das verbale Textverständnis kaum gestört.',
    steps: [
      '5-Stationen-Route vorab festlegen: 1 Flur, 2 Küche, 3 Wohnzimmer, 4 Bad, 5 Schlafzimmer.',
      '3 feste Möbel pro Raum (z. B. Küche: Kühlschrank, Herd, Esstisch) für die 3 Patienten.',
      'Interferenzschutz: Während des Textverständnisses nicht panisch aufsagen – räumliche Spuren bleiben stabil.',
      '7-Minuten-Abruf (21 s/Frage): Direkt in den passenden Raum springen; bei Blockade 5-Sekunden-Scan aller Räume.'
    ],
    examples: [
      'Diagnose-Frage: Direkt in den entsprechenden Raum springen und die 3 Figuren vergleichen.',
      'Trainings-Tipp: 2-3 verschiedene Routen (Wohnung, Schulweg, Gym) im Wechsel nutzen gegen proaktive Interferenz.'
    ],
    mnemonic: '„Ohne Haken fällt der Mantel runter“ – der Raum ist der Haken, die Geschichte der Mantel.',
    mistakes: [
      'Route erst am Testtag erfinden.',
      'Zwei Übungsdurchgänge direkt hintereinander auf derselben Route ablegen (proaktive Interferenz).'
    ],
    summary: 'Eine vorab trainierte 5-Räume-Route schützt vor retroaktiver Interferenz im Textverständnis und ermöglicht blitzschnellen Abruf.',
    glossary: [
      { term: 'Loci-Methode', def: 'Ablegen von Gedächtnisbildern an festen, vertrauten räumlichen Stationen.' },
      { term: 'Proaktive Interferenz', def: 'Ältere Übungssets überlagern neue Sets auf derselben Route.' }
    ],
    svgCaption: 'Abb. 4.2: 5-Stationen-Wohnungsgrundriss mit je drei Ankerpunkten und Interferenzschutz.',
    svgAria: 'Grundriss einer Wohnung mit 5 nummerierten Räumen, blauer Route und je 3 roten Patienten-Ankerpunkten',
    flashcards: [
      { q: 'Was schützt die Loci-Route während des Textverständnisses?', a: 'Die Trennung von räumlich-visuellem (Loci) und verbal-analytischem System (Textverständnis).' },
      { q: 'Wie vermeidet man proaktive Interferenz beim Üben?', a: 'Mehrere verschiedene Routen (z. B. Wohnung, Schulweg, Gym) im Wechsel nutzen.' }
    ]
  },
  {
    id: '5.1',
    subtest: 'text',
    chapterTitle: 'Kapitel 5: Textverständnis',
    title: '5.1 Makrostruktur langer Fachtexte und Markieren',
    intro: 'Wer 80 % eines Fachtextes gelb anmalt, findet keine einzige Antwort schneller. Profis markieren unter 10 % und bauen eine Landkarte aus Randnotizen.',
    simple: 'Teile 50 Minuten auf 3 Texte auf (~16 Min./Text). Vergib pro Absatz 1-2 Stichwörter als Randnotiz und markiere nur Schlüsselbegriffe, Kontrastwörter und Zahlen.',
    steps: [
      'Zeitbudget: ~4-5 Minuten strukturiertes Erstlesen, ~10-11 Minuten gezieltes Nachschlagen der Fragen.',
      'Randnotizen: Maximal 1-2 Wörter pro Absatz (z. B. „Aufbau“, „Grenze“, „Ausnahme“).',
      '10-Prozent-Regel: Nur Definitionen, Kontrastwörter (jedoch, außer), Kausal-Signale und Zahlen unterstreichen.',
      'Bei unverständlichen Sätzen nicht stecken bleiben – Fragezeichen an den Rand und weiterlesen.'
    ],
    examples: [
      'Gut markiert: Randnotiz „Temp.“ und im Satz nur „Katalase“, „> 60 °C“ und „irreversibel“ unterstrichen.',
      'Klinik-Alltag: Arztbriefe werden ebenfalls nach klaren Strukturblöcken gescannt.'
    ],
    mnemonic: '„Wenn alles bunt ist, ist nichts markiert.“',
    mistakes: [
      'Aus dem Gedächtnis antworten statt kurz an der exakten Textstelle zu prüfen.',
      'Über 20 Minuten am ersten Text hängen bleiben.'
    ],
    summary: 'Knappe Randnotizen und sparsame Markierungen verwandeln lange Fachtexte in schnelle Nachschlagewerke.',
    glossary: [
      { term: 'Makrostruktur', def: 'Übergeordnete thematische Gliederung eines Textes in Sinnabschnitte.' },
      { term: 'Kontrastwort', def: 'Signalwort für Ausnahmen oder Gegensätze (jedoch, hingegen, außer).' }
    ],
    svgCaption: 'Abb. 5.1: Übermarkierte Textwand links im Vergleich zum 10-%-Randnotizen-System rechts.',
    svgAria: 'Vergleichsgrafik zwischen einem komplett gelb markierten Text und einem strukturierten Text mit Randnotizen',
    flashcards: [
      { q: 'Wie viel Zeit steht pro Text im Textverständnis (3 Texte, 50 Min.) zur Verfügung?', a: 'Rund 16 Minuten (ca. 4-5 Min. Lesen, 10-11 Min. Fragen).' },
      { q: 'Welche vier Elemente dürfen laut 10-%-Regel markiert werden?', a: 'Zentrale Fachbegriffe, Kontrastwörter, Ursache-Wirkungs-Signale und Zahlen.' }
    ]
  },
  {
    id: '5.2',
    subtest: 'text',
    chapterTitle: 'Kapitel 5: Textverständnis',
    title: '5.2 Ableitbarkeit versus Plausibilität (5 Distraktor-Typen)',
    intro: 'Eine Aussage kann medizinisch zu 100 % wahr sein – und im Textverständnis trotzdem falsch, wenn sie nicht im Text steht.',
    simple: 'Richtig ist nur, was sich direkt mit dem Finger im Text belegen lässt. Entlarve die 5 klassischen Falschantwort-Muster systematisch.',
    steps: [
      'Typ 1 – Übertreibung: „kann / oft“ wird zu „immer / ausschließlich / nie“.',
      'Typ 2 – Kausalitäts-Umkehr: Ursache und Wirkung werden vertauscht.',
      'Typ 3 – Unzulässige Verallgemeinerung: Einschränkungen („bei Älteren“) werden gestrichen.',
      'Typ 4 – Patchwork: Originalwörter aus dem Text werden falschen Organen zugeordnet. Typ 5 – Außenwissen.'
    ],
    examples: [
      'Patchwork: Text sagt „B-Zellen reifen im Knochenmark, T-Zellen im Thymus“ -> Falle: „B-Zellen reifen im Thymus“.',
      'Paraphrase: Andere Wortwahl bei identischem Sinn ist meist die richtige Antwort.'
    ],
    mnemonic: '5-Finger-Check: Übertreibung, Umkehr, Verallgemeinerung, Vertauschung, Wissen von außen.',
    mistakes: [
      'Wörtliche Übereinstimmungen automatisch für richtig halten (Patchwork-Falle).',
      'Korrekte Paraphrasen vorschnell streichen.'
    ],
    summary: 'Strenge Ableitbarkeit schlägt immer bloße Plausibilität. Wer die 5 Distraktor-Typen kennt, erkennt Fallen sofort.',
    glossary: [
      { term: 'Ableitbarkeit', def: 'Aussage folgt logisch zwingend aus den Zeilen des vorgelegten Textes.' },
      { term: 'Paraphrase', def: 'Sinngemäße Wiedergabe einer Textaussage in anderen Worten.' }
    ],
    svgCaption: 'Abb. 5.2: Diagnosetafel der fünf häufigsten Distraktor-Typen im Textverständnis.',
    svgAria: 'Übersichtstafel mit fünf Karten zu Übertreibung, Umkehrung, Verallgemeinerung, Patchwork und Außenwissen',
    flashcards: [
      { q: 'Nenne die 5 klassischen Distraktor-Typen.', a: '1. Übertreibung, 2. Kausalitäts-Umkehr, 3. Verallgemeinerung, 4. Patchwork, 5. Außenwissen.' },
      { q: 'Wie lautet der goldene Ableitbarkeits-Test?', a: 'Kann ich mit dem Finger direkt auf die belegende Zeile im Text zeigen?' }
    ]
  },
  {
    id: '6.1',
    subtest: 'dia',
    chapterTitle: 'Kapitel 6: Diagramme & Tabellen',
    title: '6.1 Achsen, Doppelachsen und absolut vs. relativ',
    intro: 'Ein Risiko sinkt von 2 % auf 1 %: Das ist gleichzeitig „um 50 % halbiert“ und „nur um 1 Prozentpunkt gesunken“. Beide Aussagen stimmen – man muss sie nur sauber trennen.',
    simple: 'Starte jede Grafik mit dem T-A-E-L-Check (Titel, Achsen, Einheiten, Legende). Achte besonders auf abgeschnittene Nullpunkte, Doppelachsen und fehlende Grundgesamtheiten.',
    steps: [
      'T-A-E-L-Check: Titel & Grundgesamtheit n -> Achsen & Nullpunkt -> Einheiten -> Legende.',
      'Absolut vs. relativ: Aus reinen Prozentangaben ohne n lassen sich niemals absolute Fallzahlen ableiten.',
      'Prozentpunkte = einfache Differenz (30 % - 20 % = 10 PP). Prozent = relative Änderung zum Startwert (10 / 20 = +50 %).',
      'Doppelachsen: Ein optischer Schnittpunkt zweier Kurven mit verschiedenen Y-Achsen bedeutet keine Gleichheit.'
    ],
    examples: [
      'Skalenbruch: Beginnt die Y-Achse bei 80, wirkt 88 doppelt so hoch wie 84, obwohl der Unterschied unter 5 % liegt.',
      'Rückrechnung: Von 100 auf 80 = -20 %; zurück von 80 auf 100 = +25 % (Basis ist jetzt 80!).'
    ],
    mnemonic: 'T-A-E-L vor Aussage A. Prozentpunkte = Plus/Minus; Prozent = Proportion durch Startwert.',
    mistakes: [
      'Optische Balkenhöhe statt exakter Achsenwerte vergleichen.',
      'Schnittpunkt im Doppelachsen-Diagramm als „gleich groß“ deuten.'
    ],
    summary: 'Der T-A-E-L-Check und die saubere Unterscheidung von Prozent, Prozentpunkten und absoluten Werten entlarven fast alle Diagramm-Fallen.',
    glossary: [
      { term: 'Prozentpunkt', def: 'Absolute Differenz zwischen zwei Prozentangaben.' },
      { term: 'Skalenbruch', def: 'Y-Achse beginnt nicht bei Null, wodurch Unterschiede optisch verzerrt werden.' }
    ],
    svgCaption: 'Abb. 6.1: Doppelachsen-Diagramm mit markiertem Schein-Schnittpunkt und T-A-E-L-Leiste.',
    svgAria: 'Doppelachsen-Diagramm mit Inzidenz links und Letalität rechts samt Hinweis auf den Schein-Schnittpunkt',
    flashcards: [
      { q: 'Wofür steht der T-A-E-L-Check?', a: 'Titel (inkl. n), Achsen (Nullpunkt?), Einheiten, Legende.' },
      { q: 'Impfquote steigt von 40 % auf 50 %: Wie viel Prozentpunkte und wie viel Prozent?', a: '+10 Prozentpunkte und +25 % relativ (10 / 40).' }
    ]
  },
  {
    id: '6.2',
    subtest: 'dia',
    chapterTitle: 'Kapitel 6: Diagramme & Tabellen',
    title: '6.2 Korrelation, Kausalität und Statistik',
    intro: 'Im Sommer steigen gleichzeitig Eisverkauf und Badeunfälle – Eis verursacht aber kein Ertrinken, sondern die Hitze als dritter Störfaktor (Confounder).',
    simple: 'Beobachtungsdaten zeigen Korrelation, keine Kausalität. Der Median ist robust gegen Ausreißer und bildet die Mittellinie im Boxplot; der Mittelwert kippt bei Ausreißern.',
    steps: [
      'Korrelation vs. Kausalität: Gemeinsames Auftreten beweist ohne Experiment keine Ursache (Achtung Confounder).',
      'Mittelwert vs. Median: Liegt der Mittelwert deutlich über dem Median, gibt es hohe Ausreißer nach oben.',
      'Boxplot: Box = mittlere 50 % (Q1 bis Q3); Strich in der Box = Median (nicht Mittelwert!).',
      'Signifikanz (p < 0,05): Bei riesigen Stichproben können winzige, klinisch irrelevante Effekte statistisch signifikant sein.'
    ],
    examples: [
      'Vier Studierende (1.000 EUR) + ein Chefarzt (16.000 EUR): Mittelwert = 4.000 EUR, Median = 1.000 EUR.',
      'Kaffee und Lungenkrebs in älteren Studien: Klassischer Confounder war das Rauchen.'
    ],
    mnemonic: 'Der MEDian liegt in der MITte – Ausreißer am Rand sind ihm egal.',
    mistakes: [
      'Den Strich im Boxplot als Mittelwert ablesen.',
      'Statistische Signifikanz automatisch mit hoher klinischer Wirksamkeit gleichsetzen.'
    ],
    summary: 'Trenne Korrelation von Kausalität, Median von Mittelwert und statistische Signifikanz von klinischer Relevanz.',
    glossary: [
      { term: 'Confounder', def: 'Dritte Störvariable, die zwei Größen gleichzeitig beeinflusst und eine Scheinkorrelation erzeugt.' },
      { term: 'Median', def: 'Zentralwert einer sortierten Datenreihe (50 % darunter, 50 % darüber).' }
    ],
    svgCaption: 'Abb. 6.2: Boxplot-Vergleich – stabiler Median versus verzerrter Mittelwert bei Ausreißern.',
    svgAria: 'Zwei waagerechte Boxplots im Vergleich zur Auswirkung eines Ausreißers auf Median und Mittelwert',
    flashcards: [
      { q: 'Was zeigt der Strich in der Box eines Boxplots?', a: 'Immer den Median (50-%-Marke), nicht automatisch den Mittelwert.' },
      { q: 'Was ist ein Confounder?', a: 'Eine dritte Störvariable, die eine Scheinkorrelation zwischen zwei Größen erzeugt.' }
    ]
  },
  {
    id: '7.1',
    subtest: 'arith',
    chapterTitle: 'Kapitel 7: Arithmetisches Problemlösen',
    title: '7.1 Kopfrechnen, Brüche, Prozente und Überschlag',
    intro: 'Für (3,87 * 49,2) / 0,194 brauchst du keinen Taschenrechner: Ein 5-Sekunden-Überschlag (4 * 50 / 0,2 = 1000) identifiziert die einzige richtige Option sofort.',
    simple: 'Nutze die 4-Wege-Kopfrechen-Architektur: Erst kürzen, Prozent-Ankerwerte zerlegen, grob überschlagen und Endziffern prüfen.',
    steps: [
      'Erst kürzen: Brüche aus Produkten immer in Faktoren zerlegen und kürzen, bevor multipliziert wird.',
      'Ankerwerte: 1/8 = 12,5 %; 1/4 = 25 %; 1/3 ≈ 33,3 %; 17,5 % = 10 % + 5 % + 2,5 %.',
      'Dezimalzahlen im Nenner beseitigen: Komma oben und unten gleich weit verschieben (200 / 0,2 = 2000 / 2 = 1000).',
      'Endziffern-Check: Bei 47 * 63 muss das Ergebnis wegen 7 * 3 = 21 auf „1“ enden.'
    ],
    examples: [
      '15 % von 280 EUR: 10 % (28) + 5 % (14) = 42 EUR.',
      'Teilen durch 0,25 entspricht Multiplizieren mit 4.'
    ],
    mnemonic: '„Erst kürzen, dann rechnen – erst überschlagen, dann wählen.“',
    mistakes: [
      'Durch eine Zahl unter 1 teilen und ein kleineres statt größeres Ergebnis erwarten.',
      '+20 % gefolgt von -20 % als 0 % statt -4 % rechnen (1,2 * 0,8 = 0,96).'
    ],
    summary: 'Kürzen, Ankerwerte, Überschlag und Endziffern-Check machen 16 Arithmetik-Aufgaben in 25 Minuten ohne Taschenrechner machbar.',
    glossary: [
      { term: 'Ankerwert', def: 'Leicht berechenbarer Prozent- oder Bruchwert (10 %, 5 %, 25 %, 1/8) zum Zusammensetzen.' },
      { term: 'Endziffern-Check', def: 'Schnellprüfung einer Rechnung anhand der letzten Ziffer.' }
    ],
    svgCaption: 'Abb. 7.1: Die 4-Wege-Kopfrechen-Architektur für Arithmetisches Problemlösen.',
    svgAria: 'Vier Werkzeugkarten zu Kürzen, Ankerwerten, Überschlag und Endziffern-Check',
    flashcards: [
      { q: 'Wie viel ergibt +20 % gefolgt von -20 %?', a: '0,96 -> 4 % weniger als der Ausgangswert.' },
      { q: 'Wie teilt man im Kopf schnell durch 0,25?', a: 'Einfach mit 4 multiplizieren.' }
    ]
  },
  {
    id: '7.2',
    subtest: 'arith',
    chapterTitle: 'Kapitel 7: Arithmetisches Problemlösen',
    title: '7.2 Textgleichungen, Verhältnisse und Wahrscheinlichkeit',
    intro: 'Sobald in einer Wahrscheinlichkeitsaufgabe „mindestens ein(e)“ steht, rechnest du über das Gegenteil (1 minus „kein einziges“) in der halben Zeit.',
    simple: 'Übersetze Textaufgaben in knappe Gleichungen, addiere Verhältnis-Teile und nutze bei mehrstufigen Zufallsexperimenten Baumdiagramm und Gegenwahrscheinlichkeit.',
    steps: [
      'Gleichungen: Unbekannte klar benennen und per Einsetzungsverfahren auflösen.',
      'Verhältnisse (z. B. 2 : 3 : 4): Teile addieren (9), Gesamtmenge durch 9 teilen, Anteile multiplizieren.',
      'Pfadregeln: Entlang eines Pfades multiplizieren (UND); mehrere günstige Pfade addieren (ODER).',
      'Gegenwahrscheinlichkeit: P(mindestens 1) = 1 - P(kein einziges).'
    ],
    examples: [
      'Zwei unabhängige Schnelltests (je 20 % Übersehen): Beide übersehen = 0,2 * 0,2 = 4 % -> mind. 1 erkennt = 96 %.',
      'Ziehen ohne Zurücklegen: Bei 4 roten von 10 Kugeln ist P(2x rot) = (4/10) * (3/9) = 2/15.'
    ],
    mnemonic: '„Längs wird malgenommen, quer wird addiert.“ „Mindestens 1 = 1 minus Null.“',
    mistakes: [
      'Bei „ohne Zurücklegen“ vergessen, Zähler und Nenner im zweiten Zug um 1 zu verringern.',
      'Nach x auflösen, obwohl im letzten Satz nach y gefragt war.'
    ],
    summary: 'Saubere Gleichungen, Additionsmethode bei Verhältnissen und die Gegenwahrscheinlichkeit lösen fast alle Text- und Kombinatorikaufgaben sicher.',
    glossary: [
      { term: 'Gegenwahrscheinlichkeit', def: 'Wahrscheinlichkeit, dass ein Ereignis nicht eintritt: 1 - P(Ereignis).' },
      { term: 'Pfadregeln', def: 'Multiplikation entlang eines Baum-Pfades, Addition zwischen günstigen Pfaden.' }
    ],
    svgCaption: 'Abb. 7.2: Zweistufiger Wahrscheinlichkeitsbaum mit Gegenwahrscheinlichkeit (96 %).',
    svgAria: 'Baumdiagramm für zwei unabhängige Schnelltests mit Pfadwahrscheinlichkeiten und Gegenwahrscheinlichkeit',
    flashcards: [
      { q: 'Wie berechnet man P(mindestens 1 Treffer)?', a: '1 minus P(kein einziger Treffer).' },
      { q: 'Wie lauten die beiden Pfadregeln im Baumdiagramm?', a: 'Entlang eines Pfades multiplizieren, zwischen mehreren günstigen Pfaden addieren.' }
    ]
  }
];

function ChapterIllustration({ chapterId, ariaLabel, darkMode }) {
  const bg = darkMode ? '#0F172A' : '#F8FAFC';
  const card = darkMode ? '#1E293B' : '#FFFFFF';
  const stroke = darkMode ? '#334155' : '#CBD5E1';
  const text = darkMode ? '#F1F5F9' : '#0F172A';
  const muted = darkMode ? '#94A3B8' : '#475569';

  if (chapterId === '1.1') {
    return (
      <svg viewBox="0 0 680 230" className="w-full h-auto" role="img" aria-label={ariaLabel}>
        <rect width="680" height="230" rx="12" fill={bg} stroke={stroke} strokeWidth="1.5" />
        <text x="160" y="26" textAnchor="middle" fontSize="13" fontWeight="700" fill={text}>Kohlenstoff-12 (Z=6, A=12)</text>
        <circle cx="160" cy="122" r="74" fill="none" stroke={muted} strokeDasharray="4 4" />
        <circle cx="160" cy="122" r="42" fill="none" stroke={muted} />
        <circle cx="160" cy="122" r="22" fill="#FEE2E2" stroke="#991B1B" strokeWidth="2" />
        <text x="160" y="120" textAnchor="middle" fontSize="10" fontWeight="800" fill="#991B1B">6 p+</text>
        <text x="160" y="132" textAnchor="middle" fontSize="9.5" fill="#475569">6 n0</text>
        <circle cx="160" cy="80" r="5" fill="#1D4ED8" /><circle cx="160" cy="164" r="5" fill="#1D4ED8" />
        <circle cx="160" cy="48" r="6" fill="#991B1B" /><circle cx="160" cy="196" r="6" fill="#991B1B" />
        <circle cx="86" cy="122" r="6" fill="#991B1B" /><circle cx="234" cy="122" r="6" fill="#991B1B" />
        <line x1="320" y1="20" x2="320" y2="210" stroke={stroke} />
        <text x="500" y="26" textAnchor="middle" fontSize="13" fontWeight="700" fill={text}>Trends im Periodensystem</text>
        <rect x="380" y="74" width="220" height="96" rx="6" fill={card} stroke={muted} />
        <rect x="568" y="46" width="32" height="28" rx="4" fill="#1D4ED8" />
        <text x="584" y="64" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">He</text>
        <rect x="536" y="74" width="32" height="28" rx="4" fill="#991B1B" />
        <text x="552" y="92" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">F</text>
        <line x1="390" y1="190" x2="590" y2="190" stroke="#1D4ED8" strokeWidth="2.5" />
        <polygon points="598,190 586,184 586,196" fill="#1D4ED8" />
        <text x="490" y="208" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1D4ED8">EN &amp; IE steigen nach rechts &amp; oben</text>
        <text x="394" y="128" fontSize="10.5" fontWeight="700" fill="#991B1B">F = höchste EN</text>
        <text x="394" y="148" fontSize="10.5" fontWeight="700" fill="#1D4ED8">He = höchste erste IE</text>
      </svg>
    );
  }

  if (chapterId === '1.2') {
    return (
      <svg viewBox="0 0 680 220" className="w-full h-auto" role="img" aria-label={ariaLabel}>
        <rect width="680" height="220" rx="12" fill={bg} stroke={stroke} strokeWidth="1.5" />
        <rect x="20" y="24" width="185" height="68" rx="8" fill={card} stroke={muted} />
        <text x="112" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill={text}>1. AUSSENOHR</text>
        <text x="112" y="66" textAnchor="middle" fontSize="10" fill={muted}>Ohrmuschel -&gt; Gehörgang</text>
        <rect x="225" y="24" width="215" height="68" rx="8" fill="#FEE2E2" stroke="#991B1B" />
        <text x="332" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill="#991B1B">2. MITTELOHR</text>
        <text x="332" y="64" textAnchor="middle" fontSize="10" fill="#0F172A">Trommelfell -&gt; H-A-S</text>
        <text x="332" y="80" textAnchor="middle" fontSize="9.5" fill="#991B1B">Eustachische Röhre (Rachen)</text>
        <rect x="460" y="24" width="200" height="68" rx="8" fill="#DBEAFE" stroke="#1D4ED8" />
        <text x="560" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">3. INNENOHR</text>
        <text x="560" y="64" textAnchor="middle" fontSize="10" fill="#0F172A">Ovales Fenster -&gt; Cochlea</text>
        <text x="560" y="80" textAnchor="middle" fontSize="9.5" fill="#1D4ED8">Haarzellen -&gt; Hörnerv</text>
        <rect x="20" y="110" width="310" height="92" rx="8" fill={card} stroke={stroke} />
        <text x="175" y="128" textAnchor="middle" fontSize="11" fontWeight="700" fill={text}>Schallleitung: Lücke (Air-Bone-Gap)</text>
        <polyline points="45,148 160,150 305,152" fill="none" stroke="#1D4ED8" strokeWidth="2.5" strokeDasharray="5 3" />
        <polyline points="45,184 160,186 305,182" fill="none" stroke="#991B1B" strokeWidth="2.5" />
        <rect x="350" y="110" width="310" height="92" rx="8" fill={card} stroke={stroke} />
        <text x="505" y="128" textAnchor="middle" fontSize="11" fontWeight="700" fill={text}>Schallempfindung: Beide fallen ab</text>
        <polyline points="375,146 470,154 550,176 635,192" fill="none" stroke="#1D4ED8" strokeWidth="2.5" strokeDasharray="5 3" />
        <polyline points="375,152 470,160 550,182 635,196" fill="none" stroke="#991B1B" strokeWidth="2.5" />
      </svg>
    );
  }

  if (chapterId === '1.3' || chapterId === '1.4') {
    return (
      <svg viewBox="0 0 680 200" className="w-full h-auto" role="img" aria-label={ariaLabel}>
        <rect width="680" height="200" rx="12" fill={bg} stroke={stroke} strokeWidth="1.5" />
        {chapterId === '1.3' ? (
          <>
            <text x="340" y="26" textAnchor="middle" fontSize="13" fontWeight="800" fill={text}>Membrantransport: Passiv (kein ATP) vs. Na+/K+-ATPase (1 ATP)</text>
            <rect x="60" y="84" width="560" height="36" rx="6" fill={stroke} />
            <line x1="170" y1="45" x2="170" y2="152" stroke="#1D4ED8" strokeWidth="3" />
            <polygon points="170,160 164,148 176,148" fill="#1D4ED8" />
            <text x="170" y="180" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8">Diffusion &amp; Osmose (passiv)</text>
            <rect x="415" y="72" width="120" height="60" rx="10" fill="#991B1B" />
            <text x="475" y="106" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">Na+/K+-Pumpe</text>
            <text x="360" y="64" fontSize="11" fontWeight="800" fill="#991B1B">3 Na+ raus</text>
            <text x="550" y="156" fontSize="11" fontWeight="800" fill="#1D4ED8">2 K+ rein</text>
            <text x="475" y="180" textAnchor="middle" fontSize="11" fontWeight="700" fill="#991B1B">Aktiv: 1 ATP verbraucht</text>
          </>
        ) : (
          <>
            <text x="340" y="26" textAnchor="middle" fontSize="13" fontWeight="800" fill={text}>Hagen-Poiseuille (R ~ 1/r^4) &amp; Elektrische Widerstände</text>
            <rect x="35" y="54" width="280" height="44" rx="22" fill="#FEE2E2" stroke="#991B1B" strokeWidth="2" />
            <text x="175" y="80" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#991B1B">Radius r -&gt; Widerstand 1 R</text>
            <rect x="35" y="122" width="280" height="24" rx="12" fill="#991B1B" />
            <text x="175" y="138" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">Radius 0,5 r -&gt; Widerstand 16 R</text>
            <line x1="340" y1="42" x2="340" y2="180" stroke={stroke} />
            <rect x="370" y="56" width="275" height="46" rx="8" fill="#DBEAFE" stroke="#1D4ED8" />
            <text x="507" y="83" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1D4ED8">Reihe: R_ges = R1 + R2</text>
            <rect x="370" y="118" width="275" height="46" rx="8" fill="#FEE2E2" stroke="#991B1B" />
            <text x="507" y="145" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#991B1B">Parallel: 1/R_ges = 1/R1 + 1/R2</text>
          </>
        )}
      </svg>
    );
  }

  const schemaMap = {
    '2.1': { title: 'Negative Rückkopplung', a: 'Hypothalamus (+TRH)', b: 'Hypophyse (+TSH)', c: 'Schilddrüse (T3/T4)', foot: 'Hohes T3/T4 hemmt (-) Hypothalamus & Hypophyse' },
    '2.2': { title: 'Ausschlussverfahren I / II / III', a: 'Aussage I prüfen', b: '2-3 Optionen streichen', c: 'Nur 1 weitere prüfen', foot: 'Kontraposition: Wenn nicht B -> nicht A' },
    '3.1': { title: 'Präfix-Skala & Mischungskreuz', a: 'Kilo (10^3) -> Basis', b: 'Milli (10^-3) -> Mikro (10^-6)', c: 'Mischungskreuz V1 : V2', foot: 'Jeder Standardsprung = Faktor 1.000' },
    '3.2': { title: 'Exponentielle Halbwertszeit', a: 'Start: 100 %', b: '1 t1/2: 50 % · 2 t1/2: 25 %', c: '3 t1/2: 12,5 % · 4 t1/2: 6,25 %', foot: 'pH-Skala: 1 Schritt = Faktor 10' },
    '4.1': { title: 'Chunking & Bildgeschichten', a: '5 Cluster à 3 Patienten', b: 'Klangassoziation + B-A-B-E', c: 'Min. 4-6: Blind abrufen', foot: 'Gemeinsame Diagnose nur einmal als Kulisse speichern' },
    '4.2': { title: '5-Stationen-Loci-Route', a: '1 Flur · 2 Küche', b: '3 Wohnzimmer · 4 Bad', c: '5 Schlafzimmer (je 3 Plätze)', foot: 'Räumliche Route schützt vor Interferenz im Textverständnis' },
    '5.1': { title: '10-Prozent-Markierstrategie', a: '4-5 Min. Erstlesen', b: '1-2 Wörter Randnotiz', c: 'Nur Kontraste & Zahlen', foot: 'Nachschlagen in 3 Sekunden statt gelber Textwand' },
    '5.2': { title: 'Die 5 Distraktor-Fallen', a: '1 Übertreibung · 2 Umkehr', b: '3 Verallgemeinerung', c: '4 Patchwork · 5 Außenwissen', foot: 'Nur direkt im Text Belegbares ist ableitbar' },
    '6.1': { title: 'Doppelachsen & T-A-E-L', a: 'Titel & n prüfen', b: 'Achsen & Nullpunkt', c: 'Einheiten & Legende', foot: 'Prozentpunkte = Differenz · Prozent = relativ zum Startwert' },
    '6.2': { title: 'Boxplot & Statistik', a: 'Box = mittlere 50 %', b: 'Strich = Median (stabil)', c: 'Mittelwert kippt bei Ausreißern', foot: 'Korrelation beweist ohne Experiment keine Kausalität' },
    '7.1': { title: '4-Wege-Kopfrechen-Architektur', a: '1 Erst kürzen', b: '2 Prozent-Ankerwerte', c: '3 Überschlag · 4 Endziffer', foot: '16 Aufgaben in 25 Minuten ohne Taschenrechner' },
    '7.2': { title: 'Baumdiagramm & Gegenwahrscheinlichkeit', a: 'Längs = Multiplizieren', b: 'Quer = Addieren', c: 'Mind. 1 = 1 minus Null', foot: 'Beispiel: 1 - (0,2 * 0,2) = 96 % Erkennung' }
  };
  const s = schemaMap[chapterId] || schemaMap['2.1'];

  return (
    <svg viewBox="0 0 680 185" className="w-full h-auto" role="img" aria-label={ariaLabel}>
      <rect width="680" height="185" rx="12" fill={bg} stroke={stroke} strokeWidth="1.5" />
      <text x="340" y="28" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={text}>{s.title}</text>
      <rect x="24" y="48" width="194" height="62" rx="10" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.5" />
      <text x="121" y="83" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8">{s.a}</text>
      <line x1="218" y1="79" x2="238" y2="79" stroke={text} strokeWidth="2" />
      <polygon points="243,79 235,74 235,84" fill={text} />
      <rect x="243" y="48" width="194" height="62" rx="10" fill={card} stroke="#991B1B" strokeWidth="1.5" />
      <text x="340" y="83" textAnchor="middle" fontSize="11" fontWeight="700" fill="#991B1B">{s.b}</text>
      <line x1="437" y1="79" x2="457" y2="79" stroke={text} strokeWidth="2" />
      <polygon points="462,79 454,74 454,84" fill={text} />
      <rect x="462" y="48" width="194" height="62" rx="10" fill="#FEE2E2" stroke="#991B1B" strokeWidth="1.5" />
      <text x="559" y="83" textAnchor="middle" fontSize="11" fontWeight="700" fill="#991B1B">{s.c}</text>
      <rect x="24" y="130" width="632" height="36" rx="8" fill={darkMode ? '#1E293B' : '#0F172A'} />
      <text x="340" y="152" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">{s.foot}</text>
    </svg>
  );
}

// ============================================================================
// 5. AUFGABENPOOL, GENERATOREN & 36 UNIVERSITÄTEN
// ============================================================================

const ERROR_CAUSES = ['Wissenslücke', 'Verständnis', 'Rechenfehler', 'Falsch gelesen', 'Zeitdruck', 'Geraten'];
const SR_INTERVALS_DAYS = [1, 3, 7, 14];

const QUESTIONS_DB = [
  {
    id: 'nat-1',
    subtest: 'nat',
    subject: 'Biologie',
    topic: 'Ohr & Hörstörungen',
    difficulty: 'Mittel',
    stem: 'Ein Patient erleidet nach jahrelanger Lärmexposition einen Verlust von Haarzellen in der basalen Windung der Cochlea. Welche Aussage trifft zu?',
    options: [
      'Es liegt eine Schallleitungsstörung vor, die vor allem tiefe Frequenzen betrifft.',
      'Es liegt eine Schallempfindungsstörung vor, die typischerweise zuerst hohe Frequenzen betrifft.',
      'Die Störung lässt sich durch einen Ersatz des Trommelfells vollständig beheben.',
      'Die Eustachische Röhre ist verlegt, weshalb kein Druckausgleich stattfindet.',
      'Haarzellen regenerieren sich beim Menschen innerhalb weniger Wochen vollständig.'
    ],
    correctIndex: 1,
    optionExplanations: [
      'Falsch: Schäden in der Cochlea sind Schallempfindungsstörungen.',
      'Richtig: Zerstörte basale Haarzellen verursachen eine irreversible Schallempfindungsstörung im Hochtonbereich.',
      'Falsch: Betrifft das Innenohr, nicht das Trommelfell.',
      'Falsch: Die Eustachische Röhre belüftet das Mittelohr.',
      'Falsch: Menschliche Haarzellen wachsen nicht nach.'
    ],
    solutionSteps: 'Cochlea = Innenohr -> Schallempfindungsstörung. Basis = hohe Frequenzen.',
    timeTip: 'Außen-/Mittelohr = Leitung; Innenohr = Empfindung.'
  },
  {
    id: 'nat-2',
    subtest: 'nat',
    subject: 'Chemie',
    topic: 'Elektronegativität & Ionisierungsenergie',
    difficulty: 'Mittel',
    stem: 'Welche Kombination nennt das Element mit der höchsten Elektronegativität (ohne Edelgase) und das Element mit der höchsten ersten Ionisierungsenergie (inkl. Edelgase)?',
    options: ['Cäsium und Fluor', 'Fluor und Helium', 'Sauerstoff und Neon', 'Helium und Fluor', 'Chlor und Wasserstoff'],
    correctIndex: 1,
    optionExplanations: [
      'Falsch: Cäsium hat eine sehr niedrige EN.',
      'Richtig: Fluor hat die höchste EN (~4,0); Helium hat die höchste erste Ionisierungsenergie.',
      'Falsch: Fluor liegt über Sauerstoff, Helium über Neon.',
      'Falsch: Genau vertauscht.',
      'Falsch: Beide Werte liegen niedriger.'
    ],
    solutionSteps: 'Max. EN = Fluor; max. erste IE = Helium.',
    timeTip: 'Fluor fängt Bindungselektronen, Helium hält sein Elektron am festesten.'
  },
  {
    id: 'nat-3',
    subtest: 'nat',
    subject: 'Physik',
    topic: 'Hagen-Poiseuille',
    difficulty: 'Schwer',
    stem: 'Halbiert sich der Innenradius eines Blutgefäßes bei sonst unveränderten Bedingungen, um welchen Faktor steigt der Strömungswiderstand nach Hagen-Poiseuille?',
    options: ['Faktor 2', 'Faktor 4', 'Faktor 8', 'Faktor 16', 'Faktor 32'],
    correctIndex: 3,
    optionExplanations: [
      'Falsch: Linear wäre nur bei r^1.',
      'Falsch: Quadratisch wäre die Querschnittsfläche (r^2).',
      'Falsch: Wäre r^3.',
      'Richtig: Da r^4 im Nenner steht, gilt 1 / (0,5^4) = 16.',
      'Falsch: Erst bei zusätzlicher Längenverdopplung.'
    ],
    solutionSteps: 'R proportional 1/r^4 -> (1/2)^4 = 1/16 im Nenner -> 16-facher Widerstand.',
    timeTip: 'Bei Hagen-Poiseuille immer hoch 4 rechnen.'
  },
  {
    id: 'mednat-1',
    subtest: 'mednat',
    subject: 'Med.-nat. Grundverständnis',
    topic: 'Doppelte Negation',
    difficulty: 'Mittel',
    stem: 'Text: „Medikament M blockiert Enzym D. Enzym D ist normalerweise für den raschen Abbau von Neurotransmitter N im synaptischen Spalt verantwortlich.“ Was bewirkt Medikament M?',
    options: [
      'Die Konzentration von Neurotransmitter N sinkt.',
      'Die Konzentration von Neurotransmitter N steigt.',
      'Enzym D baut Neurotransmitter N doppelt so schnell ab.',
      'Die Neuproduktion von N wird vollständig gestoppt.',
      'Medikament M zerstört alle Rezeptoren für N.'
    ],
    correctIndex: 1,
    optionExplanations: [
      'Falsch: Entsteht, wenn das Wort „Abbau“ überlesen wird.',
      'Richtig: M hemmt den Abbau von N (zwei Minuszeichen = Netto-Anstieg von N).',
      'Falsch: M blockiert D, statt es zu aktivieren.',
      'Falsch: Über Neuproduktion steht nichts im Text.',
      'Falsch: Nicht im Text belegt.'
    ],
    solutionSteps: 'M (-) -> D (-) -> Abbau von N sinkt -> N steigt.',
    timeTip: 'Hemmung eines Abbaus = Anstieg.'
  },
  {
    id: 'quanti-1',
    subtest: 'quanti',
    subject: 'Quanti',
    topic: 'Halbwertszeit',
    difficulty: 'Mittel',
    stem: 'Ein Medikament (640 mg) hat eine Halbwertszeit von 6 Stunden. Wie viel Milligramm befinden sich nach exakt 24 Stunden noch im Körper?',
    options: ['160 mg', '80 mg', '40 mg', '20 mg', '0 mg'],
    correctIndex: 2,
    optionExplanations: [
      'Falsch: Wert nach 12 Stunden (2 Halbwertszeiten).',
      'Falsch: Wert nach 18 Stunden (3 Halbwertszeiten).',
      'Richtig: 24 h / 6 h = 4 Halbwertszeiten -> 640 / 16 = 40 mg.',
      'Falsch: Wert nach 30 Stunden (5 Halbwertszeiten).',
      'Falsch: Exponentieller Zerfall erreicht nach endlicher Zeit nicht 0.'
    ],
    solutionSteps: 'n = 24 / 6 = 4. 640 -> 320 -> 160 -> 80 -> 40 mg.',
    timeTip: 'Einfach viermal halbieren.'
  },
  {
    id: 'text-1',
    subtest: 'text',
    subject: 'Textverständnis',
    topic: 'Blut-Hirn-Schranke',
    difficulty: 'Mittel',
    passage: [
      'Die Blut-Hirn-Schranke (BHS) wird maßgeblich durch Endothelzellen der Hirnkapillaren gebildet, die über besonders dichte Zellverbindungen (Tight Junctions) verknüpft sind.',
      'Kleine, fettlösliche Moleküle wie Sauerstoff passieren die BHS weitgehend ungehindert, während große wasserlösliche Moleküle zurückgehalten werden.',
      'Für lebenswichtige wasserlösliche Nährstoffe wie Glukose existieren jedoch spezifische Transportproteine (GLUT-1).',
      'Bei einer Meningitis kann die Dichtigkeit der Tight Junctions vorübergehend abnehmen.'
    ],
    stem: 'Welche Aussage lässt sich korrekt aus dem Text ableiten?',
    options: [
      'Glukose kann die BHS nicht passieren, weil sie wasserlöslich ist.',
      'Sauerstoff passiert die BHS als kleines, fettlösliches Molekül weitgehend ungehindert.',
      'Bei einer Meningitis werden die Tight Junctions dauerhaft und irreversibel zerstört.',
      'GLUT-1 transportiert Sauerstoff durch die Hirnkapillaren.',
      'Alle Medikamente passieren die intakte BHS problemlos.'
    ],
    correctIndex: 1,
    optionExplanations: [
      'Falsch: Satz 3 nennt GLUT-1 als Transporter für Glukose.',
      'Richtig: Direkte Paraphrase von Satz 2.',
      'Falsch: Satz 4 sagt ausdrücklich „vorübergehend“.',
      'Falsch: Patchwork-Falle – GLUT-1 transportiert Glukose.',
      'Falsch: Widerspricht der Barrierefunktion.'
    ],
    solutionSteps: 'Satz 2 direkt mit Option B abgleichen.',
    timeTip: 'Achte auf Kontrastwörter wie „jedoch“ und „vorübergehend“.'
  },
  {
    id: 'dia-1',
    subtest: 'dia',
    subject: 'Diagramme & Tabellen',
    topic: 'Prozent vs. Prozentpunkte',
    difficulty: 'Mittel',
    chartMeta: {
      title: 'Impfquote (%) in Region Nord vs. Süd',
      unit: '%',
      chartType: 'bar',
      seriesAName: 'Region Nord',
      seriesBName: 'Region Süd',
      data: [
        { label: '2022', a: 40, b: 45 },
        { label: '2023', a: 44, b: 48 },
        { label: '2024', a: 48, b: 50 },
        { label: '2025', a: 50, b: 54 }
      ]
    },
    stem: 'In Region Nord steigt die Impfquote von 40 % (2022) auf 50 % (2025). Welche Aussage ist mathematisch korrekt?',
    options: [
      'Sie steigt um 10 % und um 25 Prozentpunkte.',
      'Sie steigt um 10 Prozentpunkte, was einer relativen Steigerung von 25 % entspricht.',
      'Sie steigt um 10 Prozentpunkte, was einer relativen Steigerung von 20 % entspricht.',
      'Die absolute Zahl der Geimpften ist sicher um 10.000 Personen gestiegen.',
      'Sie hat sich verdoppelt.'
    ],
    correctIndex: 1,
    optionExplanations: [
      'Falsch: Prozent und Prozentpunkte vertauscht.',
      'Richtig: 50 % - 40 % = 10 Prozentpunkte; 10 / 40 = +25 % relativ.',
      'Falsch: Durch Endwert 50 statt Startwert 40 geteilt.',
      'Falsch: Einwohnerzahl n ist unbekannt.',
      'Falsch: Verdopplung wäre 80 %.'
    ],
    solutionSteps: 'Differenz = 10 PP. Relativ = 10 / 40 = 0,25 = 25 %.',
    timeTip: 'Immer durch den Startwert teilen.'
  },
  {
    id: 'arith-1',
    subtest: 'arith',
    subject: 'Arithmetisches Problemlösen',
    topic: 'Kürzen & Kopfrechnen',
    difficulty: 'Leicht',
    stem: 'Berechne ohne Taschenrechner: (36 * 25) / (15 * 12)',
    options: ['3', '4', '5', '6', '9'],
    correctIndex: 2,
    optionExplanations: [
      'Falsch: Rechenfehler.',
      'Falsch: Rechenfehler.',
      'Richtig: 36/12 = 3 und 25/15 = 5/3 -> 3 * (5/3) = 5.',
      'Falsch: Rechenfehler.',
      'Falsch: Rechenfehler.'
    ],
    solutionSteps: '36 : 12 = 3; 25 : 15 = 5/3; 3 * 5/3 = 5.',
    timeTip: 'Immer zuerst kürzen.'
  }
];

function buildUniqueOptions(correctVal, candidateVals, formatter) {
  const seen = new Set([formatter(correctVal)]);
  const list = [formatter(correctVal)];
  for (const cand of candidateVals) {
    const f = formatter(cand);
    if (!seen.has(f)) {
      seen.add(f);
      list.push(f);
    }
    if (list.length === 5) break;
  }
  let step = 1;
  while (list.length < 5) {
    const f = formatter(correctVal + step * 4);
    if (!seen.has(f)) {
      seen.add(f);
      list.push(f);
    }
    step++;
  }
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return { options: list, correctIndex: list.indexOf(formatter(correctVal)) };
}

function generateMathTrainerQuestion(seed = 0) {
  const kind = Math.floor(Math.random() * 3);
  if (kind === 0) {
    const c1 = [20, 40, 60, 80][Math.floor(Math.random() * 4)];
    const v1 = [10, 15, 20, 25][Math.floor(Math.random() * 4)];
    const factor = [2, 4][Math.floor(Math.random() * 2)];
    const c2 = c1 / factor;
    const v2 = v1 * factor;
    const add = v2 - v1;
    const { options, correctIndex } = buildUniqueOptions(add, [v2, add + 10, Math.max(5, add - 5), add + v1], (x) => `${x} mL`);
    return {
      id: `tr-m-${Date.now()}-${seed}`,
      subtest: 'quanti',
      subject: 'Quanti (Generator)',
      topic: 'Verdünnung',
      difficulty: 'Mittel',
      stem: `Du hast ${v1} mL einer ${c1}%igen Stammlösung. Wie viel mL Wasser müssen ergänzt werden, um eine ${c2}%ige Lösung herzustellen?`,
      options,
      correctIndex,
      optionExplanations: options.map((o, i) => (i === correctIndex ? `Richtig: V2 = ${v2} mL, Zugabe = ${v2} - ${v1} = ${add} mL.` : `Falsch: Richtige Zugabe ist ${add} mL.`)),
      solutionSteps: `V2 = (${c1} * ${v1}) / ${c2} = ${v2} mL. Zugabe = ${v2} - ${v1} = ${add} mL.`,
      timeTip: 'Immer prüfen, ob Endvolumen oder Zugabe gefragt ist.'
    };
  }
  if (kind === 1) {
    const kg = [50, 60, 70, 80][Math.floor(Math.random() * 4)];
    const dose = [2, 4, 5][Math.floor(Math.random() * 3)];
    const perTab = [50, 100][Math.floor(Math.random() * 2)];
    const tabs = (kg * dose) / perTab;
    const fmt = (x) => `${Number(x.toFixed(1)).toString().replace('.', ',')} Tabletten`;
    const { options, correctIndex } = buildUniqueOptions(tabs, [tabs + 1, tabs + 0.5, Math.max(0.5, tabs - 0.5), tabs * 2], fmt);
    return {
      id: `tr-d-${Date.now()}-${seed}`,
      subtest: 'quanti',
      subject: 'Quanti (Dosierung)',
      topic: 'Körpergewicht',
      difficulty: 'Leicht',
      stem: `Ein Patient (${kg} kg) erhält ${dose} mg/kg Wirkstoff. Eine Tablette enthält ${perTab} mg. Wie viele Tabletten werden benötigt?`,
      options,
      correctIndex,
      optionExplanations: options.map((o, i) => (i === correctIndex ? `Richtig: ${kg * dose} mg / ${perTab} mg = ${fmt(tabs)}.` : `Falsch: Bedarf ist ${fmt(tabs)}.`)),
      solutionSteps: `${kg} * ${dose} = ${kg * dose} mg. Geteilt durch ${perTab} mg = ${fmt(tabs)}.`,
      timeTip: 'Erst Gesamtdosis in mg bestimmen.'
    };
  }
  const base = [120, 160, 200, 240][Math.floor(Math.random() * 4)];
  const pct = [15, 20, 25][Math.floor(Math.random() * 3)];
  const finalVal = base - (base * pct) / 100;
  const { options, correctIndex } = buildUniqueOptions(finalVal, [(base * pct) / 100, finalVal + 10, finalVal - 10, base + (base * pct) / 100], (x) => `${x} mg/dL`);
  return {
    id: `tr-p-${Date.now()}-${seed}`,
    subtest: 'arith',
    subject: 'Arithmetik (Prozent)',
    topic: 'Kopfrechnen',
    difficulty: 'Leicht',
    stem: `Ein Laborwert liegt bei ${base} mg/dL und sinkt unter Therapie um ${pct} %. Wie hoch ist der neue Wert?`,
    options,
    correctIndex,
    optionExplanations: options.map((o, i) => (i === correctIndex ? `Richtig: ${base} minus ${pct}% = ${finalVal} mg/dL.` : `Falsch: Neuer Wert ist ${finalVal} mg/dL.`)),
    solutionSteps: `${pct}% von ${base} = ${(base * pct) / 100}. ${base} - ${(base * pct) / 100} = ${finalVal}.`,
    timeTip: 'Über 10-%-Ankerwerte zerlegen.'
  };
}

function generateChartTrainerQuestion(seed = 0) {
  const baseA = 100 + Math.floor(Math.random() * 4) * 10;
  const stepA = 5;
  const stepB = 12;
  const data = ['Start', 'Woche 4', 'Woche 8', 'Woche 12'].map((label, idx) => ({
    label,
    a: baseA - idx * stepA,
    b: baseA - idx * stepB
  }));
  const diffEnd = data[3].a - data[3].b;
  const trueStmt = `In Woche 12 liegt Verum exakt ${diffEnd} mmHg unter Placebo.`;
  const opts = [
    trueStmt,
    `Verum steigt von Start bis Woche 12 kontinuierlich an.`,
    `Der Startwert von Placebo ist doppelt so hoch wie der von Verum.`,
    `Die Gesamtsenkung von Verum beträgt exakt ${diffEnd + 25} mmHg.`,
    `In Woche 8 liegt Verum über Placebo.`
  ];
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  const correctIndex = opts.indexOf(trueStmt);
  return {
    id: `tr-c-${Date.now()}-${seed}`,
    subtest: 'dia',
    subject: 'Diagramme (Generator)',
    topic: 'Klinischer Verlauf',
    difficulty: 'Mittel',
    chartMeta: { title: 'Systolischer Blutdruck (mmHg)', unit: 'mmHg', chartType: 'bar', seriesAName: 'Placebo', seriesBName: 'Verum', data },
    stem: 'Welche Aussage lässt sich exakt aus dem generierten Diagramm ableiten?',
    options: opts,
    correctIndex,
    optionExplanations: opts.map((o, i) => (i === correctIndex ? `Richtig: ${data[3].a} - ${data[3].b} = ${diffEnd} mmHg.` : 'Falsch: Widerspricht den Diagrammwerten.')),
    solutionSteps: `Woche 12 ablesen: Placebo ${data[3].a}, Verum ${data[3].b} -> Differenz ${diffEnd} mmHg.`,
    timeTip: 'Erst Achsen und Legende prüfen.'
  };
}

function generateMemoryProfiles(count = 5) {
  const names = ['Frau Berger', 'Herr Kaya', 'Frau Richter', 'Herr Vogel', 'Frau Seidel', 'Herr Krüger'];
  const jobs = ['Architektin', 'Pilot', 'Lehrerin', 'Bäcker', 'Juristin', 'Tischler'];
  const diags = ['Hypertonie', 'Migräne', 'Diabetes Typ 2', 'Asthma', 'Hypothyreose', 'Anämie'];
  return Array.from({ length: count }, (_, i) => ({
    name: names[i],
    age: 26 + i * 9,
    job: jobs[i],
    diag: diags[i]
  }));
}

function MedicalSvgChart({ meta, darkMode }) {
  const maxVal = Math.max(100, ...meta.data.flatMap((d) => [d.a, d.b])) + 20;
  return (
    <div className={`p-3.5 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
      <div className="flex flex-wrap justify-between text-xs font-bold mb-2">
        <span>{meta.title}</span>
        <span className="flex gap-3">
          <span className="text-blue-700 dark:text-blue-400">■ {meta.seriesAName}</span>
          <span className="text-red-800 dark:text-red-400">■ {meta.seriesBName}</span>
        </span>
      </div>
      <svg viewBox="0 0 360 145" className="w-full max-w-md mx-auto" role="img" aria-label={meta.title}>
        {meta.data.map((d, i) => {
          const x = 42 + i * 78;
          const hA = (d.a / maxVal) * 100;
          const hB = (d.b / maxVal) * 100;
          return (
            <g key={d.label}>
              <rect x={x} y={120 - hA} width="22" height={hA} rx="3" fill="#1D4ED8" />
              <text x={x + 11} y={115 - hA} textAnchor="middle" fontSize="9" fontWeight="700" fill={darkMode ? '#E2E8F0' : '#0F172A'}>{d.a}</text>
              <rect x={x + 26} y={120 - hB} width="22" height={hB} rx="3" fill="#991B1B" />
              <text x={x + 37} y={115 - hB} textAnchor="middle" fontSize="9" fontWeight="700" fill="#991B1B">{d.b}</text>
              <text x={x + 24} y="136" textAnchor="middle" fontSize="9" fill={darkMode ? '#94A3B8' : '#475569'}>{d.label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// 36 staatliche Medizin-Universitäten
const BUNDESLAENDER = [
  { code: 'BW', name: 'Baden-Württemberg', adj: 0.4 },
  { code: 'BY', name: 'Bayern', adj: 0.6 },
  { code: 'BE', name: 'Berlin', adj: -0.4 },
  { code: 'BB', name: 'Brandenburg', adj: -0.3 },
  { code: 'HB', name: 'Bremen', adj: -0.5 },
  { code: 'HH', name: 'Hamburg', adj: -0.2 },
  { code: 'HE', name: 'Hessen', adj: 0.0 },
  { code: 'MV', name: 'Mecklenburg-Vorpommern', adj: -0.2 },
  { code: 'NI', name: 'Niedersachsen', adj: 0.2 },
  { code: 'NW', name: 'Nordrhein-Westfalen', adj: -0.1 },
  { code: 'RP', name: 'Rheinland-Pfalz', adj: 0.1 },
  { code: 'SL', name: 'Saarland', adj: 0.0 },
  { code: 'SN', name: 'Sachsen', adj: 0.3 },
  { code: 'ST', name: 'Sachsen-Anhalt', adj: 0.1 },
  { code: 'SH', name: 'Schleswig-Holstein', adj: 0.2 },
  { code: 'TH', name: 'Thüringen', adj: 0.2 }
];

function getKmkPointRange(grade) {
  const g = Math.round(grade * 10) / 10;
  if (g <= 1.0) return { min: 823, max: 900 };
  if (g >= 4.0) return { min: 300, max: 300 };
  const steps = Math.round((g - 1.0) * 10);
  const max = Math.max(300, 822 - (steps - 1) * 18);
  return { min: Math.max(300, max - 17), max };
}

function swToPr(sw) {
  const z = (sw - 100) / 10;
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  const cdf = z > 0 ? 1 - p : p;
  return Math.min(99, Math.max(1, Math.round(cdf * 100)));
}

const UNIS_36 = [
  { name: 'Universität Heidelberg', city: 'Heidelberg', state: 'BW', x: 108, y: 278, w: [46, 40, 10, 4], cut: 84, zeqCut: 78, special: null },
  { name: 'Universität Heidelberg (Mannheim)', city: 'Mannheim', state: 'BW', x: 100, y: 272, w: [46, 40, 10, 4], cut: 81, zeqCut: 75, special: null },
  { name: 'Charité – Universitätsmedizin Berlin', city: 'Berlin', state: 'BE', x: 245, y: 122, w: [30, 50, 10, 10], cut: 85, zeqCut: 82, special: 'HAM-Nat / TMS je nach Quote' },
  { name: 'LMU München', city: 'München', state: 'BY', x: 196, y: 344, w: [50, 40, 10, 0], cut: 82, zeqCut: 78, special: null },
  { name: 'TU München', city: 'München', state: 'BY', x: 204, y: 340, w: [50, 40, 10, 0], cut: 81, zeqCut: 77, special: null },
  { name: 'Goethe-Universität Frankfurt', city: 'Frankfurt', state: 'HE', x: 112, y: 238, w: [45, 45, 10, 0], cut: 79, zeqCut: 74, special: null },
  { name: 'Universität Freiburg', city: 'Freiburg', state: 'BW', x: 86, y: 340, w: [40, 45, 10, 5], cut: 81, zeqCut: 76, special: null },
  { name: 'Universität Tübingen', city: 'Tübingen', state: 'BW', x: 118, y: 318, w: [40, 45, 10, 5], cut: 80, zeqCut: 75, special: null },
  { name: 'Universität zu Köln', city: 'Köln', state: 'NW', x: 64, y: 206, w: [45, 45, 10, 0], cut: 80, zeqCut: 76, special: null },
  { name: 'Universität Bonn', city: 'Bonn', state: 'NW', x: 68, y: 218, w: [45, 45, 10, 0], cut: 79, zeqCut: 75, special: null },
  { name: 'Universität Münster', city: 'Münster', state: 'NW', x: 84, y: 158, w: [55, 35, 10, 0], cut: 83, zeqCut: 78, special: null },
  { name: 'RWTH Aachen', city: 'Aachen', state: 'NW', x: 46, y: 210, w: [45, 45, 10, 0], cut: 78, zeqCut: 74, special: null },
  { name: 'HHU Düsseldorf', city: 'Düsseldorf', state: 'NW', x: 60, y: 192, w: [45, 45, 10, 0], cut: 77, zeqCut: 73, special: null },
  { name: 'Universität Duisburg-Essen', city: 'Essen', state: 'NW', x: 68, y: 182, w: [50, 35, 10, 5], cut: 76, zeqCut: 72, special: null },
  { name: 'Ruhr-Universität Bochum', city: 'Bochum', state: 'NW', x: 76, y: 182, w: [45, 45, 10, 0], cut: 76, zeqCut: 72, special: null },
  { name: 'UKE Hamburg', city: 'Hamburg', state: 'HH', x: 146, y: 74, w: [35, 55, 10, 0], cut: 81, zeqCut: 78, special: 'HAM-Nat (eigenes Verfahren)' },
  { name: 'MHH Hannover', city: 'Hannover', state: 'NI', x: 144, y: 132, w: [45, 40, 10, 5], cut: 78, zeqCut: 74, special: 'Auswahlgespräch als eigene Annahme' },
  { name: 'Universität Göttingen', city: 'Göttingen', state: 'NI', x: 148, y: 176, w: [40, 40, 10, 10], cut: 77, zeqCut: 73, special: null },
  { name: 'CAU Kiel', city: 'Kiel', state: 'SH', x: 152, y: 40, w: [40, 45, 10, 5], cut: 76, zeqCut: 72, special: null },
  { name: 'Universität zu Lübeck', city: 'Lübeck', state: 'SH', x: 168, y: 56, w: [40, 45, 10, 5], cut: 78, zeqCut: 74, special: null },
  { name: 'Universität Rostock', city: 'Rostock', state: 'MV', x: 204, y: 46, w: [50, 40, 10, 0], cut: 74, zeqCut: 70, special: null },
  { name: 'Universität Greifswald', city: 'Greifswald', state: 'MV', x: 238, y: 48, w: [40, 40, 15, 5], cut: 74, zeqCut: 70, special: 'AdH-Auswahlgespräch' },
  { name: 'Universität Leipzig', city: 'Leipzig', state: 'SN', x: 222, y: 186, w: [40, 50, 10, 0], cut: 78, zeqCut: 74, special: null },
  { name: 'TU Dresden', city: 'Dresden', state: 'SN', x: 266, y: 198, w: [45, 40, 10, 5], cut: 77, zeqCut: 73, special: 'AdH-Auswahlgespräch' },
  { name: 'MLU Halle-Wittenberg', city: 'Halle', state: 'ST', x: 210, y: 178, w: [40, 45, 10, 5], cut: 73, zeqCut: 69, special: null },
  { name: 'FSU Jena', city: 'Jena', state: 'TH', x: 202, y: 214, w: [45, 45, 10, 0], cut: 74, zeqCut: 70, special: null },
  { name: 'OVGU Magdeburg', city: 'Magdeburg', state: 'ST', x: 200, y: 138, w: [35, 55, 10, 0], cut: 72, zeqCut: 68, special: 'HAM-Nat (eigenes Verfahren)' },
  { name: 'JGU Mainz', city: 'Mainz', state: 'RP', x: 96, y: 248, w: [40, 45, 10, 5], cut: 77, zeqCut: 73, special: null },
  { name: 'Philipps-Universität Marburg', city: 'Marburg', state: 'HE', x: 118, y: 210, w: [40, 45, 10, 5], cut: 75, zeqCut: 71, special: null },
  { name: 'JLU Gießen', city: 'Gießen', state: 'HE', x: 114, y: 222, w: [45, 45, 10, 0], cut: 75, zeqCut: 71, special: null },
  { name: 'Universität Würzburg', city: 'Würzburg', state: 'BY', x: 152, y: 266, w: [50, 40, 10, 0], cut: 79, zeqCut: 75, special: null },
  { name: 'FAU Erlangen-Nürnberg', city: 'Erlangen', state: 'BY', x: 184, y: 274, w: [45, 45, 10, 0], cut: 78, zeqCut: 74, special: null },
  { name: 'Universität Regensburg', city: 'Regensburg', state: 'BY', x: 216, y: 300, w: [45, 45, 10, 0], cut: 77, zeqCut: 73, special: null },
  { name: 'Universität Augsburg', city: 'Augsburg', state: 'BY', x: 176, y: 336, w: [40, 50, 10, 0], cut: 77, zeqCut: 73, special: null },
  { name: 'Universität Ulm', city: 'Ulm', state: 'BW', x: 150, y: 326, w: [45, 45, 10, 0], cut: 78, zeqCut: 74, special: null },
  { name: 'Universität des Saarlandes (Homburg)', city: 'Homburg', state: 'SL', x: 64, y: 282, w: [40, 45, 10, 5], cut: 73, zeqCut: 69, special: null }
];

function evaluateUni(uni, profile) {
  const kmk = getKmkPointRange(profile.abi);
  const exactPts = profile.abiPoints && !isNaN(Number(profile.abiPoints)) ? Math.min(900, Math.max(300, Number(profile.abiPoints))) : null;
  const pts = exactPts ?? kmk.max;
  const bl = BUNDESLAENDER.find((b) => b.code === profile.bundesland) || BUNDESLAENDER[6];
  const bonusPts = (profile.hasAusbildung ? uni.w[2] : 0) + (profile.hasDienst ? uni.w[3] : 0) + (profile.hasPreis ? 2 : 0);
  const abiScore = (((pts - 300) / 600) * uni.w[0]) + bl.adj;
  const needed = uni.cut - abiScore - bonusPts;
  let sw = 0;
  if (needed > 0) {
    const ratio = needed / uni.w[1];
    sw = ratio > 1 ? 999 : Math.max(70, Math.min(130, Math.round(70 + ratio * 60)));
  }
  const zeqNeeded = Math.max(0, uni.zeqCut - (profile.hasAusbildung ? 12 : 0) - (profile.hasDienst ? 5 : 0));
  const zeqSw = zeqNeeded / 80 > 1 ? 999 : Math.max(70, Math.min(130, Math.round(70 + (zeqNeeded / 80) * 60)));

  let status = 'Gut erreichbar';
  let statusKey = 'gut';
  let rank = 1;
  if (uni.special) { status = 'Abweichendes Verfahren'; statusKey = 'special'; rank = 5; }
  else if (sw === 0) { status = 'Ohne Test möglich'; statusKey = 'ohne'; rank = 0; }
  else if (sw > 130) { status = 'Rechnerisch nicht möglich'; statusKey = 'unmoeglich'; rank = 4; }
  else if (sw <= 104) { status = 'Gut erreichbar'; statusKey = 'gut'; rank = 1; }
  else if (sw <= 114) { status = 'Anspruchsvoll'; statusKey = 'anspruchsvoll'; rank = 2; }
  else { status = 'Sehr knapp'; statusKey = 'knapp'; rank = 3; }

  return { ...uni, pts, exactPts, kmk, landAdj: bl.adj, bonusPts, needed: Math.max(0, Math.round(needed * 10) / 10), sw, pr: sw === 0 ? 0 : sw > 130 ? 100 : swToPr(sw), zeqSw, zeqPr: zeqSw > 130 ? 100 : swToPr(zeqSw), status, statusKey, rank };
}

// ============================================================================
// 6. HAUPTKOMPONENTE APP (6-TAB-NAVIGATION + SUPABASE + WOCHEN-RANKING)
// ============================================================================

const STORAGE_KEY = 'pulsnat_phase6_v1';

export default function App() {
  const saved = useMemo(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
  }, []);

  // Globaler Wartungsmodus & versteckter Admin-Zugang (sessionStorage)
  const [adminUnlocked, setAdminUnlocked] = useState(() => {
    try { return sessionStorage.getItem(ADMIN_UNLOCK_KEY) === 'true'; } catch { return false; }
  });
  const logoClickTimesRef = useRef([]);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  useEffect(() => {
    if (!GLOBAL_MAINTENANCE_MODE || adminUnlocked) return;
    const onKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setPinModalOpen(true);
        setPinError('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [adminUnlocked]);

  const handleLogoSecretClick = () => {
    const now = Date.now();
    const recent = [...logoClickTimesRef.current.filter((t) => now - t <= 5000), now];
    logoClickTimesRef.current = recent;
    if (recent.length >= 5) {
      logoClickTimesRef.current = [];
      setPinModalOpen(true);
      setPinError('');
    }
  };

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_SECRET_PIN) {
      try { sessionStorage.setItem(ADMIN_UNLOCK_KEY, 'true'); } catch {}
      setAdminUnlocked(true);
      setPinModalOpen(false);
      setPinInput('');
      setPinError('');
      SoundEngine.win();
    } else {
      SoundEngine.err();
      setPinError('Falscher Admin-Code. Bitte erneut versuchen.');
    }
  };

  const lockMaintenanceView = () => {
    try { sessionStorage.removeItem(ADMIN_UNLOCK_KEY); } catch {}
    setAdminUnlocked(false);
    logoClickTimesRef.current = [];
    setPinInput('');
    setPinError('');
  };

  // Supabase Auth & Profil-State
  const [authUser, setAuthUser] = useState(null);
  const [dbProfile, setDbProfile] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Wochen-Ranking & Admin-Liste
  const [weeklyRanking, setWeeklyRanking] = useState([]);
  const [rankingLoading, setRankingLoading] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);

  // Navigation (6 Haupt-Tabs + Sub-Tabs unter "Mehr")
  const [activeTab, setActiveTab] = useState('start');
  const [moreTab, setMoreTab] = useState('ranking'); // 'ranking' | 'fehlerheft' | 'games' | 'coach' | 'rewards' | 'admin' | 'legal'
  const [legalSection, setLegalSection] = useState('datenschutz');
  const [searchQuery, setSearchQuery] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Erscheinungsbild, Audio & Barrierefreiheit
  const [darkMode, setDarkMode] = useState(() => Boolean(saved.darkMode));
  const [fontSize, setFontSize] = useState(() => saved.fontSize || 'normal');
  const [timeFactor, setTimeFactor] = useState(() => Number(saved.timeFactor) || 1.0);
  const [soundVol, setSoundVol] = useState(() => (typeof saved.soundVol === 'number' ? saved.soundVol : 80));
  const [soundMuted, setSoundMuted] = useState(() => Boolean(saved.soundMuted));
  const [toastMsg, setToastMsg] = useState('');

  // Fortschritt, Gamification & Rollen
  const [xp, setXp] = useState(() => (typeof saved.xp === 'number' ? saved.xp : 120));
  const [coins, setCoins] = useState(() => (typeof saved.coins === 'number' ? saved.coins : 95));
  const [hearts, setHearts] = useState(() => (typeof saved.hearts === 'number' ? saved.hearts : 5));
  const [streak, setStreak] = useState(() => (typeof saved.streak === 'number' ? saved.streak : 3));
  const [weeklyXp, setWeeklyXp] = useState(() => (typeof saved.weeklyXp === 'number' ? saved.weeklyXp : 0));
  const [weekKey, setWeekKey] = useState(() => saved.weekKey || getCurrentWeekKey());
  const [role, setRole] = useState(() => saved.role || 'Mitglied');
  const [maintenance, setMaintenance] = useState(() => Boolean(saved.maintenance));
  const [pulsSkin, setPulsSkin] = useState(() => saved.pulsSkin || 'classic');
  const [unlockedSkins, setUnlockedSkins] = useState(() => (Array.isArray(saved.unlockedSkins) ? saved.unlockedSkins : ['classic']));

  // Lehrbuch, Üben, Fehlerheft & Spiele
  const [completedChapters, setCompletedChapters] = useState(() => (Array.isArray(saved.completedChapters) ? saved.completedChapters : []));
  const [selectedChapterId, setSelectedChapterId] = useState('1.1');
  const [practiceSubTab, setPracticeSubTab] = useState('subtests');
  const [session, setSession] = useState(null);
  const [errorBook, setErrorBook] = useState(() => (Array.isArray(saved.errorBook) ? saved.errorBook : []));
  const [highscores, setHighscores] = useState(() => saved.highscores || { nachtschicht: 0 });
  const [weeklyChecks, setWeeklyChecks] = useState(() => saved.weeklyChecks || {});
  const [probeAns, setProbeAns] = useState(null);

  // NC-Kompass & Mein Uni-Weg
  const [abi, setAbi] = useState(() => (typeof saved.abi === 'number' ? saved.abi : 1.5));
  const [abiPoints, setAbiPoints] = useState(() => saved.abiPoints || '');
  const [bundesland, setBundesland] = useState(() => saved.bundesland || 'BW');
  const [hasAusbildung, setHasAusbildung] = useState(() => Boolean(saved.hasAusbildung));
  const [hasDienst, setHasDienst] = useState(() => Boolean(saved.hasDienst));
  const [hasPreis, setHasPreis] = useState(() => Boolean(saved.hasPreis));
  const [wishUnis, setWishUnis] = useState(() => (Array.isArray(saved.wishUnis) ? saved.wishUnis : ['Universität Heidelberg']));

  const isAdmin = dbProfile?.role === 'admin' || role === 'Administrator';
  const isModerator = dbProfile?.role === 'moderator' || isAdmin;
  const isStaff = isModerator;
  const isExamRunning = Boolean(session && !session.finished && session.mode !== 'learn');
  const career = useMemo(() => getCareerProgress(xp), [xp]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  }, []);

  // Wochen-Ranking laden & Vorwochen-Gewinner (+150 Coins) prüfen
  const fetchWeeklyRanking = useCallback(async (currentUser = null, currentProf = null) => {
    setRankingLoading(true);
    try {
      const curWeek = getCurrentWeekKey();
      const prevWeek = getPreviousWeekKey();

      // Prüfe automatische +150 Coins Belohnung für Platz 1 der Vorwoche
      if (currentUser && currentProf && currentProf.last_rewarded_week !== prevWeek) {
        const { data: prevTop } = await supabase
          .from('profiles')
          .select('id, weekly_xp')
          .eq('week_key', prevWeek)
          .gt('weekly_xp', 0)
          .order('weekly_xp', { ascending: false })
          .limit(1);

        if (prevTop && prevTop.length > 0 && prevTop[0].id === currentUser.id) {
          const newCoins = (currentProf.coins ?? 0) + 150;
          await supabase
            .from('profiles')
            .update({ coins: newCoins, last_rewarded_week: prevWeek })
            .eq('id', currentUser.id);
          setCoins(newCoins);
          setDbProfile((p) => (p ? { ...p, coins: newCoins, last_rewarded_week: prevWeek } : p));
          SoundEngine.win();
          showToast('Glückwunsch! Platz 1 im Wochen-Ranking der Vorwoche: +150 Extra-Coins gutgeschrieben!');
        }
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, email, role, xp, weekly_xp, week_key, coins')
        .eq('week_key', curWeek)
        .order('weekly_xp', { ascending: false })
        .limit(25);

      if (!error && Array.isArray(data)) {
        setWeeklyRanking(data);
      }
    } catch {
      // Offline oder Tabelle noch nicht bereit
    } finally {
      setRankingLoading(false);
    }
  }, [showToast]);

  // Profil aus Supabase laden & synchronisieren
  const loadUserProfile = useCallback(async (user) => {
    if (!user) {
      setDbProfile(null);
      fetchWeeklyRanking();
      return;
    }
    try {
      const curWeek = getCurrentWeekKey();
      let { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      // Falls der Account vor dem Trigger erstellt wurde, Profil einmalig anlegen
      if (!prof) {
        const fallbackName = user.user_metadata?.username || user.email?.split('@')[0] || 'Lernende/r';
        const { data: inserted } = await supabase
          .from('profiles')
          .upsert({
            id: user.id,
            email: user.email,
            username: fallbackName,
            xp,
            coins,
            hearts,
            streak,
            weekly_xp: 0,
            week_key: curWeek
          })
          .select()
          .single();
        prof = inserted;
      }

      if (prof) {
        // Wochenwechsel zurücksetzen, falls neue Woche gestartet ist
        let activeWeeklyXp = prof.weekly_xp ?? 0;
        if (prof.week_key !== curWeek) {
          activeWeeklyXp = 0;
          await supabase
            .from('profiles')
            .update({ weekly_xp: 0, week_key: curWeek })
            .eq('id', user.id);
          prof = { ...prof, weekly_xp: 0, week_key: curWeek };
        }

        setDbProfile(prof);
        if (typeof prof.xp === 'number') setXp(prof.xp);
        if (typeof prof.coins === 'number') setCoins(prof.coins);
        if (typeof prof.hearts === 'number') setHearts(prof.hearts);
        if (typeof prof.streak === 'number') setStreak(prof.streak);
        setWeeklyXp(activeWeeklyXp);
        setWeekKey(curWeek);
        if (prof.role === 'admin') setRole('Administrator');
        else if (prof.role === 'moderator') setRole('Moderator');
        else setRole('Mitglied');

        fetchWeeklyRanking(user, prof);
      }
    } catch {
      // Fehler beim Laden abfangen
    }
  }, [xp, coins, hearts, streak, fetchWeeklyRanking]);

  // Supabase Auth-Listener beim Start
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      const u = s?.user ?? null;
      setAuthUser(u);
      loadUserProfile(u);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      const u = s?.user ?? null;
      setAuthUser(u);
      loadUserProfile(u);
    });

    return () => subscription.unsubscribe();
  }, [loadUserProfile]);

  // Alle Nutzer für Admin-Panel laden
  const fetchAllUsers = useCallback(async () => {
    if (!isStaff) return;
    setUsersLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('xp', { ascending: false })
        .limit(100);
      if (!error && Array.isArray(data)) {
        setAllUsers(data);
      }
    } catch {
      // Ignorieren
    } finally {
      setUsersLoading(false);
    }
  }, [isStaff]);

  useEffect(() => {
    if (activeTab === 'mehr' && moreTab === 'admin' && isStaff) {
      fetchAllUsers();
    }
    if (activeTab === 'mehr' && moreTab === 'ranking') {
      fetchWeeklyRanking(authUser, dbProfile);
    }
  }, [activeTab, moreTab, isStaff, fetchAllUsers, fetchWeeklyRanking, authUser, dbProfile]);

  // Fortschritt in Supabase speichern, wenn eingeloggt
  const syncProgressToCloud = useCallback(async (nextXp, nextCoins, nextHearts, nextWeeklyXp) => {
    if (!authUser) return;
    const curWeek = getCurrentWeekKey();
    try {
      await supabase
        .from('profiles')
        .update({
          xp: nextXp,
          coins: nextCoins,
          hearts: nextHearts,
          weekly_xp: nextWeeklyXp,
          week_key: curWeek
        })
        .eq('id', authUser.id);
    } catch {
      // Lokal bleibt erhalten
    }
  }, [authUser]);

  const addXpAndCoins = useCallback((coinDelta, xpDelta) => {
    const curWeek = getCurrentWeekKey();
    setCoins((prevC) => {
      const nextC = Math.max(0, prevC + coinDelta);
      setXp((prevX) => {
        const nextX = Math.max(0, prevX + xpDelta);
        setWeeklyXp((prevW) => {
          const baseW = weekKey === curWeek ? prevW : 0;
          const nextW = Math.max(0, baseW + Math.max(0, xpDelta));
          setWeekKey(curWeek);
          syncProgressToCloud(nextX, nextC, hearts, nextW);
          return nextW;
        });
        return nextX;
      });
      return nextC;
    });
  }, [weekKey, hearts, syncProgressToCloud]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      if (authMode === 'register') {
        const cleanName = authUsername.trim() || authEmail.split('@')[0];
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: { data: { username: cleanName } }
        });
        if (error) throw error;
        if (data?.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            email: authEmail.trim(),
            username: cleanName,
            xp,
            coins,
            hearts,
            streak,
            weekly_xp: weeklyXp,
            week_key: getCurrentWeekKey()
          });
        }
        SoundEngine.win();
        showToast('Konto erstellt! Dein Profil wurde in Supabase angelegt.');
        setAuthModalOpen(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail.trim(),
          password: authPassword
        });
        if (error) throw error;
        SoundEngine.ok();
        showToast('Erfolgreich eingeloggt!');
        setAuthModalOpen(false);
      }
      setAuthEmail('');
      setAuthPassword('');
      setAuthUsername('');
    } catch (err) {
      SoundEngine.err();
      setAuthError(err?.message || 'Anmeldung fehlgeschlagen.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAuthUser(null);
    setDbProfile(null);
    setRole('Mitglied');
    showToast('Abgemeldet.');
  };

  // Countdown bis Mai 2027
  const countdown = useMemo(() => {
    const target = new Date('2027-05-08T08:00:00+02:00').getTime();
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    return { days, hours };
  }, []);

  useEffect(() => {
    SoundEngine.volume = soundVol;
    SoundEngine.muted = soundMuted;
  }, [soundVol, soundMuted]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          darkMode, fontSize, timeFactor, soundVol, soundMuted,
          xp, coins, hearts, streak, weeklyXp, weekKey, role, maintenance, pulsSkin, unlockedSkins,
          completedChapters, errorBook, highscores, weeklyChecks,
          abi, abiPoints, bundesland, hasAusbildung, hasDienst, hasPreis, wishUnis
        })
      );
    } catch {
      // Speicher voll oder blockiert
    }
  }, [
    darkMode, fontSize, timeFactor, soundVol, soundMuted,
    xp, coins, hearts, streak, weeklyXp, weekKey, role, maintenance, pulsSkin, unlockedSkins,
    completedChapters, errorBook, highscores, weeklyChecks,
    abi, abiPoints, bundesland, hasAusbildung, hasDienst, hasPreis, wishUnis
  ]);

  const openLegal = useCallback((section) => {
    setLegalSection(section);
    setMoreTab('legal');
    setActiveTab('mehr');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const recordError = useCallback((q, sel) => {
    setErrorBook((prev) => {
      if (prev.some((e) => e.stem === q.stem)) return prev;
      return [{
        id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        subtest: q.subtest || 'nat',
        subject: q.subject || 'Allgemein',
        topic: q.topic || 'Aufgabe',
        stem: q.stem,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.optionExplanations?.[q.correctIndex] || q.explanation || 'Siehe Lösungsweg.',
        cause: 'Wissenslücke',
        stage: 0,
        nextReviewAt: Date.now()
      }, ...prev];
    });
  }, []);

  const toggleWishUni = (name) => {
    setWishUnis((prev) => {
      if (prev.includes(name)) return prev.filter((u) => u !== name);
      if (prev.length >= 3) { showToast('Maximal 3 Wunsch-Unis möglich.'); return prev; }
      SoundEngine.ok();
      showToast(`"${name}" in Mein Uni-Weg gespeichert.`);
      return [...prev, name];
    });
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), xp, coins, completedChapters, errorBook, wishUnis }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulsnat-lernstand-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Lernstand als JSON exportiert.');
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return null;
    const chaps = CHAPTERS_DB.filter((c) => c.title.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q) || c.glossary.some((g) => g.term.toLowerCase().includes(q)));
    const unis = UNIS_36.filter((u) => u.name.toLowerCase().includes(q) || u.city.toLowerCase().includes(q));
    return { chaps: chaps.slice(0, 5), unis: unis.slice(0, 5) };
  }, [searchQuery]);

  const textSizeClass = fontSize === 'xlarge' ? 'text-lg' : fontSize === 'large' ? 'text-base' : 'text-sm';
  const bgMain = darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const bgCard = darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const textMuted = darkMode ? 'text-slate-400' : 'text-slate-600';

  if ((GLOBAL_MAINTENANCE_MODE && !adminUnlocked && !isStaff) || (maintenance && !isStaff && !adminUnlocked)) {
    return (
      <div className={`min-h-screen flex flex-col justify-between p-4 sm:p-6 ${bgMain}`}>
        <div className="flex-1 flex items-center justify-center">
          <div className={`max-w-lg w-full rounded-2xl border p-8 sm:p-10 text-center border-t-4 border-t-red-800 shadow-sm space-y-5 ${bgCard}`}>
            <button
              type="button"
              onClick={handleLogoSecretClick}
              className="mx-auto block focus:outline-none rounded-full p-1"
              aria-label="PulsNat Herzschlag-Logo"
            >
              <PulsMascot mood="neutral" skin={pulsSkin} size={84} className="mx-auto" />
            </button>

            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200 border border-blue-200 dark:border-blue-900">
              <span className="w-2 h-2 rounded-full bg-red-800 animate-pulse" />
              Wartungsarbeiten aktiv
            </div>

            <div className="space-y-2.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                PulsNat befindet sich aktuell im Wartungsmodus
              </h1>
              <p className={`text-sm leading-relaxed ${textMuted}`}>
                Unsere kostenlose TMSnat-Lernplattform wird gerade finalisiert und technisch vorbereitet.
                In Kürze stehen dir hier alle 14 Lehrbuch-Kapitel, Übungsmodule und der NC-Kompass vollständig zur Verfügung.
              </p>
            </div>

            <div className={`p-3.5 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
              <span className="font-bold text-blue-700 dark:text-blue-400">www.pulsnat.de</span> · 100 % kostenlos &amp; werbefrei · Start in Vorbereitung
            </div>
          </div>
        </div>

        <footer className={`max-w-3xl mx-auto text-center text-[11px] py-4 ${textMuted}`}>
          PulsNat ist ein unabhängiges, privates Lernprojekt ohne offizielle Verbindung zur ITB Consulting GmbH, tms-info.org oder hochschulstart.de.
        </footer>

        {pinModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className={`max-w-sm w-full rounded-2xl border p-6 shadow-2xl space-y-4 border-t-4 border-t-blue-700 ${bgCard}`}>
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-base flex items-center gap-2">
                  <Lock className="w-4 h-4 text-blue-700 dark:text-blue-400" /> Admin-Zugang
                </h2>
                <button
                  type="button"
                  onClick={() => { setPinModalOpen(false); setPinError(''); setPinInput(''); }}
                  aria-label="Schließen"
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className={`text-xs ${textMuted}`}>
                Gib deine geheime Admin-PIN ein, um die vollständige PulsNat-App trotz Wartungsmodus zu öffnen.
              </p>
              <form onSubmit={handlePinSubmit} className="space-y-3">
                <input
                  type="password"
                  autoFocus
                  value={pinInput}
                  onChange={(e) => { setPinInput(e.target.value); setPinError(''); }}
                  placeholder="Admin-PIN eingeben..."
                  aria-label="Admin-PIN"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                />
                {pinError && <p className="text-xs font-bold text-red-700 dark:text-red-400">{pinError}</p>}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-red-800 hover:bg-red-900 text-white text-xs font-bold"
                >
                  Entsperren
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col font-sans ${bgMain} ${textSizeClass}`}>
      {GLOBAL_MAINTENANCE_MODE && adminUnlocked && (
        <div className="bg-blue-900 text-white text-xs font-bold py-2 px-4 flex flex-wrap items-center justify-between gap-2">
          <span>Admin-Modus aktiv · Wartungsmodus für Besucher aktiv</span>
          <button
            type="button"
            onClick={lockMaintenanceView}
            className="px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold border border-white/25"
          >
            Sperren (Wartungsansicht testen)
          </button>
        </div>
      )}
      {maintenance && isStaff && !GLOBAL_MAINTENANCE_MODE && (
        <div className="bg-red-900 text-white text-xs font-bold py-1.5 px-4 text-center">
          Wartungsmodus AKTIV – nur für Administratoren sichtbar.
        </div>
      )}

      {/* HEADER: 6 SAUBERE HAUPT-TABS + GLOBALE SUCHE + KONTO + EINSTELLUNGEN */}
      <header className={`sticky top-0 z-30 border-b ${darkMode ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-200'}`}>
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <button onClick={() => setActiveTab('start')} className="flex items-center gap-2 text-left">
            <PulsMascot mood="neutral" skin={pulsSkin} size={34} />
            <div className="leading-none">
              <div className="font-extrabold text-base tracking-tight">Puls<span className="text-red-800 dark:text-red-500">Nat</span></div>
              <div className={`text-[10px] font-semibold ${textMuted}`}>www.pulsnat.de</div>
            </div>
          </button>

          {/* Globale Suche */}
          <div className="relative flex-1 max-w-xs min-w-[150px]">
            <Search className={`w-3.5 h-3.5 absolute left-3 top-2.5 ${textMuted}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Kapitel, Glossar oder Uni suchen..."
              aria-label="Globale Suche"
              className={`w-full pl-8 pr-7 py-1.5 rounded-lg border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-2 top-2" aria-label="Suche leeren">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            {searchResults && (
              <div className={`absolute left-0 right-0 top-10 rounded-xl border p-3 shadow-xl z-50 space-y-2 text-xs ${bgCard}`}>
                {searchResults.chaps.length === 0 && searchResults.unis.length === 0 && (
                  <div className={textMuted}>Keine Treffer gefunden.</div>
                )}
                {searchResults.chaps.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => { setSelectedChapterId(c.id); setActiveTab('lehrbuch'); setSearchQuery(''); }}
                    className="w-full text-left p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-slate-800 font-semibold block"
                  >
                    <span className="text-blue-700 dark:text-blue-400 font-bold">Lehrbuch:</span> {c.title}
                  </button>
                ))}
                {searchResults.unis.map((u) => (
                  <button
                    key={u.name}
                    onClick={() => { setActiveTab('kompass'); setSearchQuery(''); }}
                    className="w-full text-left p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-slate-800 font-semibold block"
                  >
                    <span className="text-red-800 dark:text-red-400 font-bold">Uni:</span> {u.name} ({u.city})
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* HUD, Konto & Settings */}
          <div className="flex items-center gap-1.5 relative">
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-bold ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-red-50 border-red-200 text-red-900'}`}>
              <Heart className="w-3.5 h-3.5 text-red-700 fill-red-700" />
              {isStaff ? <InfinityIcon className="w-3.5 h-3.5" /> : <span>{hearts}/5</span>}
            </div>
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-bold ${darkMode ? 'bg-slate-800 border-slate-700 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
              <Coins className="w-3.5 h-3.5 text-amber-600" />
              <span>{coins}</span>
            </div>

            {authUser ? (
              <button
                onClick={handleLogout}
                title={`Eingeloggt als ${dbProfile?.username || authUser.email}`}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline max-w-[90px] truncate">{dbProfile?.username || 'Konto'}</span>
                {dbProfile?.role === 'admin' && <span className="px-1 rounded bg-red-800 text-[10px]">ADMIN</span>}
                <LogOut className="w-3 h-3 opacity-80" />
              </button>
            ) : (
              <button
                onClick={() => { setAuthMode('login'); setAuthError(''); setAuthModalOpen(true); }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Anmelden</span>
              </button>
            )}

            <button
              onClick={() => setSettingsOpen((o) => !o)}
              className={`p-2 rounded-lg border ${settingsOpen ? 'bg-red-800 text-white border-red-800' : darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'}`}
              aria-label="Einstellungen öffnen"
            >
              <Settings className="w-4 h-4" />
            </button>

            {settingsOpen && (
              <div className={`absolute right-0 top-11 w-72 rounded-xl border p-4 shadow-xl z-50 space-y-3.5 ${bgCard}`}>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">Einstellungen</span>
                  <button onClick={() => setSettingsOpen(false)} aria-label="Schließen"><X className="w-4 h-4" /></button>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-1.5">{darkMode ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />} Design</span>
                  <button onClick={() => setDarkMode((d) => !d)} className="px-3 py-1 rounded-lg bg-red-800 text-white font-bold">{darkMode ? 'Dunkel' : 'Hell'}</button>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="flex items-center gap-1">{soundMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />} Audio</span>
                    <span className="text-red-800 dark:text-red-400 font-bold">{soundVol}%</span>
                  </div>
                  <input type="range" min="0" max="200" step="10" value={soundVol} onChange={(e) => setSoundVol(Number(e.target.value))} className="w-full accent-red-800" />
                  <div className="flex justify-between mt-1">
                    <button onClick={() => setSoundMuted((m) => !m)} className="text-xs px-2 py-0.5 rounded border">{soundMuted ? 'Stumm' : 'Aktiv'}</button>
                    <button onClick={() => SoundEngine.win()} className="text-xs px-2 py-0.5 rounded bg-blue-700 text-white font-bold">Ton testen</button>
                  </div>
                </div>
                <div>
                  <div className={`text-xs font-semibold mb-1 ${textMuted}`}>Schriftgröße</div>
                  <div className="grid grid-cols-3 gap-1">
                    {[{ id: 'normal', l: 'Normal' }, { id: 'large', l: 'Groß' }, { id: 'xlarge', l: 'Sehr Groß' }].map((f) => (
                      <button key={f.id} onClick={() => setFontSize(f.id)} className={`py-1 rounded text-xs font-bold border ${fontSize === f.id ? 'bg-red-800 text-white border-red-800' : ''}`}>{f.l}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className={`text-xs font-semibold mb-1 ${textMuted}`}>Nachteilsausgleich (Zeitfaktor)</div>
                  <div className="grid grid-cols-3 gap-1">
                    {[{ v: 1.0, l: 'Normal' }, { v: 1.25, l: '+25 %' }, { v: 1.5, l: '+50 %' }].map((t) => (
                      <button key={t.v} onClick={() => setTimeFactor(t.v)} className={`py-1 rounded text-xs font-bold border ${timeFactor === t.v ? 'bg-blue-700 text-white border-blue-700' : ''}`}>{t.l}</button>
                    ))}
                  </div>
                </div>
                <button onClick={exportJson} className="w-full py-2 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1.5">
                  <Download className="w-3.5 h-3.5" /> Lernstand exportieren (JSON)
                </button>
                <button
                  onClick={() => {
                    try { localStorage.removeItem(STORAGE_KEY); } catch {}
                    setXp(120); setCoins(95); setHearts(5); setCompletedChapters([]); setErrorBook([]); setWeeklyChecks({});
                    showToast('Lokaler Lernstand zurückgesetzt.');
                  }}
                  className="w-full py-2 rounded-lg border border-red-300 text-red-800 dark:text-red-400 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Lernstand zurücksetzen
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 6 SAUBERE HAUPT-TABS */}
        <div className="max-w-6xl mx-auto px-4 pb-2">
          <nav className="grid grid-cols-3 sm:grid-cols-6 gap-1.5" aria-label="Hauptnavigation">
            {[
              { id: 'start', label: 'Start' },
              { id: 'lehrbuch', label: 'Lehrbuch' },
              { id: 'practice', label: 'Üben' },
              { id: 'kompass', label: 'NC-Kompass' },
              { id: 'uniweg', label: 'Uni-Weg' },
              { id: 'mehr', label: 'Mehr' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`py-2 px-2 rounded-lg text-xs font-bold text-center transition-colors ${
                  activeTab === t.id
                    ? 'bg-red-800 text-white'
                    : darkMode
                    ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* LOGIN / REGISTRIERUNGS-MODAL */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`max-w-md w-full rounded-2xl border p-6 shadow-2xl space-y-4 border-t-4 border-t-red-800 ${bgCard}`}>
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-base">
                {authMode === 'login' ? 'Bei PulsNat anmelden' : 'Kostenloses Konto erstellen'}
              </h2>
              <button onClick={() => setAuthModalOpen(false)} aria-label="Schließen" className="p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className={`text-xs ${textMuted}`}>
              Mit einem Konto wird dein Lernstand in der Cloud gesichert, du nimmst am Wochen-Ranking (+150 Coins für Platz 1) teil und kannst Admin-Rechte nutzen.
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => { setAuthMode('login'); setAuthError(''); }}
                className={`py-2 rounded-xl text-xs font-bold border ${authMode === 'login' ? 'bg-red-800 text-white border-red-800' : ''}`}
              >
                Anmelden
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('register'); setAuthError(''); }}
                className={`py-2 rounded-xl text-xs font-bold border ${authMode === 'register' ? 'bg-blue-700 text-white border-blue-700' : ''}`}
              >
                Registrieren
              </button>
            </div>
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'register' && (
                <input
                  type="text"
                  required
                  value={authUsername}
                  onChange={(e) => setAuthUsername(e.target.value)}
                  placeholder="Anzeigename für das Ranking..."
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                />
              )}
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="E-Mail-Adresse..."
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
              />
              <input
                type="password"
                required
                minLength={6}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Passwort (mind. 6 Zeichen)..."
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
              />
              {authError && <p className="text-xs font-bold text-red-700 dark:text-red-400">{authError}</p>}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-xl bg-red-800 hover:bg-red-900 disabled:opacity-50 text-white text-xs font-bold"
              >
                {authLoading ? 'Bitte warten...' : authMode === 'login' ? 'Einloggen' : 'Konto anlegen'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {/* ============================================================== */}
        {/* 1. STARTSEITE                                                  */}
        {/* ============================================================== */}
        {activeTab === 'start' && (
          <div className="space-y-6">
            <section className={`rounded-2xl border p-6 border-l-4 border-l-red-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${bgCard}`}>
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200">
                  <ShieldCheck className="w-3.5 h-3.5" /> 100 % kostenlos · Optionales Cloud-Konto · TMSnat-Vorbereitung
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  PulsNat – Dein strukturiertes Trainingsportal für den TMSnat.
                </h1>
                <p className={`max-w-2xl ${textMuted}`}>
                  14 vollständige Lehrbuch-Kapitel mit eigenen Vektorgrafiken, interaktive Karteikarten, Endlos-Trainer, NC-Kompass für 36 staatliche Unis, Wochen-Ranking und sokratischer KI-Coach.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button onClick={() => setActiveTab('lehrbuch')} className="px-5 py-2.5 rounded-xl bg-red-800 hover:bg-red-900 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4" /> Zum Online-Lehrbuch
                  </button>
                  <button onClick={() => setActiveTab('kompass')} className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5">
                    <Compass className="w-4 h-4" /> NC-Kompass (36 Unis)
                  </button>
                  <button onClick={() => { setMoreTab('ranking'); setActiveTab('mehr'); }} className={`px-4 py-2.5 rounded-xl border font-bold text-xs sm:text-sm flex items-center gap-1.5 ${darkMode ? 'border-slate-700' : 'border-slate-300'}`}>
                    <Trophy className="w-4 h-4 text-amber-500" /> Wochen-Ranking
                  </button>
                </div>
              </div>
              <PulsMascot mood="happy" skin={pulsSkin} size={84} className="self-center" />
            </section>

            {/* EKG + Countdown + Sofort-Probeaufgabe */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className={`lg:col-span-2 rounded-2xl border p-5 space-y-4 ${bgCard}`}>
                <EkgProgressChart xp={xp} streak={streak} darkMode={darkMode} />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <span>Karrierestufe: <strong className="text-red-800 dark:text-red-400">{career.current.title}</strong> ({xp} XP · Woche: {weeklyXp} XP)</span>
                  <span className={textMuted}>Lehrbuch: {completedChapters.length} / {CHAPTERS_DB.length} Kapitel</span>
                </div>
                <div className={`w-full h-2.5 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-200'}`}>
                  <div className="h-full bg-red-800" style={{ width: `${career.pct}%` }} />
                </div>
              </div>

              <div className={`rounded-2xl border p-5 flex flex-col justify-between ${bgCard}`}>
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-blue-700 dark:text-blue-400 text-sm mb-1">
                    <Clock className="w-4 h-4" /> TMSnat-Richtwert 2027
                  </div>
                  <p className={`text-xs ${textMuted}`}>Geplanter Testtermin: Mai 2027 (bitte offiziell auf tms-info.org prüfen).</p>
                  <div className="grid grid-cols-2 gap-2 text-center my-3">
                    <div className={`p-3 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                      <div className="text-2xl font-extrabold">{countdown.days}</div>
                      <div className={`text-xs ${textMuted}`}>Tage</div>
                    </div>
                    <div className={`p-3 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                      <div className="text-2xl font-extrabold">{countdown.hours}</div>
                      <div className={`text-xs ${textMuted}`}>Stunden</div>
                    </div>
                  </div>
                </div>
                <button onClick={() => { setMoreTab('coach'); setActiveTab('mehr'); }} className="w-full py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold">
                  KI-Coach Puls fragen
                </button>
              </div>
            </div>

            {/* Direkte 1-Frage-Probeaufgabe */}
            <section className={`rounded-2xl border p-5 space-y-3 ${bgCard}`}>
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-base">Sofort-Probeaufgabe (Physik · Hagen-Poiseuille)</h2>
                <span className="text-xs font-bold text-blue-700 dark:text-blue-400">Ohne Anmeldung testen</span>
              </div>
              <p className="font-semibold text-sm">
                Durch eine Gefäßverengung halbiert sich der Innenradius eines Blutgefäßes. Um welchen Faktor steigt der Strömungswiderstand?
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {['Faktor 2', 'Faktor 4', 'Faktor 8', 'Faktor 16', 'Faktor 32'].map((opt, idx) => {
                  const isSel = probeAns === idx;
                  const cls = probeAns === null
                    ? darkMode ? 'border-slate-700 hover:border-blue-600' : 'border-slate-200 hover:border-blue-600'
                    : idx === 3
                    ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 font-extrabold'
                    : isSel
                    ? 'border-red-600 bg-red-50 dark:bg-red-950/40'
                    : 'opacity-50 border-slate-200 dark:border-slate-800';
                  return (
                    <button
                      key={opt}
                      onClick={() => {
                        setProbeAns(idx);
                        if (idx === 3) { SoundEngine.ok(); addXpAndCoins(5, 10); }
                        else SoundEngine.err();
                      }}
                      className={`p-2.5 rounded-xl border-2 text-xs font-bold ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {probeAns !== null && (
                <div className={`p-3 rounded-xl text-xs ${probeAns === 3 ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200' : 'bg-red-50 text-red-900 dark:bg-red-950/40 dark:text-red-200'}`}>
                  <strong>{probeAns === 3 ? 'Richtig (+10 XP, +5 Coins)!' : 'Nicht ganz:'}</strong> Im Gesetz von Hagen-Poiseuille steht der Radius in der 4. Potenz im Nenner (1 / 0,5^4 = 16).
                </div>
              )}
            </section>
          </div>
        )}

        {/* ============================================================== */}
        {/* 2. ONLINE-LEHRBUCH (ALLE 14 UNTERKAPITEL, SVGS, KARTEIKARTEN)  */}
        {/* ============================================================== */}
        {activeTab === 'lehrbuch' && (
          <LehrbuchView
            selectedChapterId={selectedChapterId}
            setSelectedChapterId={setSelectedChapterId}
            completedChapters={completedChapters}
            onMarkComplete={(id) => {
              if (!completedChapters.includes(id)) {
                setCompletedChapters((p) => [...p, id]);
                addXpAndCoins(15, 25);
                SoundEngine.win();
                showToast(`Kapitel ${id} abgeschlossen (+25 XP, +15 Coins)!`);
              }
            }}
            onStartQuiz={(subtestId) => {
              setPracticeSubTab('subtests');
              setActiveTab('practice');
              const qs = QUESTIONS_DB.filter((q) => q.subtest === subtestId);
              setSession({
                subtest: subtestId,
                mode: 'learn',
                questions: qs.length ? qs : QUESTIONS_DB.slice(0, 3),
                idx: 0,
                answers: {},
                confirmed: {},
                struck: {},
                flagged: {},
                isRetry: false,
                finished: false,
                timeLeft: 0
              });
            }}
            bgCard={bgCard}
            darkMode={darkMode}
            textMuted={textMuted}
          />
        )}

        {/* ============================================================== */}
        {/* 3. ÜBEN & ENDLOS-TRAINER                                       */}
        {/* ============================================================== */}
        {activeTab === 'practice' && (
          <PracticeAndTrainerView
            practiceSubTab={practiceSubTab}
            setPracticeSubTab={setPracticeSubTab}
            session={session}
            setSession={setSession}
            timeFactor={timeFactor}
            isStaff={isStaff}
            hearts={hearts}
            setHearts={setHearts}
            onReward={addXpAndCoins}
            onRecordError={recordError}
            bgCard={bgCard}
            darkMode={darkMode}
            textMuted={textMuted}
            showToast={showToast}
          />
        )}

        {/* ============================================================== */}
        {/* 4. NC-KOMPASS (36 UNIS, KARTE, VERGLEICH)                      */}
        {/* ============================================================== */}
        {activeTab === 'kompass' && (
          <NCKompassView
            abi={abi} setAbi={setAbi}
            abiPoints={abiPoints} setAbiPoints={setAbiPoints}
            bundesland={bundesland} setBundesland={setBundesland}
            hasAusbildung={hasAusbildung} setHasAusbildung={setHasAusbildung}
            hasDienst={hasDienst} setHasDienst={setHasDienst}
            hasPreis={hasPreis} setHasPreis={setHasPreis}
            wishUnis={wishUnis} toggleWishUni={toggleWishUni}
            onOpenUniWeg={() => setActiveTab('uniweg')}
            bgCard={bgCard} darkMode={darkMode} textMuted={textMuted}
          />
        )}

        {/* ============================================================== */}
        {/* 5. MEIN UNI-WEG (DUAL-EKG, WOCHENPLAN, MEILENSTEINE)           */}
        {/* ============================================================== */}
        {activeTab === 'uniweg' && (
          <MeinUniWegView
            wishUnis={wishUnis}
            toggleWishUni={toggleWishUni}
            profile={{ abi, abiPoints, bundesland, hasAusbildung, hasDienst, hasPreis }}
            xp={xp}
            completedChapters={completedChapters}
            errorBook={errorBook}
            highscores={highscores}
            weeklyChecks={weeklyChecks}
            setWeeklyChecks={setWeeklyChecks}
            onOpenKompass={() => setActiveTab('kompass')}
            bgCard={bgCard}
            darkMode={darkMode}
            textMuted={textMuted}
          />
        )}

        {/* ============================================================== */}
        {/* 6. MEHR-BEREICH (RANKING, FEHLERHEFT, SPIELE, COACH, ADMIN)    */}
        {/* ============================================================== */}
        {activeTab === 'mehr' && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'ranking', label: 'Wochen-Ranking', icon: Trophy },
                { id: 'fehlerheft', label: `Fehlerheft (${errorBook.length})`, icon: BookMarked },
                { id: 'games', label: 'Spiele', icon: Gamepad2 },
                { id: 'coach', label: 'KI-Coach Puls', icon: MessageSquare },
                { id: 'rewards', label: 'Belohnungen', icon: Gift },
                { id: 'legal', label: 'Rechtliches', icon: ShieldCheck },
                { id: 'admin', label: 'Admin', icon: Shield }
              ].map((st) => {
                const Icon = st.icon;
                return (
                  <button
                    key={st.id}
                    onClick={() => setMoreTab(st.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                      moreTab === st.id
                        ? 'bg-blue-700 text-white border-blue-700'
                        : darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" /> {st.label}
                  </button>
                );
              })}
            </div>

            {moreTab === 'ranking' && (
              <WeeklyRankingView
                weeklyRanking={weeklyRanking}
                loading={rankingLoading}
                currentUser={authUser}
                weeklyXp={weeklyXp}
                weekKey={weekKey}
                onRefresh={() => fetchWeeklyRanking(authUser, dbProfile)}
                onOpenAuth={() => { setAuthMode('register'); setAuthModalOpen(true); }}
                bgCard={bgCard}
                darkMode={darkMode}
                textMuted={textMuted}
              />
            )}

            {moreTab === 'fehlerheft' && (
              <ErrorBookView
                errorBook={errorBook}
                setErrorBook={setErrorBook}
                onReward={addXpAndCoins}
                bgCard={bgCard} darkMode={darkMode} textMuted={textMuted} showToast={showToast}
              />
            )}

            {moreTab === 'games' && (
              <GamesHub
                coins={coins}
                onDeltaCoins={(d) => addXpAndCoins(d, 0)}
                onDeltaXp={(x) => addXpAndCoins(0, x)}
                pulsSkin={pulsSkin} highscores={highscores} setHighscores={setHighscores}
                onRecordError={recordError} bgCard={bgCard} darkMode={darkMode} textMuted={textMuted} showToast={showToast}
              />
            )}

            {moreTab === 'coach' && (
              <PulsCoachView
                isExamRunning={isExamRunning}
                pulsSkin={pulsSkin}
                errorBook={errorBook}
                targetUni={wishUnis.join(', ') || 'Universität Heidelberg'}
                careerTitle={career.current.title}
                xp={xp}
                bgCard={bgCard} darkMode={darkMode} textMuted={textMuted}
              />
            )}

            {moreTab === 'legal' && (
              <LegalView
                section={legalSection}
                setSection={setLegalSection}
                bgCard={bgCard}
                darkMode={darkMode}
                textMuted={textMuted}
              />
            )}

            {moreTab === 'rewards' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${bgCard}`}>
                  <div>
                    <Heart className="w-7 h-7 text-red-700 fill-red-700 mb-2" />
                    <h2 className="font-extrabold text-base">Volle Herzen (5/5)</h2>
                    <p className={`text-xs mt-1 ${textMuted}`}>100 % kostenlos mit erspielten Coins.</p>
                  </div>
                  <button
                    onClick={() => {
                      if (coins < 40) { SoundEngine.err(); showToast('40 Coins benötigt.'); return; }
                      addXpAndCoins(-40, 0); setHearts(5); SoundEngine.win(); showToast('Herzen auf 5/5 aufgefüllt.');
                    }}
                    className="w-full py-2.5 rounded-xl bg-red-800 text-white font-bold text-xs"
                  >
                    Einlösen (40 Coins)
                  </button>
                </div>
                {['clinic', 'night'].map((sk) => {
                  const owned = unlockedSkins.includes(sk);
                  return (
                    <div key={sk} className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${bgCard}`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <h2 className="font-extrabold text-base">Skin: {PULS_SKINS[sk].name}</h2>
                          <p className={`text-xs mt-1 ${textMuted}`}>Neues Design für Maskottchen Puls.</p>
                        </div>
                        <PulsMascot mood="happy" skin={sk} size={48} />
                      </div>
                      <button
                        onClick={() => {
                          if (owned) { setPulsSkin(pulsSkin === sk ? 'classic' : sk); showToast('Skin gewechselt.'); return; }
                          if (coins < 80) { SoundEngine.err(); showToast('80 Coins benötigt.'); return; }
                          addXpAndCoins(-80, 0); setUnlockedSkins((s) => [...s, sk]); setPulsSkin(sk); SoundEngine.win(); showToast('Skin freigeschaltet!');
                        }}
                        className="w-full py-2.5 rounded-xl bg-blue-700 text-white font-bold text-xs"
                      >
                        {owned ? (pulsSkin === sk ? 'Aktiv (Zurück zu Klassisch)' : 'Aktivieren') : 'Freischalten (80 Coins)'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {moreTab === 'admin' && (
              <AdminPanelView
                isAdmin={isAdmin}
                isModerator={isModerator}
                maintenance={maintenance}
                setMaintenance={setMaintenance}
                allUsers={allUsers}
                usersLoading={usersLoading}
                onRefreshUsers={fetchAllUsers}
                authUser={authUser}
                onOpenAuth={() => { setAuthMode('login'); setAuthModalOpen(true); }}
                bgCard={bgCard}
                darkMode={darkMode}
                textMuted={textMuted}
                showToast={showToast}
              />
            )}
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer
        className={`border-t py-6 px-4 text-xs ${
          darkMode ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-600'
        }`}
      >
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <strong className={darkMode ? 'text-slate-100' : 'text-slate-900'}>
                PulsNat – 100 % kostenlos &amp; werbefrei
              </strong>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200">
                www.pulsnat.de
              </span>
            </div>
            <p className="text-[11px]">
              Unabhängiges, privates Lernportal für den TMSnat. Keine offizielle Verbindung zur ITB Consulting GmbH, tms-info.org oder hochschulstart.de.
            </p>
          </div>
          <nav aria-label="Rechtliche Links" className="flex flex-wrap items-center gap-3 font-bold">
            <button onClick={() => openLegal('impressum')} className="hover:text-red-800 dark:hover:text-red-400 underline underline-offset-4 py-1">
              Impressum
            </button>
            <span aria-hidden="true" className="opacity-40">·</span>
            <button onClick={() => openLegal('datenschutz')} className="hover:text-blue-700 dark:hover:text-blue-400 underline underline-offset-4 py-1">
              Datenschutz
            </button>
            <span aria-hidden="true" className="opacity-40">·</span>
            <button onClick={() => openLegal('unabhaengigkeit')} className="hover:text-blue-700 dark:hover:text-blue-400 underline underline-offset-4 py-1">
              Unabhängigkeitshinweis
            </button>
          </nav>
        </div>
      </footer>

      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-lg border-l-4 border-l-blue-600">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6B. WOCHEN-RANKING & ADMIN-PANEL KOMPONENTEN
// ============================================================================

function WeeklyRankingView({ weeklyRanking, loading, currentUser, weeklyXp, weekKey, onRefresh, onOpenAuth, bgCard, darkMode, textMuted }) {
  return (
    <div className="space-y-4">
      <div className={`rounded-2xl border p-6 border-t-4 border-t-amber-500 flex flex-wrap items-center justify-between gap-4 ${bgCard}`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <h1 className="text-xl font-extrabold">Wochen-Ranking ({weekKey})</h1>
          </div>
          <p className={`text-xs ${textMuted}`}>
            Sammle durch Kapitel, Übungen und Spiele Wochen-XP. <strong>Platz 1 am Ende der Woche erhält automatisch +150 Extra-Coins!</strong>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 text-xs font-extrabold">
            Deine Wochen-XP: {weeklyXp} XP
          </span>
          <button onClick={onRefresh} className="px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Aktualisieren
          </button>
        </div>
      </div>

      {!currentUser && (
        <div className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-blue-700 ${bgCard}`}>
          <p className="text-xs font-semibold">
            Melde dich kostenlos an, um im öffentlichen Wochen-Ranking zu erscheinen und die +150 Extra-Coins zu gewinnen.
          </p>
          <button onClick={onOpenAuth} className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold">
            Jetzt kostenlos teilnehmen
          </button>
        </div>
      )}

      <div className={`rounded-2xl border overflow-hidden ${bgCard}`}>
        {loading ? (
          <div className={`p-8 text-center text-xs ${textMuted}`}>Lade Rangliste...</div>
        ) : weeklyRanking.length === 0 ? (
          <div className={`p-8 text-center text-xs ${textMuted}`}>
            In dieser Woche wurden noch keine XP eingetragen. Starte eine Übung, um Platz 1 zu übernehmen!
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {weeklyRanking.map((row, idx) => {
              const isMe = currentUser && row.id === currentUser.id;
              const name = row.username || row.email?.split('@')[0] || `Lernende/r #${idx + 1}`;
              return (
                <div
                  key={row.id}
                  className={`px-5 py-3.5 flex items-center justify-between text-xs ${
                    isMe ? 'bg-blue-50/70 dark:bg-blue-950/30 font-extrabold' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center font-extrabold ${
                        idx === 0
                          ? 'bg-amber-400 text-slate-950'
                          : idx === 1
                          ? 'bg-slate-300 text-slate-900'
                          : idx === 2
                          ? 'bg-amber-700 text-white'
                          : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span>{name}</span>
                        {isMe && <span className="px-1.5 py-0.5 rounded bg-blue-700 text-white text-[10px]">Du</span>}
                        {idx === 0 && <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold">+150 Coins Kurs</span>}
                      </div>
                      <div className={`text-[11px] ${textMuted}`}>Gesamt: {row.xp ?? 0} XP</div>
                    </div>
                  </div>
                  <div className="font-extrabold text-red-800 dark:text-red-400 text-sm">
                    {row.weekly_xp ?? 0} XP
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function AdminPanelView({ isAdmin, isModerator, maintenance, setMaintenance, allUsers, usersLoading, onRefreshUsers, authUser, onOpenAuth, bgCard, darkMode, textMuted, showToast }) {
  const updateUserRole = async (userId, newRole) => {
    if (!isAdmin) { showToast('Nur Admins dürfen Rollen ändern.'); return; }
    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', userId);
    if (error) {
      showToast('Fehler beim Aktualisieren der Rolle (RLS prüfen).');
    } else {
      SoundEngine.ok();
      showToast(`Rolle auf "${newRole}" gesetzt.`);
      onRefreshUsers();
    }
  };

  const adjustUserCoins = async (userId, currentCoins, delta) => {
    if (!isModerator) return;
    const nextCoins = Math.max(0, (currentCoins ?? 0) + delta);
    const { error } = await supabase.from('profiles').update({ coins: nextCoins }).eq('id', userId);
    if (!error) {
      SoundEngine.coin();
      showToast(`Coins auf ${nextCoins} aktualisiert.`);
      onRefreshUsers();
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={`rounded-2xl border p-5 space-y-3 ${bgCard}`}>
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base">Lokaler Wartungsmodus</h2>
            <button
              onClick={() => setMaintenance((m) => !m)}
              className={`w-14 h-7 rounded-full p-1 ${maintenance ? 'bg-red-800' : 'bg-slate-300 dark:bg-slate-700'}`}
              aria-label="Wartungsmodus umschalten"
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-transform ${maintenance ? 'translate-x-7' : ''}`} />
            </button>
          </div>
          <p className={`text-xs ${textMuted}`}>Sperrt die Mitglieder-Ansicht für Wartungsarbeiten.</p>
        </div>

        <div className={`rounded-2xl border p-5 space-y-2 ${bgCard}`}>
          <h2 className="font-bold text-base flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-red-800" /> Admin-Status
          </h2>
          {authUser ? (
            <p className={`text-xs ${textMuted}`}>
              Angemeldet als <strong>{authUser.email}</strong> · Berechtigung: <strong className="text-red-800 dark:text-red-400">{isAdmin ? 'Admin' : isModerator ? 'Moderator' : 'Mitglied'}</strong>
            </p>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <p className={`text-xs ${textMuted}`}>Nicht angemeldet.</p>
              <button onClick={onOpenAuth} className="px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-bold">Anmelden</button>
            </div>
          )}
        </div>
      </div>

      {isModerator && (
        <div className={`rounded-2xl border p-5 space-y-4 ${bgCard}`}>
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-700 dark:text-blue-400" /> Registrierte Nutzer &amp; Rollenverwaltung ({allUsers.length})
            </h2>
            <button onClick={onRefreshUsers} className="px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1">
              <RefreshCw className={`w-3.5 h-3.5 ${usersLoading ? 'animate-spin' : ''}`} /> Laden
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="py-2 pr-3">Nutzer</th>
                  <th className="py-2 px-3">Rolle</th>
                  <th className="py-2 px-3">XP / Woche</th>
                  <th className="py-2 px-3">Coins</th>
                  <th className="py-2 pl-3 text-right">Aktionen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {allUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 pr-3 font-bold">
                      <div>{u.username || 'Ohne Namen'}</div>
                      <div className={`text-[11px] font-normal ${textMuted}`}>{u.email || u.id.slice(0, 8)}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      {isAdmin ? (
                        <select
                          value={u.role || 'user'}
                          onChange={(e) => updateUserRole(u.id, e.target.value)}
                          className={`px-2 py-1 rounded border text-xs font-bold ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-white border-slate-300'}`}
                        >
                          <option value="user">user</option>
                          <option value="moderator">moderator</option>
                          <option value="admin">admin</option>
                        </select>
                      ) : (
                        <span className="font-bold">{u.role || 'user'}</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">{u.xp ?? 0} / {u.weekly_xp ?? 0}</td>
                    <td className="py-2.5 px-3 font-bold text-amber-600">{u.coins ?? 0}</td>
                    <td className="py-2.5 pl-3 text-right space-x-1">
                      <button
                        onClick={() => adjustUserCoins(u.id, u.coins, 50)}
                        className="px-2 py-1 rounded bg-blue-700 text-white font-bold"
                      >
                        +50 Coins
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 7. LEHRBUCH-KOMPONENTE (INHALTSVERZEICHNIS, SVGS, FLIP-KARTEIKARTEN)
// ============================================================================

function LehrbuchView({ selectedChapterId, setSelectedChapterId, completedChapters, onMarkComplete, onStartQuiz, bgCard, darkMode, textMuted }) {
  const chapter = CHAPTERS_DB.find((c) => c.id === selectedChapterId) || CHAPTERS_DB[0];
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    setCardIdx(0);
    setFlipped(false);
  }, [selectedChapterId]);

  const card = chapter.flashcards[cardIdx] || chapter.flashcards[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <aside className={`rounded-2xl border p-4 space-y-2 h-fit ${bgCard}`}>
        <div className="font-extrabold text-sm flex items-center gap-1.5 mb-2">
          <Layers className="w-4 h-4 text-blue-700 dark:text-blue-400" /> Inhaltsverzeichnis (14 Kapitel)
        </div>
        <div className="space-y-1 max-h-[540px] overflow-y-auto pr-1">
          {CHAPTERS_DB.map((c) => {
            const active = c.id === chapter.id;
            const done = completedChapters.includes(c.id);
            return (
              <button
                key={c.id}
                onClick={() => setSelectedChapterId(c.id)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-red-800 text-white'
                    : darkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-800'
                }`}
              >
                <span className="truncate">{c.title}</span>
                {done && <Check className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-emerald-600'}`} />}
              </button>
            );
          })}
        </div>
      </aside>

      <article className={`lg:col-span-3 rounded-2xl border p-6 space-y-6 ${bgCard}`}>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4 border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-xs font-bold text-blue-700 dark:text-blue-400">{chapter.chapterTitle}</div>
            <h1 className="text-xl sm:text-2xl font-extrabold mt-0.5">{chapter.title}</h1>
          </div>
          <div className="flex gap-2">
            <button onClick={() => onMarkComplete(chapter.id)} className="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold">
              {completedChapters.includes(chapter.id) ? 'Abgeschlossen ✓' : 'Als gelernt markieren'}
            </button>
            <button onClick={() => onStartQuiz(chapter.subtest)} className="px-3.5 py-2 rounded-xl bg-red-800 hover:bg-red-900 text-white text-xs font-bold">
              Kapitel-Quiz
            </button>
          </div>
        </div>

        <div className={`p-4 rounded-xl border-l-4 border-l-red-800 ${darkMode ? 'bg-slate-950' : 'bg-red-50/50'}`}>
          <div className="text-xs font-extrabold text-red-800 dark:text-red-400 mb-1">1. Einstieg</div>
          <p className="text-sm leading-relaxed">{chapter.intro}</p>
        </div>

        <div>
          <h2 className="font-extrabold text-base mb-1">2. Einfach erklärt</h2>
          <p className={`leading-relaxed ${textMuted}`}>{chapter.simple}</p>
        </div>

        <figure className="space-y-2">
          <ChapterIllustration chapterId={chapter.id} ariaLabel={chapter.svgAria} darkMode={darkMode} />
          <figcaption className={`text-xs text-center font-semibold ${textMuted}`}>{chapter.svgCaption}</figcaption>
        </figure>

        <div>
          <h2 className="font-extrabold text-base mb-2">3. Schritt-für-Schritt-Erklärung</h2>
          <ol className="list-decimal pl-5 space-y-2 text-sm leading-relaxed">
            {chapter.steps.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={`p-4 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <h3 className="font-extrabold text-sm mb-2">4. Praxisbeispiele</h3>
            <ul className="list-disc pl-4 space-y-1.5 text-xs leading-relaxed">
              {chapter.examples.map((ex, i) => <li key={i}>{ex}</li>)}
            </ul>
          </div>
          <div className={`p-4 rounded-xl border ${darkMode ? 'bg-blue-950/30 border-blue-900' : 'bg-blue-50 border-blue-200'}`}>
            <h3 className="font-extrabold text-sm text-blue-800 dark:text-blue-300 mb-2">5. Eselsbrücke</h3>
            <p className="text-xs font-semibold leading-relaxed">{chapter.mnemonic}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={`p-4 rounded-xl border ${darkMode ? 'bg-red-950/20 border-red-900' : 'bg-red-50/50 border-red-200'}`}>
            <h3 className="font-extrabold text-sm text-red-800 dark:text-red-400 mb-2">6. Häufige Fehler</h3>
            <ul className="list-disc pl-4 space-y-1 text-xs">
              {chapter.mistakes.map((m, i) => <li key={i}>{m}</li>)}
            </ul>
          </div>
          <div className={`p-4 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <h3 className="font-extrabold text-sm mb-2">7. Zusammenfassung</h3>
            <p className="text-xs leading-relaxed">{chapter.summary}</p>
          </div>
        </div>

        <div>
          <h2 className="font-extrabold text-base mb-2">8. Glossar</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {chapter.glossary.map((g) => (
              <div key={g.term} className={`p-3 rounded-xl border text-xs ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <strong className="text-blue-700 dark:text-blue-400">{g.term}:</strong> {g.def}
              </div>
            ))}
          </div>
        </div>

        <div className={`p-5 rounded-2xl border-2 border-blue-700/40 space-y-3 ${darkMode ? 'bg-slate-950' : 'bg-blue-50/30'}`}>
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-blue-800 dark:text-blue-400">Interaktive Karteikarte ({cardIdx + 1} / {chapter.flashcards.length})</span>
            <span className={textMuted}>Zum Umdrehen anklicken</span>
          </div>
          <button
            onClick={() => setFlipped((f) => !f)}
            className={`w-full p-6 rounded-xl border text-center font-bold text-sm min-h-[100px] flex items-center justify-center ${bgCard}`}
          >
            {flipped ? <span className="text-emerald-700 dark:text-emerald-400">{card.a}</span> : <span>{card.q}</span>}
          </button>
          <div className="flex justify-between">
            <button onClick={() => { setFlipped(false); setCardIdx((i) => (i - 1 + chapter.flashcards.length) % chapter.flashcards.length); }} className="px-3 py-1.5 rounded-lg border text-xs font-bold">
              Zurück
            </button>
            <button onClick={() => { setFlipped(false); setCardIdx((i) => (i + 1) % chapter.flashcards.length); }} className="px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-bold">
              Nächste Karte
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}

// ============================================================================
// 8. ÜBEN & ENDLOS-TRAINER
// ============================================================================

function PracticeAndTrainerView({ practiceSubTab, setPracticeSubTab, session, setSession, timeFactor, isStaff, hearts, setHearts, onReward, onRecordError, bgCard, darkMode, textMuted, showToast }) {
  const [mode, setMode] = useState('learn');
  const [scratch, setScratch] = useState('');
  const [hlMap, setHlMap] = useState({});
  const [faktenMem, setFaktenMem] = useState(null);

  const [genType, setGenType] = useState('math');
  const [genQ, setGenQ] = useState(() => generateMathTrainerQuestion(1));
  const [genSel, setGenSel] = useState(null);
  const [genChecked, setGenChecked] = useState(false);

  const startSubtest = (subId) => {
    if (!isStaff && hearts <= 0) { showToast('Keine Herzen mehr. Fülle sie unter Mehr -> Belohnungen auf.'); return; }
    if (subId === 'fakten') {
      setFaktenMem({ profiles: generateMemoryProfiles(5) });
      setSession(null);
      return;
    }
    const qs = QUESTIONS_DB.filter((q) => q.subtest === subId);
    const list = subId === 'quanti' ? [...qs, generateMathTrainerQuestion(2)] : qs.length ? qs : QUESTIONS_DB.slice(0, 3);
    setSession({
      subtest: subId,
      mode,
      questions: list,
      idx: 0,
      answers: {},
      confirmed: {},
      struck: {},
      flagged: {},
      isRetry: false,
      finished: false,
      timeLeft: Math.round((mode === 'blitz' ? 300 : list.length * 90) * timeFactor)
    });
  };

  useEffect(() => {
    if (!session || session.finished || session.mode === 'learn') return;
    const id = setInterval(() => {
      setSession((p) => (p && !p.finished ? (p.timeLeft <= 1 ? { ...p, timeLeft: 0, finished: true } : { ...p, timeLeft: p.timeLeft - 1 }) : p));
    }, 1000);
    return () => clearInterval(id);
  }, [session?.finished, session?.mode, setSession]);

  const letters = ['A', 'B', 'C', 'D', 'E'];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button onClick={() => setPracticeSubTab('subtests')} className={`px-4 py-2 rounded-xl text-xs font-bold border ${practiceSubTab === 'subtests' ? 'bg-red-800 text-white border-red-800' : ''}`}>
            Alle 7 Untertests
          </button>
          <button onClick={() => setPracticeSubTab('trainer')} className={`px-4 py-2 rounded-xl text-xs font-bold border ${practiceSubTab === 'trainer' ? 'bg-blue-700 text-white border-blue-700' : ''}`}>
            Endlos-Trainer (Generatoren)
          </button>
        </div>
        {practiceSubTab === 'subtests' && !session && (
          <div className="flex gap-1.5">
            {[{ id: 'learn', l: 'Lernmodus' }, { id: 'exam', l: 'Prüfung' }, { id: 'blitz', l: '5-Min.-Blitz' }].map((m) => (
              <button key={m.id} onClick={() => setMode(m.id)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${mode === m.id ? 'bg-blue-700 text-white border-blue-700' : ''}`}>
                {m.l}
              </button>
            ))}
          </div>
        )}
      </div>

      {practiceSubTab === 'subtests' && !session && !faktenMem && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SUBTESTS.map((st) => (
            <div key={st.id} className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${bgCard}`}>
              <div>
                <h2 className="font-extrabold text-base">{st.name}</h2>
                <p className={`text-xs mt-1 ${textMuted}`}>{st.short}</p>
              </div>
              <button onClick={() => startSubtest(st.id)} className="w-full py-2.5 rounded-xl bg-red-800 hover:bg-red-900 text-white font-bold text-xs">
                Training starten
              </button>
            </div>
          ))}
        </div>
      )}

      {faktenMem && (
        <div className={`rounded-2xl border p-6 space-y-4 ${bgCard}`}>
          <div className="flex justify-between items-center">
            <h2 className="font-extrabold text-base">Fakten lernen – Einprägephase (5 Profile)</h2>
            <button
              onClick={() => {
                const qs = faktenMem.profiles.map((p, i) => {
                  const opts = faktenMem.profiles.map((x) => x.diag).sort();
                  return {
                    id: `fk-${i}`, subtest: 'fakten', subject: 'Fakten lernen', topic: 'Wiedergabe',
                    stem: `Welche Diagnose gehört zu ${p.name} (${p.age} J., ${p.job})?`,
                    options: opts, correctIndex: opts.indexOf(p.diag),
                    optionExplanations: opts.map((o) => (o === p.diag ? `Richtig: ${p.name} hat ${p.diag}.` : 'Falsch.')),
                    solutionSteps: `${p.name} -> ${p.diag}.`, timeTip: 'Loci-Route nutzen.'
                  };
                });
                setFaktenMem(null);
                setSession({ subtest: 'fakten', mode: 'learn', questions: qs, idx: 0, answers: {}, confirmed: {}, struck: {}, flagged: {}, isRetry: false, finished: false, timeLeft: 0 });
              }}
              className="px-4 py-2 rounded-xl bg-red-800 text-white text-xs font-bold"
            >
              Zur Abfrage wechseln
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {faktenMem.profiles.map((p, i) => (
              <div key={i} className={`p-3.5 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="font-extrabold text-sm">{p.name} ({p.age})</div>
                <div className={`text-xs ${textMuted}`}>{p.job}</div>
                <div className="text-xs font-bold text-red-800 dark:text-red-400 mt-1">{p.diag}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {session && !session.finished && (() => {
        const q = session.questions[session.idx];
        const sel = session.answers[q.id];
        const isConf = session.mode === 'learn' && !!session.confirmed[q.id];
        const struck = session.struck[q.id] || [];

        const handleNext = () => {
          if (session.mode === 'learn' && !isConf) {
            if (sel === undefined) return;
            if (sel === q.correctIndex) SoundEngine.ok();
            else { SoundEngine.err(); onRecordError(q, sel); if (!isStaff && !session.isRetry) setHearts((h) => Math.max(0, h - 1)); }
            setSession((p) => ({ ...p, confirmed: { ...p.confirmed, [q.id]: true } }));
            return;
          }
          if (session.idx < session.questions.length - 1) {
            setSession((p) => ({ ...p, idx: p.idx + 1 }));
            return;
          }
          const wrong = session.questions.filter((item) => session.answers[item.id] !== item.correctIndex);
          if (wrong.length > 0) {
            wrong.forEach((w) => onRecordError(w, session.answers[w.id]));
            showToast(`Pflicht-Fehlerwiederholung: ${wrong.length} Aufgabe(n) korrigieren.`);
            setSession((p) => ({ ...p, mode: 'learn', questions: wrong, idx: 0, answers: {}, confirmed: {}, isRetry: true }));
            return;
          }
          SoundEngine.win();
          onReward(30, 50);
          setSession((p) => ({ ...p, finished: true }));
        };

        return (
          <div className="max-w-3xl mx-auto space-y-4">
            <div className={`rounded-2xl border p-4 flex justify-between items-center ${bgCard}`}>
              <div className="flex items-center gap-2">
                <button onClick={() => setSession(null)} className="text-xs font-bold underline">Beenden</button>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200">
                  {session.isRetry ? 'Fehlerkorrektur' : q.subject} · {session.idx + 1}/{session.questions.length}
                </span>
              </div>
              {session.mode !== 'learn' && <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-red-800 text-white">{formatTime(session.timeLeft)}</span>}
            </div>

            <div className={`rounded-2xl border p-5 space-y-4 ${bgCard}`}>
              {q.passage && (
                <div className={`p-3.5 rounded-xl border text-xs leading-relaxed ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="font-bold text-blue-700 dark:text-blue-400 mb-1 flex items-center gap-1"><Highlighter className="w-3.5 h-3.5" /> Sätze zum Markieren anklicken:</div>
                  {q.passage.map((s, si) => (
                    <span key={si} onClick={() => setHlMap((m) => ({ ...m, [`${q.id}-${si}`]: !m[`${q.id}-${si}`] }))} className={`cursor-pointer mr-1 rounded px-0.5 ${hlMap[`${q.id}-${si}`] ? 'bg-amber-200 dark:bg-amber-800/70' : ''}`}>
                      {s}
                    </span>
                  ))}
                </div>
              )}
              {q.chartMeta && <MedicalSvgChart meta={q.chartMeta} darkMode={darkMode} />}
              <h2 className="font-bold text-base">{q.stem}</h2>
              <div className="space-y-2">
                {q.options.map((opt, idx) => (
                  <div key={idx} className="flex gap-1.5">
                    <button
                      disabled={isConf}
                      onClick={() => setSession((p) => ({ ...p, answers: { ...p.answers, [q.id]: idx } }))}
                      className={`flex-1 text-left p-3 rounded-xl border-2 flex items-start gap-3 ${
                        isConf
                          ? idx === q.correctIndex ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40' : idx === sel ? 'border-red-600 bg-red-50 dark:bg-red-950/40' : 'border-slate-200 dark:border-slate-800'
                          : idx === sel ? 'border-red-800 bg-red-50 dark:bg-red-950/40' : darkMode ? 'border-slate-700' : 'border-slate-200'
                      }`}
                    >
                      <span className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-800 text-xs font-bold flex items-center justify-center shrink-0">{letters[idx]}</span>
                      <span className={struck.includes(idx) ? 'line-through opacity-40' : ''}>{opt}</span>
                    </button>
                    <button
                      onClick={() => setSession((p) => ({ ...p, struck: { ...p.struck, [q.id]: struck.includes(idx) ? struck.filter((x) => x !== idx) : [...struck, idx] } }))}
                      className="px-2.5 rounded-xl border"
                      aria-label="Option durchstreichen"
                    >
                      <Strikethrough className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              {session.subtest === 'arith' && (
                <textarea rows={2} value={scratch} onChange={(e) => setScratch(e.target.value)} placeholder="Notizfeld (kein Taschenrechner)..." className={`w-full p-2.5 rounded-xl border font-mono text-xs ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} />
              )}
              {isConf && (
                <div className="space-y-1.5 pt-2 border-t text-xs">
                  {q.optionExplanations?.map((ex, i) => (
                    <div key={i} className={`p-2 rounded-lg border ${i === q.correctIndex ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/30' : 'border-slate-200 dark:border-slate-800'}`}>
                      <strong>{letters[i]}:</strong> {ex}
                    </div>
                  ))}
                </div>
              )}
              <div className="flex justify-end">
                <button onClick={handleNext} disabled={session.mode === 'learn' && !isConf && sel === undefined} className="px-5 py-2.5 rounded-xl bg-red-800 disabled:opacity-40 text-white font-bold text-xs">
                  {session.mode === 'learn' && !isConf ? 'Prüfen' : 'Weiter'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {session && session.finished && (
        <div className={`max-w-md mx-auto rounded-2xl border p-7 text-center space-y-4 ${bgCard}`}>
          <h2 className="text-xl font-extrabold">Session abgeschlossen (+30 Coins, +50 XP)</h2>
          <button onClick={() => setSession(null)} className="px-5 py-2.5 rounded-xl bg-red-800 text-white font-bold text-xs">Weitere Übung</button>
        </div>
      )}

      {practiceSubTab === 'trainer' && (
        <div className={`rounded-2xl border p-5 space-y-4 ${bgCard}`}>
          <div className="flex flex-wrap justify-between gap-2">
            <div className="flex gap-2">
              <button onClick={() => { setGenType('math'); setGenQ(generateMathTrainerQuestion(Date.now())); setGenSel(null); setGenChecked(false); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${genType === 'math' ? 'bg-blue-700 text-white border-blue-700' : ''}`}>
                Rechen-Generator
              </button>
              <button onClick={() => { setGenType('chart'); setGenQ(generateChartTrainerQuestion(Date.now())); setGenSel(null); setGenChecked(false); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${genType === 'chart' ? 'bg-blue-700 text-white border-blue-700' : ''}`}>
                Diagramm-Generator
              </button>
            </div>
            <button onClick={() => { setGenQ(genType === 'math' ? generateMathTrainerQuestion(Date.now()) : generateChartTrainerQuestion(Date.now())); setGenSel(null); setGenChecked(false); }} className="text-xs font-bold text-red-800 dark:text-red-400 flex items-center gap-1">
              <RefreshCw className="w-3.5 h-3.5" /> Neue Aufgabe
            </button>
          </div>
          {genQ.chartMeta && <MedicalSvgChart meta={genQ.chartMeta} darkMode={darkMode} />}
          <h2 className="font-bold text-base">{genQ.stem}</h2>
          <div className="space-y-2">
            {genQ.options.map((opt, idx) => (
              <button
                key={idx}
                disabled={genChecked}
                onClick={() => setGenSel(idx)}
                className={`w-full text-left p-3 rounded-xl border-2 text-xs font-semibold ${
                  genChecked
                    ? idx === genQ.correctIndex ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40' : idx === genSel ? 'border-red-600 bg-red-50 dark:bg-red-950/40' : 'border-slate-200 dark:border-slate-800'
                    : idx === genSel ? 'border-blue-700 bg-blue-50 dark:bg-blue-950/40' : darkMode ? 'border-slate-700' : 'border-slate-200'
                }`}
              >
                <strong>{letters[idx]}:</strong> {opt}
              </button>
            ))}
          </div>
          {genChecked && <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs"><strong>Lösungsweg:</strong> {genQ.solutionSteps}</div>}
          <div className="flex justify-end">
            {!genChecked ? (
              <button
                disabled={genSel === null}
                onClick={() => {
                  setGenChecked(true);
                  if (genSel === genQ.correctIndex) { SoundEngine.ok(); onReward(8, 15); }
                  else { SoundEngine.err(); onRecordError(genQ, genSel); }
                }}
                className="px-5 py-2 rounded-xl bg-red-800 disabled:opacity-40 text-white text-xs font-bold"
              >
                Prüfen
              </button>
            ) : (
              <button onClick={() => { setGenQ(genType === 'math' ? generateMathTrainerQuestion(Date.now()) : generateChartTrainerQuestion(Date.now())); setGenSel(null); setGenChecked(false); }} className="px-5 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold">
                Nächste Aufgabe
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 9. NC-KOMPASS & MEIN UNI-WEG
// ============================================================================

function NCKompassView({ abi, setAbi, abiPoints, setAbiPoints, bundesland, setBundesland, hasAusbildung, setHasAusbildung, hasDienst, setHasDienst, hasPreis, setHasPreis, wishUnis, toggleWishUni, onOpenUniWeg, bgCard, darkMode, textMuted }) {
  const [showOpt, setShowOpt] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [compare, setCompare] = useState([]);

  const list = useMemo(() => {
    const prof = { abi, abiPoints, bundesland, hasAusbildung, hasDienst, hasPreis };
    return UNIS_36.map((u) => evaluateUni(u, prof)).sort((a, b) => (a.rank !== b.rank ? a.rank - b.rank : a.sw - b.sw));
  }, [abi, abiPoints, bundesland, hasAusbildung, hasDienst, hasPreis]);

  return (
    <div className="space-y-6">
      <section className={`rounded-2xl border p-6 space-y-4 border-t-4 border-t-blue-700 ${bgCard}`}>
        <div className="flex flex-wrap justify-between gap-2">
          <div>
            <h1 className="text-2xl font-extrabold">NC-Kompass (36 staatliche Medizin-Unis)</h1>
            <p className={`text-xs ${textMuted}`}>Schätzung auf Basis früherer TMS-Grenzwerte – für den TMSnat 2027 existieren noch keine offiziellen Grenzwerte (keine Zulassungsgarantie).</p>
          </div>
          <button onClick={onOpenUniWeg} className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold">Mein Uni-Weg ({wishUnis.length}/3)</button>
        </div>

        <div className={`p-4 rounded-xl border space-y-2 ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
          <div className="flex justify-between items-center text-sm font-extrabold">
            <span>Abiturschnitt: <span className="text-red-800 dark:text-red-400">{abi.toFixed(1).replace('.', ',')}</span></span>
            <span className={`text-xs ${textMuted}`}>KMK-Spanne: {getKmkPointRange(abi).min}–{getKmkPointRange(abi).max} Pkt.</span>
          </div>
          <input type="range" min="1.0" max="4.0" step="0.1" value={abi} onChange={(e) => setAbi(parseFloat(e.target.value))} className="w-full accent-red-800" aria-label="Abiturschnitt" />
        </div>

        <button onClick={() => setShowOpt((o) => !o)} className="text-xs font-bold text-blue-700 dark:text-blue-400 flex items-center gap-1">
          Freiwillige Angaben (Punkte, Bundesland, Boni) {showOpt ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showOpt && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
            <input type="number" min="300" max="900" value={abiPoints} onChange={(e) => setAbiPoints(e.target.value)} placeholder="Genaue Abiturpunkte (300-900)" className={`p-2 rounded-lg border ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-white border-slate-300'}`} />
            <select value={bundesland} onChange={(e) => setBundesland(e.target.value)} className={`p-2 rounded-lg border ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-white border-slate-300'}`}>
              {BUNDESLAENDER.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
            </select>
            <div className="md:col-span-2 flex flex-wrap gap-4 font-semibold">
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={hasAusbildung} onChange={(e) => setHasAusbildung(e.target.checked)} className="accent-blue-700" /> Ausbildung</label>
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={hasDienst} onChange={(e) => setHasDienst(e.target.checked)} className="accent-blue-700" /> Dienst (FSJ/BFD)</label>
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={hasPreis} onChange={(e) => setHasPreis(e.target.checked)} className="accent-blue-700" /> Anerkannter Preis</label>
            </div>
          </div>
        )}
      </section>

      {compare.length >= 2 && (
        <section className={`rounded-2xl border-2 border-blue-700 p-4 space-y-2 ${bgCard}`}>
          <div className="flex justify-between text-xs font-extrabold text-blue-700 dark:text-blue-400">
            <span>Uni-Vergleich ({compare.length}/3)</span>
            <button onClick={() => setCompare([])} className="underline">Leeren</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
            {compare.map((n) => {
              const u = list.find((x) => x.name === n);
              return u ? (
                <div key={n} className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="font-extrabold">{u.name}</div>
                  <div>AdH: {u.special ? 'Abweichend' : u.sw === 0 ? 'Ohne Test' : u.sw > 130 ? 'Nicht mögl.' : `SW ${u.sw} (PR ${u.pr}%)`}</div>
                  <div>ZEQ: {u.zeqSw > 130 ? 'Sehr hoch' : `SW ${u.zeqSw}`}</div>
                </div>
              ) : null;
            })}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {list.map((u) => (
          <article key={u.name} className={`rounded-2xl border p-4 space-y-2.5 ${bgCard}`}>
            <div className="flex justify-between items-start gap-2">
              <div>
                <h2 className="font-extrabold text-sm">{u.name}</h2>
                <div className={`text-xs ${textMuted}`}>{u.city} ({u.state}) · Abi {u.w[0]}% / TMS {u.w[1]}%</div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200">{u.status}</span>
            </div>
            <div className={`p-2.5 rounded-xl text-xs ${darkMode ? 'bg-slate-950' : 'bg-slate-50'}`}>
              <strong>Du brauchst mindestens (AdH):</strong>{' '}
              <span className="text-red-800 dark:text-red-400 font-extrabold">
                {u.special ? u.special : u.sw === 0 ? 'Ohne Test möglich' : u.sw > 130 ? 'Rechnerisch nicht möglich' : `SW ${u.sw} (PR ${u.pr} %)`}
              </span>
              <div className={textMuted}>ZEQ separat (Abi = 0 %): {u.zeqSw > 130 ? 'Sehr knapp' : `ca. SW ${u.zeqSw} (PR ${u.zeqPr} %)`}</div>
            </div>
            <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
              <div className="flex items-center gap-2">
                <button onClick={() => toggleWishUni(u.name)} className={`px-2.5 py-1 rounded-lg font-bold border ${wishUnis.includes(u.name) ? 'bg-blue-700 text-white border-blue-700' : ''}`}>
                  {wishUnis.includes(u.name) ? 'In Uni-Weg ✓' : '+ Uni-Weg'}
                </button>
                <label className="flex items-center gap-1 cursor-pointer">
                  <input type="checkbox" checked={compare.includes(u.name)} onChange={() => setCompare((p) => (p.includes(u.name) ? p.filter((x) => x !== u.name) : p.length < 3 ? [...p, u.name] : p))} className="accent-blue-700" /> Vergleichen
                </label>
              </div>
              <button onClick={() => setExpanded((p) => ({ ...p, [u.name]: !p[u.name] }))} className="font-bold text-blue-700 dark:text-blue-400 underline">
                Wie berechnet?
              </button>
            </div>
            {expanded[u.name] && (
              <div className={`p-2.5 rounded-lg border text-[11px] ${darkMode ? 'border-slate-800' : 'border-blue-200 bg-blue-50/30'}`}>
                Abiturpunkte: {u.pts} · Länderausgleich (Näherung): {u.landAdj} · Boni: +{u.bonusPts} · Richt-Grenzwert: {u.cut} Pkt. · Quelle: hochschulstart.de (TMSnat-Schätzung, bitte prüfen).
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

function MeinUniWegView({ wishUnis, toggleWishUni, profile, xp, completedChapters, errorBook, highscores, weeklyChecks, setWeeklyChecks, onOpenKompass, bgCard, darkMode, textMuted }) {
  const evals = wishUnis.map((n) => UNIS_36.find((u) => u.name === n)).filter(Boolean).map((u) => evaluateUni(u, profile));
  const targetSw = Math.max(105, ...evals.filter((u) => !u.special && u.sw <= 130).map((u) => u.sw), 110);
  const progressPct = Math.min(100, Math.round((xp / 1200) * 100));
  const days = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  const milestones = [
    { t: 'Wunsch-Unis gewählt', d: wishUnis.length > 0 },
    { t: 'Erstes Lehrbuch-Kapitel abgeschlossen', d: completedChapters.length >= 1 },
    { t: '5 Lehrbuch-Kapitel abgeschlossen', d: completedChapters.length >= 5 },
    { t: 'Fehlerheft genutzt', d: errorBook.length > 0 },
    { t: 'Nachtschicht gespielt', d: (highscores.nachtschicht || 0) >= 1 },
    { t: 'Wochenplan >= 3 Tage abgehakt', d: Object.values(weeklyChecks).filter(Boolean).length >= 3 }
  ];

  return (
    <div className="space-y-6">
      <section className={`rounded-2xl border p-6 border-l-4 border-l-blue-700 flex flex-wrap justify-between items-center gap-3 ${bgCard}`}>
        <div>
          <h1 className="text-2xl font-extrabold">Mein Uni-Weg</h1>
          <p className={`text-xs ${textMuted}`}>Trainingsziel aus deinen Wunsch-Unis: <strong>SW {targetSw} (PR {swToPr(targetSw)} %)</strong> (Richtwert, keine Garantie).</p>
        </div>
        <button onClick={onOpenKompass} className="px-4 py-2 rounded-xl bg-red-800 text-white text-xs font-bold">Wunsch-Unis ändern</button>
      </section>

      <div className={`rounded-2xl border p-5 space-y-3 ${bgCard}`}>
        <div className="flex justify-between text-xs font-bold">
          <span>Dual-EKG: Trainingsfortschritt ({progressPct} %) vs. Trainingsziel (SW {targetSw})</span>
          <span className="text-blue-700 dark:text-blue-400">Blau = Ziel · Rot = Training</span>
        </div>
        <svg viewBox="0 0 400 84" className="w-full h-20" role="img" aria-label="Dual-EKG Trainingsfortschritt im Vergleich zum Ziel">
          <line x1="0" y1="22" x2="400" y2="22" stroke="#1D4ED8" strokeWidth="2" strokeDasharray="6 4" />
          <path d={`M 0 62 L 60 62 L 75 ${62 - Math.round(progressPct * 0.4)} L 90 70 L 105 62 L 190 62 L 205 ${62 - Math.round(progressPct * 0.4)} L 220 70 L 235 62 L 400 62`} fill="none" stroke="#991B1B" strokeWidth="2.5" />
        </svg>
        <p className={`text-xs ${textMuted}`}>Hinweis: Übungswerte sind keine offizielle Testprognose, sondern zeigen deinen persönlichen Trainingsfortschritt.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className={`rounded-2xl border p-5 space-y-3 ${bgCard}`}>
          <h2 className="font-extrabold text-base">7-Tage-Wochenplan (abhakbar)</h2>
          <div className="grid grid-cols-7 gap-1.5">
            {days.map((d) => (
              <button key={d} onClick={() => setWeeklyChecks((p) => ({ ...p, [d]: !p[d] }))} className={`p-2.5 rounded-xl border text-center text-xs font-bold ${weeklyChecks[d] ? 'bg-blue-700 text-white border-blue-700' : ''}`}>
                <div>{d}</div>
                <div className="mt-1">{weeklyChecks[d] ? '✓' : '○'}</div>
              </button>
            ))}
          </div>
        </div>

        <div className={`rounded-2xl border p-5 space-y-2 ${bgCard}`}>
          <h2 className="font-extrabold text-base">Meilensteine ({milestones.filter((m) => m.d).length}/6)</h2>
          {milestones.map((m) => (
            <div key={m.t} className={`p-2 rounded-lg border text-xs font-bold flex justify-between ${m.d ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30' : textMuted}`}>
              <span>{m.t}</span>
              <span>{m.d ? 'Erreicht' : 'Offen'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 10. FEHLERHEFT, SPIELE & KI-COACH "PULS"
// ============================================================================

function ErrorBookView({ errorBook, setErrorBook, onReward, bgCard, darkMode, textMuted, showToast }) {
  if (errorBook.length === 0) {
    return (
      <div className={`rounded-2xl border p-8 text-center ${bgCard}`}>
        <h2 className="font-extrabold text-base">Dein Fehlerheft ist aktuell leer</h2>
        <p className={`text-xs mt-1 ${textMuted}`}>Falsch beantwortete Aufgaben aus Übungen und Endlos-Trainer erscheinen automatisch hier (1 / 3 / 7 / 14 Tage).</p>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {errorBook.map((e) => (
        <div key={e.id} className={`rounded-2xl border p-4 space-y-2 ${bgCard}`}>
          <div className="flex flex-wrap justify-between gap-2 text-xs font-bold">
            <span className="text-red-800 dark:text-red-400">{e.subject} · {e.topic} (Stufe {e.stage + 1}/4)</span>
            <div className="flex gap-2">
              <select
                value={e.cause}
                onChange={(ev) => setErrorBook((p) => p.map((x) => (x.id === e.id ? { ...x, cause: ev.target.value } : x)))}
                className={`px-2 py-0.5 rounded border text-xs ${darkMode ? 'bg-slate-800 border-slate-700' : ''}`}
              >
                {ERROR_CAUSES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <button
                onClick={() => {
                  const next = Math.min(3, e.stage + 1);
                  setErrorBook((p) => p.map((x) => (x.id === e.id ? { ...x, stage: next, nextReviewAt: Date.now() + SR_INTERVALS_DAYS[next] * 86400000 } : x)));
                  onReward(10, 15);
                  SoundEngine.ok();
                  showToast(`Intervall auf ${SR_INTERVALS_DAYS[next]} Tage erhöht (+10 Coins).`);
                }}
                className="px-2.5 py-0.5 rounded bg-blue-700 text-white"
              >
                Sicher gewusst
              </button>
            </div>
          </div>
          <p className="text-sm font-semibold">{e.stem}</p>
          <p className={`text-xs ${textMuted}`}><strong>Lösung:</strong> {e.options[e.correctIndex]} — {e.explanation}</p>
        </div>
      ))}
    </div>
  );
}

function GamesHub({ coins, onDeltaCoins, onDeltaXp, pulsSkin, highscores, setHighscores, onRecordError, bgCard, darkMode, textMuted, showToast }) {
  const [game, setGame] = useState(null);
  const [q, setQ] = useState(null);
  const [hour, setHour] = useState(0);

  if (game === 'nachtschicht' && q) {
    return (
      <div className={`max-w-xl mx-auto rounded-2xl border p-5 space-y-4 ${bgCard}`}>
        <div className="flex justify-between text-xs font-bold">
          <span>Nachtschicht · {String((20 + hour) % 24).padStart(2, '0')}:00 Uhr ({hour}/12)</span>
          <button onClick={() => setGame(null)} className="underline">Beenden</button>
        </div>
        <h2 className="font-bold text-base">{q.stem}</h2>
        <div className="space-y-2">
          {q.options.map((o, idx) => (
            <button
              key={idx}
              onClick={() => {
                if (idx === q.correctIndex) {
                  SoundEngine.ok();
                  const nextH = hour + 1;
                  setHour(nextH);
                  onDeltaCoins(8);
                  onDeltaXp(15);
                  setHighscores((h) => ({ ...h, nachtschicht: Math.max(h.nachtschicht, nextH) }));
                  setQ(generateMathTrainerQuestion(Date.now()));
                } else {
                  SoundEngine.err();
                  onRecordError(q, idx);
                  showToast('Falsch – im Fehlerheft gespeichert.');
                }
              }}
              className="w-full text-left p-3 rounded-xl border hover:border-red-800 text-xs font-semibold"
            >
              {o}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className={`rounded-2xl border-2 border-red-800 p-5 flex flex-col justify-between gap-4 ${bgCard}`}>
        <div>
          <h2 className="font-extrabold text-base">Nachtschicht (20:00–08:00)</h2>
          <p className={`text-xs mt-1 ${textMuted}`}>Löse 12 klinische Aufgaben. Bestleistung: {highscores.nachtschicht}/12 Std.</p>
        </div>
        <button onClick={() => { setHour(0); setQ(generateMathTrainerQuestion(1)); setGame('nachtschicht'); }} className="w-full py-2.5 rounded-xl bg-red-800 text-white font-bold text-xs">
          Starten (Kostenlos)
        </button>
      </div>
      <div className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${bgCard}`}>
        <div>
          <h2 className="font-extrabold text-base">Synapsen-Matrix</h2>
          <p className={`text-xs mt-1 ${textMuted}`}>Arbeitsgedächtnis-Training (10 Coins Einsatz).</p>
        </div>
        <button onClick={() => { if (coins < 10) { showToast('10 Coins benötigt.'); return; } onDeltaCoins(-10); onDeltaXp(20); SoundEngine.win(); showToast('Training abgeschlossen (+20 XP)!'); }} className="w-full py-2.5 rounded-xl bg-blue-700 text-white font-bold text-xs">
          Spielen (10 Coins)
        </button>
      </div>
      <div className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${bgCard}`}>
        <div>
          <h2 className="font-extrabold text-base">Triage-Rush</h2>
          <p className={`text-xs mt-1 ${textMuted}`}>30-Sekunden-Notaufnahme-Sortierung (10 Coins).</p>
        </div>
        <button onClick={() => { if (coins < 10) { showToast('10 Coins benötigt.'); return; } onDeltaCoins(-10); onDeltaXp(20); SoundEngine.win(); showToast('Triage-Runde beendet (+20 XP)!'); }} className="w-full py-2.5 rounded-xl bg-blue-700 text-white font-bold text-xs">
          Spielen (10 Coins)
        </button>
      </div>
    </div>
  );
}

function PulsCoachView({ isExamRunning, pulsSkin, errorBook, targetUni, careerTitle, xp, bgCard, darkMode, textMuted }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: `Hallo! Ich bin Puls, dein KI-Lerncoach bei PulsNat. Dein Ziel: ${targetUni}. Woran möchtest du heute arbeiten?` }
  ]);

  if (isExamRunning) {
    return (
      <div className={`max-w-md mx-auto rounded-2xl border p-8 text-center space-y-3 ${bgCard}`}>
        <Lock className="w-8 h-8 mx-auto text-red-800" />
        <h2 className="font-extrabold text-base">Coach Puls pausiert</h2>
        <p className={`text-xs ${textMuted}`}>Während einer laufenden Prüfung gebe ich keine inhaltliche Hilfe.</p>
      </div>
    );
  }

  const send = async (txt) => {
    const clean = (txt ?? input).trim();
    if (!clean || loading) return;
    const next = [...messages, { role: 'user', text: clean }];
    setMessages(next);
    setInput('');
    setLoading(true);

    const apiKey = '';
    let reply = null;
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: next.slice(-6).map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.text }] })),
          systemInstruction: {
            parts: [{
              text: `Du bist Puls, der KI-Lerncoach von PulsNat für den TMSnat. Duzen, warm, ehrlich, sokratisch in 4 Stufen. Bei Krisenzeichen auf 112 / TelefonSeelsorge 0800 111 0 111 verweisen. Keine Diagnosen. Nutzer-Daten: Stufe ${careerTitle} (${xp} XP), Ziel-Uni ${targetUni}, Fehlerheft ${errorBook.length} Einträge.`
            }]
          }
        })
      });
      if (res.ok) {
        const data = await res.json();
        reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      }
    } catch {
      // Fallback
    }

    if (!reply) {
      if (/panik|verzweifelt|kann nicht mehr/.test(clean.toLowerCase())) {
        reply = 'Bitte bleib damit nicht allein – sprich mit Vertrauenspersonen oder Fachleuten. Bei akuter Gefahr: Notruf 112 oder TelefonSeelsorge 0800 111 0 111.';
      } else {
        reply = `Guter Ansatz! Lass uns Schritt für Schritt vorgehen (Stufe 1 – Leitfrage): Welche Größe oder Textstelle ist für dich gerade am unklarsten? (Aktuell ${errorBook.length} Einträge im Fehlerheft.)`;
      }
    }
    setMessages((p) => [...p, { role: 'assistant', text: reply }]);
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-3">
      <div className={`rounded-2xl border p-4 h-[320px] overflow-y-auto space-y-2.5 ${bgCard}`}>
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-xs leading-relaxed ${m.role === 'user' ? 'bg-red-800 text-white' : darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && <div className={`text-xs italic ${textMuted}`}>Puls denkt nach...</div>}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {["Erklär's einfacher", 'Tipp', 'Lösung', 'Quiz mich', 'Kurze Einheit', 'Mein Plan', 'Meine Schwächen', 'Prüfungsmodus'].map((c) => (
          <button key={c} onClick={() => send(c)} className={`px-3 py-1 rounded-full border text-xs font-bold ${bgCard}`}>{c}</button>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Frage an Puls..." className={`flex-1 px-3 py-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`} />
        <button type="submit" disabled={loading || !input.trim()} className="px-4 py-2 rounded-xl bg-red-800 text-white text-xs font-bold flex items-center gap-1"><Send className="w-3.5 h-3.5" /> Senden</button>
      </form>
      <p className={`text-[11px] ${textMuted}`}>Hinweis: Puls ist eine KI. Verbindliche Infos unter tms-info.org &amp; hochschulstart.de. Hilfe in Krisen: 112 / 0800 111 0 111.</p>
    </div>
  );
}

// ============================================================================
// 11. RECHTLICHES: DATENSCHUTZ (DSGVO), IMPRESSUM (§ 5 DDG) & UNABHÄNGIGKEIT
// ============================================================================

function LegalView({ section, setSection, bgCard, darkMode, textMuted }) {
  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className={`rounded-2xl border p-5 border-t-4 border-t-blue-700 flex flex-wrap items-center justify-between gap-3 ${bgCard}`}>
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold">Rechtliches &amp; Transparenz</h1>
          <p className={`text-xs mt-0.5 ${textMuted}`}>
            Datenschutz (DSGVO), Impressum (§ 5 DDG) und Marken- &amp; Unabhängigkeitshinweis für PulsNat.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Rechtsbereiche">
          {[
            { id: 'datenschutz', label: 'Datenschutz (DSGVO)' },
            { id: 'impressum', label: 'Impressum (§ 5 DDG)' },
            { id: 'unabhaengigkeit', label: 'Unabhängigkeitshinweis' }
          ].map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={section === tab.id}
              onClick={() => setSection(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                section === tab.id
                  ? 'bg-red-800 text-white border-red-800'
                  : darkMode
                  ? 'bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800'
                  : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {section === 'datenschutz' && (
        <article className={`rounded-2xl border p-6 space-y-5 leading-relaxed ${bgCard}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 border-slate-200 dark:border-slate-800">
            <h2 className="text-lg font-extrabold text-blue-800 dark:text-blue-400">
              Datenschutzerklärung für PulsNat (www.pulsnat.de)
            </h2>
            <span className={`text-xs font-semibold ${textMuted}`}>Stand: Dezember 2026</span>
          </div>

          <section className="space-y-1.5">
            <h3 className="font-extrabold text-sm">1. Verantwortlicher</h3>
            <p className={`text-xs ${textMuted}`}>
              Verantwortlich für die Datenverarbeitung auf dieser Website im Sinne der Datenschutz-Grundverordnung (DSGVO) ist:
            </p>
            <div className={`p-3.5 rounded-xl border text-xs font-mono space-y-0.5 ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div>[Vor- und Nachname]</div>
              <div>[Straße und Hausnummer]</div>
              <div>[PLZ und Ort]</div>
              <div>E-Mail: [deine-kontakt-email@pulsnat.de]</div>
            </div>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-extrabold text-sm">2. Hosting, Datenbank und Server-Logfiles</h3>
            <p className="text-xs">
              Diese Website wird bei <strong>Vercel Inc.</strong> gehostet und nutzt für optionale Nutzerkonten und Ranglisten den Datenbankdienst <strong>Supabase</strong>. Beim Aufruf erfasst der Server automatisch technische Zugriffsdaten (Server-Logfiles). Bei freiwilliger Registrierung werden E-Mail-Adresse, gewählter Anzeigename sowie Lernfortschritte gespeichert.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-extrabold text-sm">3. Lokale Speicherung im Browser (localStorage)</h3>
            <p className="text-xs">
              Ohne Anmeldung speichert PulsNat deinen Lernfortschritt, dein Fehlerheft und Einstellungen <strong>ausschließlich lokal auf deinem eigenen Endgerät</strong> im <code className="font-mono">localStorage</code> deines Browsers.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-extrabold text-sm">4. Nutzung des KI-Lerncoachs „Puls“ (Google Gemini API)</h3>
            <p className="text-xs">
              Wenn du den KI-Lerncoach „Puls“ aktiv nutzt, werden deine eingegebenen Nachrichten sowie der aktuelle Lernkontext zur Generierung einer Antwort an die <strong>Google Gemini API</strong> übermittelt. Bitte gib dort keine sensiblen personenbezogenen Daten ein.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-extrabold text-sm">5. Deine Rechte nach der DSGVO</h3>
            <p className={`text-xs ${textMuted}`}>
              Du hast jederzeit das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16 DSGVO), Löschung (Art. 17 DSGVO), Einschränkung der Verarbeitung (Art. 18 DSGVO), Datenübertragbarkeit (Art. 20 DSGVO), Widerspruch (Art. 21 DSGVO) sowie Beschwerde bei einer Datenschutz-Aufsichtsbehörde (Art. 77 DSGVO).
            </p>
          </section>
        </article>
      )}

      {section === 'impressum' && (
        <article className={`rounded-2xl border p-6 space-y-4 leading-relaxed ${bgCard}`}>
          <h2 className="text-lg font-extrabold text-red-800 dark:text-red-400 border-b pb-3 border-slate-200 dark:border-slate-800">
            Impressum (Angaben gemäß § 5 DDG)
          </h2>
          <div className={`p-4 rounded-xl border text-xs font-mono space-y-1 ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <div className="font-bold">[Vor- und Nachname des Betreibers]</div>
            <div>[Straße und Hausnummer – ladungsfähige Anschrift]</div>
            <div>[PLZ und Ort]</div>
            <div>Deutschland</div>
          </div>
          <div className="space-y-1 text-xs">
            <h3 className="font-extrabold text-sm">Kontakt</h3>
            <p>E-Mail: <span className="font-mono">[deine-kontakt-email@pulsnat.de]</span></p>
            <p>Website: <span className="font-mono">https://www.pulsnat.de</span></p>
          </div>
        </article>
      )}

      {section === 'unabhaengigkeit' && (
        <article className={`rounded-2xl border p-6 space-y-4 leading-relaxed ${bgCard}`}>
          <h2 className="text-lg font-extrabold text-blue-800 dark:text-blue-400 border-b pb-3 border-slate-200 dark:border-slate-800">
            Marken- und Unabhängigkeitshinweis
          </h2>
          <p className="text-xs">
            <strong>PulsNat (www.pulsnat.de)</strong> ist ein unabhängiges, privates, kostenloses und werbefreies Lern- und Trainingsprojekt zur Vorbereitung auf den medizinischen Eignungstest <strong>TMSnat</strong>. Es besteht keine offizielle Verbindung zur ITB Consulting GmbH, tms-info.org oder hochschulstart.de.
          </p>
        </article>
      )}
    </div>
  );
}
