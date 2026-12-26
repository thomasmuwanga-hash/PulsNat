import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  BookOpen, Clock, Flag, Sun, Moon, Settings, AlertTriangle, RotateCcw,
  Strikethrough, Search, ShieldCheck, X, Heart, Infinity as InfinityIcon,
  Coins, Shield, Volume2, VolumeX, Highlighter, Activity, BookMarked, Send,
  Download, RefreshCw, Brain, Calculator, Lock, Compass, ChevronDown,
  ChevronUp, Check, Layers, Gamepad2, MessageSquare, Gift, Trophy, User,
  LogIn, LogOut, Users, Megaphone, Target, Zap
} from 'lucide-react';

// ============================================================================
// 0. SUPABASE, ADMIN & HELFER
// ============================================================================
const SUPABASE_URL = 'https://osydegblwwhvufwxzdek.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9zeWRlZ2Jsd3dodnVmd3h6ZGVrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgxMTg4MjEsImV4cCI6MjExMzY5NDgyMX0.3U_bV-ETxZFY6lz1nv8ZvWu-ssRlhWH4rqRCOmebkVo';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const OWNER_ADMIN_EMAIL = 'thomasmuwanga@gmail.com';
const GLOBAL_MAINTENANCE_MODE = true;
const ADMIN_SECRET_PIN = '2027';
const ADMIN_UNLOCK_KEY = 'pulsnat_admin_unlocked';
const STORAGE_KEY = 'pulsnat_phase7_v2';

function getCurrentWeekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function getPreviousWeekKey(date = new Date()) {
  return getCurrentWeekKey(new Date(date.getTime() - 7 * 86400000));
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// ============================================================================
// 1. WEB-AUDIO-SOUNDSYSTEM
// ============================================================================
const SoundEngine = {
  ctx: null, volume: 80, muted: false,
  ensure() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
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
    } catch {}
  },
  ok() { this.tone(523.25, 0.11, 'sine', 0.045, 0); this.tone(659.25, 0.15, 'sine', 0.045, 0.07); },
  err() { this.tone(220, 0.14, 'triangle', 0.045, 0); this.tone(175, 0.16, 'triangle', 0.04, 0.08); },
  coin() { this.tone(987.77, 0.08, 'sine', 0.045, 0); this.tone(1318.5, 0.16, 'sine', 0.045, 0.06); },
  win() {
    this.tone(523.25, 0.15, 'sine', 0.045, 0);
    this.tone(659.25, 0.15, 'sine', 0.045, 0.08);
    this.tone(783.99, 0.18, 'sine', 0.05, 0.16);
    this.tone(1046.5, 0.26, 'sine', 0.045, 0.24);
  }
};

// ============================================================================
// 2. MASKOTTCHEN "PULS", KARRIERE & EKG
// ============================================================================
const PULS_SKINS = {
  classic: { name: 'Klassisch Blutrot', fill: '#991B1B', stroke: '#7F1D1D', accent: '#FCA5A5' },
  clinic: { name: 'Klinikblau', fill: '#1D4ED8', stroke: '#1E3A8A', accent: '#93C5FD' },
  night: { name: 'Nachtschicht Schiefer', fill: '#1E293B', stroke: '#0F172A', accent: '#F87171' }
};

function PulsMascot({ mood = 'neutral', skin = 'classic', size = 64, className = '' }) {
  const palette = PULS_SKINS[skin] || PULS_SKINS.classic;
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" role="img" aria-label={`Maskottchen Puls`} className={`shrink-0 ${className}`}>
      <style>{`@keyframes pulsnatBeat{0%,100%{transform:scale(1)}14%{transform:scale(1.06)}28%{transform:scale(1)}42%{transform:scale(1.04)}56%{transform:scale(1)}}.puls-beat{transform-origin:40px 42px;animation:pulsnatBeat 1.8s ease-in-out infinite}`}</style>
      <g className="puls-beat">
        <path d="M40 69C40 69 12 52 12 30.5C12 20.5 19.8 13 29 13C34.4 13 38.2 15.8 40 19.2C41.8 15.8 45.6 13 51 13C60.2 13 68 20.5 68 30.5C68 52 40 69 40 69Z" fill={palette.fill} stroke={palette.stroke} strokeWidth="2.5" />
        <path d="M21 50H30L34 42L39 56L44 45L47 50H59" stroke={palette.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.88" />
        {mood === 'happy' ? (
          <>
            <path d="M27.5 31.5Q31 27.5 34.5 31.5" stroke="#FFF" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M45.5 31.5Q49 27.5 52.5 31.5" stroke="#FFF" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M33.5 37Q40 43.5 46.5 37" stroke="#FFF" strokeWidth="2.4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="31" cy="31" r="3" fill="#FFF" />
            <circle cx="49" cy="31" r="3" fill="#FFF" />
            <path d="M35 38Q40 41 45 38" stroke="#FFF" strokeWidth="2.2" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  );
}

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
  const pct = next ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100)) : 100;
  return { current, next, pct };
}

function EkgProgressChart({ xp, streak, darkMode }) {
  const strength = Math.min(1, (xp + streak * 60) / 1200);
  const amp = Math.round(14 + strength * 24);
  const base = 52;
  const beat = (x) => `L ${x + 12} ${base} L ${x + 18} ${base - 4} L ${x + 24} ${base} L ${x + 30} ${base + 5} L ${x + 36} ${base - amp} L ${x + 42} ${base + 9} L ${x + 48} ${base} L ${x + 60} ${base - 6} L ${x + 70} ${base}`;
  const pathD = `M 0 ${base} ${beat(10)} ${beat(100)} ${beat(190)} ${beat(280)} L 380 ${base}`;
  return (
    <div className={`rounded-xl border p-3.5 ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
      <div className="flex items-center justify-between text-xs font-bold mb-1.5">
        <span className="flex items-center gap-1.5 text-red-800 dark:text-red-400"><Activity className="w-4 h-4" /> EKG-Fortschrittskurve</span>
        <span className={darkMode ? 'text-slate-400' : 'text-slate-600'}>Signal: {Math.round(35 + strength * 65)} % · Serie: {streak} Tag(e)</span>
      </div>
      <svg viewBox="0 0 380 84" className="w-full h-20" role="img" aria-label="EKG-Fortschrittskurve">
        {[20, 40, 60].map((y) => <line key={y} x1="0" y1={y} x2="380" y2={y} stroke={darkMode ? '#1E293B' : '#E2E8F0'} strokeWidth="1" />)}
        {[40, 80, 120, 160, 200, 240, 280, 320, 360].map((x) => <line key={x} x1={x} y1="0" x2={x} y2="84" stroke={darkMode ? '#1E293B' : '#E2E8F0'} strokeWidth="1" />)}
        <path d={pathD} fill="none" stroke="#991B1B" strokeWidth={2.2 + strength * 1.2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

// ============================================================================
// 3. LEHRBUCH (14 KAPITEL + SVG-GRAFIKEN)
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
    id: '1.1', subtest: 'nat', chapterTitle: 'Kapitel 1: Naturwissenschaftliche Kenntnisse',
    title: '1.1 Chemie: Atombau, Isotope und Periodensystem',
    intro: 'Radioaktives Iod-131 zerstört gezielt Schilddrüsentumorzellen, während stabiles Iod-127 im Speisesalz harmlos ist. Der gesamte Unterschied liegt in vier Neutronen im Kern.',
    simple: 'Jedes Atom besteht aus Protonen und Neutronen im Kern sowie Elektronen in der Hülle. Die Protonenzahl bestimmt das Element eindeutig.',
    steps: [
      'Ordnungszahl Z = Protonenzahl. Massenzahl A = Protonen + Neutronen. Neutronenzahl N = A - Z.',
      'Isotope haben dieselbe Protonenzahl, aber verschiedene Neutronenzahlen (z. B. Iod-127 vs. Iod-131).',
      'Perioden (Zeilen) = Elektronenschalen. Hauptgruppen (Spalten) = Valenzelektronen.',
      'Elektronegativität (Max: Fluor) und 1. Ionisierungsenergie (Max: Helium) steigen nach rechts und oben.'
    ],
    examples: ['Nuklearmedizin: Iod-131 (53 p+, 78 n0) wird genauso aufgenommen wie Iod-127 (74 n0).', 'Na (1. HG) -> Na+; Cl (7. HG) -> Cl-.'],
    mnemonic: 'Ka+ion hat ein Plus im „t“. Fluor fängt Bindungselektronen (max. EN), Helium hält sein Elektron am festesten (max. IE).',
    mistakes: ['Helium als elektronegativstes Element wählen (richtig: Fluor).', 'Massenzahl A direkt als Neutronenzahl ablesen statt N = A - Z.'],
    summary: 'Protonenzahl = Element; N = A - Z; max. EN = Fluor, max. IE = Helium.',
    glossary: [
      { term: 'Ordnungszahl (Z)', def: 'Anzahl der Protonen im Kern; legt das Element eindeutig fest.' },
      { term: 'Isotope', def: 'Atome desselben Elements mit unterschiedlicher Neutronenzahl.' }
    ],
    svgCaption: 'Abb. 1.1: Kohlenstoff-12-Schalenmodell links und periodische Trends (EN & IE) rechts.',
    svgAria: 'Kohlenstoff-12-Atom und Periodensystem-Trends',
    flashcards: [
      { q: 'Wie berechnet man die Neutronenzahl N?', a: 'N = Massenzahl A minus Ordnungszahl Z.' },
      { q: 'Welches Element hat die höchste EN, welches die höchste IE?', a: 'Höchste EN: Fluor. Höchste erste IE: Helium.' }
    ]
  },
  {
    id: '1.2', subtest: 'nat', chapterTitle: 'Kapitel 1: Naturwissenschaftliche Kenntnisse',
    title: '1.2 Biologie: Ohr, Hörphysiologie und Hörstörungen',
    intro: 'Beim Landeanflug öffnet der Druckausgleich die Eustachische Röhre zwischen Rachen und Mittelohr.',
    simple: 'Außenohr fängt Schall ein, Mittelohr verstärkt über Hammer-Amboss-Steigbügel, Innenohr (Cochlea) wandelt Wellen über Haarzellen in Nervensignale um.',
    steps: [
      'Schallweg: Ohrmuschel -> Gehörgang -> Trommelfell -> Hammer -> Amboss -> Steigbügel -> ovales Fenster -> Cochlea -> Hörnerv.',
      'Eustachische Röhre verbindet Mittelohr mit Rachen (Druckausgleich).',
      'Tonotopie: Hohe Frequenzen an der Cochlea-Basis fallen zuerst aus (irreversibel).',
      'Audiogramm: Schallleitung (Knochenleitung normal, Luftleitung schlecht) vs. Schallempfindung (beide fallen ab).'
    ],
    examples: ['Paukenerguss: Reversible Schallleitungsstörung.', 'Lärmschaden: Irreversible Hochton-Schallempfindungsstörung.'],
    mnemonic: 'H-A-S wie der Hase (Hammer -> Amboss -> Steigbügel).',
    mistakes: ['Eustachische Röhre dem Innenohr zuordnen.', 'Audiogramm falsch lesen: 0 dB steht oben (gutes Hören).'],
    summary: 'Außen-/Mittelohr = Leitung; Innenohr = Empfindung. Haarzellen regenerieren nicht.',
    glossary: [
      { term: 'Cochlea', def: 'Flüssigkeitsgefüllte Hörschnecke im Innenohr.' },
      { term: 'Schallleitungsstörung', def: 'Störung in Außen-/Mittelohr; Knochenleitung normal.' }
    ],
    svgCaption: 'Abb. 1.2: Schallweg und Vergleichs-Audiogramm.',
    svgAria: 'Schallweg und Audiogramm',
    flashcards: [
      { q: 'Nenne die Reihenfolge der drei Gehörknöchelchen.', a: 'Hammer -> Amboss -> Steigbügel.' },
      { q: 'Wie sieht eine Schallleitungsstörung im Audiogramm aus?', a: 'Knochenleitung normal, Luftleitung deutlich schlechter.' }
    ]
  },
  {
    id: '1.3', subtest: 'nat', chapterTitle: 'Kapitel 1: Naturwissenschaftliche Kenntnisse',
    title: '1.3 Biologie: Zellbiologie, Biomembran und Stofftransport',
    intro: 'Wird reines Wasser statt 0,9 % NaCl infundiert, platzen Erythrozyten durch Osmose (Hämolyse).',
    simple: 'Die Phospholipid-Doppelschicht steuert passiven Transport (ohne ATP) und aktiven Transport (mit ATP gegen das Gefälle).',
    steps: [
      'Organellen: Zellkern (DNA), Mitochondrien (ATP), rER (Proteine), Golgi (Sortierung), Lysosomen (Abbau).',
      'Osmose: Wasser wandert passiv zur höheren Teilchenkonzentration. Hypoton -> platzt; isoton (0,9% NaCl) -> stabil; hyperton -> schrumpft.',
      'Aktiver Transport: Na+/K+-ATPase pumpt pro 1 ATP genau 3 Na+ raus und 2 K+ rein.'
    ],
    examples: ['0,9 % NaCl ist isoton zum Blutplasma.', 'Gesalzene Gurken verlieren Wasser (hyperton).'],
    mnemonic: '3-2-1-NOKIA: 3 Na+ Out, 2 K+ In, 1 ATP. Osmose: „Wasser folgt dem Salz“.',
    mistakes: ['Hypoton auf das Zellinnere statt auf die Umgebung beziehen.', 'Erleichterte Diffusion mit aktivem Transport verwechseln.'],
    summary: 'Osmose bewegt Wasser passiv zum Salz; Na+/K+-ATPase hält das Ruhepotenzial aktiv aufrecht.',
    glossary: [
      { term: 'Osmose', def: 'Passiver Wasserfluss zur höheren Teilchenkonzentration.' },
      { term: 'Na+/K+-ATPase', def: '3 Na+ raus, 2 K+ rein pro 1 ATP.' }
    ],
    svgCaption: 'Abb. 1.3: Passiver vs. aktiver Membrantransport.',
    svgAria: 'Membrantransport',
    flashcards: [
      { q: 'Was passiert mit Erythrozyten in hypotoner Lösung?', a: 'Sie schwellen an und platzen (Hämolyse).' },
      { q: 'Stöchiometrie der Na+/K+-ATPase?', a: '3 Na+ raus, 2 K+ rein, 1 ATP.' }
    ]
  },
  {
    id: '1.4', subtest: 'nat', chapterTitle: 'Kapitel 1: Naturwissenschaftliche Kenntnisse',
    title: '1.4 Physik: Druck, Hagen-Poiseuille und Elektrizitätslehre',
    intro: 'Halbiert sich der Innenradius eines Herzkranzgefäßes, steigt der Strömungswiderstand auf das 16-Fache.',
    simple: 'Druck p = F/A; in Gefäßen gilt R ~ 1/r^4; im Stromkreis gilt U = R * I.',
    steps: [
      'Hydrostatischer Druck: p = rho * g * h.',
      'Kontinuität: A1 * v1 = A2 * v2 (Kapillaren haben riesigen Gesamtquerschnitt -> langsamer Fluss).',
      'Hagen-Poiseuille: R ~ 1/r^4. Halber Radius -> 16-facher Widerstand.',
      'Widerstände: Reihe R_ges = R1 + R2. Parallel 1/R_ges = 1/R1 + 1/R2.'
    ],
    examples: ['Zwei 10-Ohm-Widerstände parallel ergeben 5 Ohm.', 'Arm 30 cm unter Herzhöhe verfälscht Blutdruck um ca. +23 mmHg.'],
    mnemonic: 'URI (U = R * I). „In der Reihe wird addiert, parallel wird reduziert.“',
    mistakes: ['Radius quadratisch statt hoch 4 rechnen.', 'Bei Parallelschaltung am Ende Kehrwert vergessen.'],
    summary: 'Hagen-Poiseuille skaliert mit 1/r^4; parallele Widerstände senken den Gesamtwiderstand.',
    glossary: [
      { term: 'Hagen-Poiseuille', def: 'Strömungswiderstand ist proportional zu 1/r^4.' },
      { term: 'Ohmsches Gesetz', def: 'U = R * I.' }
    ],
    svgCaption: 'Abb. 1.4: Radius-Halbierung (16 R) & Schaltungen.',
    svgAria: 'Hagen-Poiseuille und Schaltungen',
    flashcards: [
      { q: 'Wie ändert sich R bei halbem Radius?', a: 'Steigt auf das 16-Fache (r^4).' },
      { q: 'Zwei 10-Ohm-Widerstände parallel ergeben?', a: '5 Ohm.' }
    ]
  },
  {
    id: '2.1', subtest: 'mednat', chapterTitle: 'Kapitel 2: Med.-nat. Grundverständnis',
    title: '2.1 Wirkungsketten und Rückkopplungssysteme',
    intro: 'Übersetze komplexe Hormonketten sofort in Pfeile mit Plus (+) und Minus (-).',
    simple: 'Nur die Textlogik zählt (Textimmanenz). Gerade Anzahl Minuszeichen = Anstieg; ungerade = Abfall.',
    steps: ['Vorwissen ausblenden.', 'Förderung (+), Hemmung (-), „Abbau“ wirkt wie (-).', 'Negative Rückkopplung: Endprodukt bremst Start (z. B. T3/T4 hemmt TSH).'],
    examples: ['Primäre Schilddrüsenunterfunktion: Wenig T3/T4 -> Bremse fehlt -> TSH steigt stark.'],
    mnemonic: 'Zähle die Minuszeichen! Gerade = Plus, ungerade = Minus.',
    mistakes: ['Das Wort „Abbau“ überlesen (Hemmung eines Abbaus = Anstieg!).'],
    summary: 'Pfeilketten lösen mehrstufige Regulationssysteme in Sekunden.',
    glossary: [{ term: 'Textimmanenz', def: 'Nur der vorgelegte Text zählt, kein Vorwissen.' }],
    svgCaption: 'Abb. 2.1: Negative Rückkopplung (Hypothalamus-Hypophyse-Schilddrüse).',
    svgAria: 'Negative Rückkopplung',
    flashcards: [{ q: 'Was passiert bei Hemmung eines Abbaus?', a: 'Die Konzentration des Stoffs steigt (doppelte Negation).' }]
  },
  {
    id: '2.2', subtest: 'mednat', chapterTitle: 'Kapitel 2: Med.-nat. Grundverständnis',
    title: '2.2 Aussagenkombinationen (I / II / III) und Logik',
    intro: 'Eine einzige geschickt geprüfte Aussage streicht oft drei Antwortoptionen gleichzeitig.',
    simple: 'Prüfe zuerst die Aussage, die das Feld halbiert. Merke dir die Kontraposition.',
    steps: ['Ausschlussverfahren nutzen.', 'Kontraposition: Aus „A -> B“ folgt zwingend „nicht B -> nicht A“, niemals „B -> A“.'],
    examples: ['Regen -> nasse Straße: Trockene Straße beweist „kein Regen“.'],
    mnemonic: 'Wenn A -> B, dann NICHT B -> NICHT A.',
    mistakes: ['Unzulässigen Umkehrschluss ziehen.'],
    summary: 'Ausschlussverfahren spart Zeit; Kontraposition ist immer wahr.',
    glossary: [{ term: 'Kontraposition', def: 'Gültiger Gegenschluss: nicht B -> nicht A.' }],
    svgCaption: 'Abb. 2.2: Ausschlussverfahren bei I/II/III-Aufgaben.',
    svgAria: 'Ausschlussverfahren',
    flashcards: [{ q: 'Gültiger Gegenschluss zu „Wenn A, dann B“?', a: '„Wenn nicht B, dann nicht A“.' }]
  },
  {
    id: '3.1', subtest: 'quanti', chapterTitle: 'Kapitel 3: Quantitative & formale Probleme',
    title: '3.1 Einheiten, Dreisatz und Mischungskreuz',
    intro: 'Ein Kommafehler zwischen Mikrogramm und Milligramm bedeutet eine 1000-fache Überdosierung.',
    simple: 'Standard-Präfixe springen in 1000er-Schritten (Kilo, Basis, Milli, Mikro, Nano).',
    steps: ['Erst Einheiten vereinheitlichen.', '1 m^2 = 10.000 cm^2; 1 m^3 = 1000 l.', 'Mischungskreuz: V1 : V2 = |c_Ziel - c2| : |c1 - c_Ziel|.'],
    examples: ['80 kg * 5 ug/(kg*min) = 400 ug/min = 24 mg/h.'],
    mnemonic: 'Kilo - Basis - Milli - Mikro - Nano: jeder Schritt = Faktor 1000.',
    mistakes: ['1,5 h als 150 min statt 90 min rechnen.'],
    summary: 'Zehnerpotenzen und Mischungskreuz decken fast alle Dosierungsaufgaben ab.',
    glossary: [{ term: 'Mischungskreuz', def: 'Schema für Volumenverhältnisse beim Mischen.' }],
    svgCaption: 'Abb. 3.1: Präfix-Skala & Mischungskreuz.',
    svgAria: 'Präfix-Skala',
    flashcards: [{ q: 'Wie viel Mikrogramm sind 2,5 mg?', a: '2.500 ug.' }]
  },
  {
    id: '3.2', subtest: 'quanti', chapterTitle: 'Kapitel 3: Quantitative & formale Probleme',
    title: '3.2 Formelumstellung, Potenzen, pH und Halbwertszeit',
    intro: 'Nach zwei Halbwertszeiten sind noch 25 % vorhanden, nicht 0 %.',
    simple: '1 pH-Einheit entspricht Faktor 10 bei [H+]; Halbwertszeit halbiert pro Intervall.',
    steps: ['pH = -log10([H+]). Verdünnung um 100 -> pH + 2.', 'N(t) = N0 * (1/2)^n mit n = t / t1/2.'],
    examples: ['400 mg, t1/2 = 4 h -> nach 12 h (n=3) bleiben 50 mg.'],
    mnemonic: '1 pH-Schritt = Faktor 10, 2 Schritte = 100, 3 Schritte = 1000.',
    mistakes: ['Aus Summen kürzen!'],
    summary: 'Logarithmischer pH-Wert und exponentielle Halbwertszeiten sicher beherrschen.',
    glossary: [{ term: 'Halbwertszeit', def: 'Zeit bis zur Halbierung einer Stoffmenge.' }],
    svgCaption: 'Abb. 3.2: Exponentielle Halbwertszeit.',
    svgAria: 'Halbwertszeit',
    flashcards: [{ q: 'Wie viel % bleiben nach 3 Halbwertszeiten?', a: '12,5 % (1/8).' }]
  },
  {
    id: '4.1', subtest: 'fakten', chapterTitle: 'Kapitel 4: Fakten lernen',
    title: '4.1 Strukturierung, Chunking und Bildgeschichten',
    intro: '15 Patienten in 6 Minuten klappen zuverlässig nur über lebendige Bildgeschichten.',
    simple: 'Bündle je 3 Patienten pro Diagnose und nutze die B-A-B-E-Regel.',
    steps: ['5 Dreiergruppen als Kulissen nutzen.', 'Min. 0-4: Aufbauen. Min. 4-6: Blind im Kopf wiederholen.'],
    examples: ['Bäcker Brenner -> Bunsenbrenner an der Stirn.'],
    mnemonic: 'B-A-B-E: Bewegung, Absurdität, Bildhaftigkeit, Emotion.',
    mistakes: ['Abschlusswiederholung in Min. 4-6 weglassen.'],
    summary: 'Chunking + skurrile Bilder + 2 Min. Abruf sichern fast alle Punkte.',
    glossary: [{ term: 'Chunking', def: 'Bündelung von Einzelinfos in Gruppen.' }],
    svgCaption: 'Abb. 4.1: Chunking & Bildgeschichten.',
    svgAria: 'Chunking',
    flashcards: [{ q: 'Wofür steht B-A-B-E?', a: 'Bewegung, Absurdität, Bildhaftigkeit, Emotion.' }]
  },
  {
    id: '4.2', subtest: 'fakten', chapterTitle: 'Kapitel 4: Fakten lernen',
    title: '4.2 Routenmethode (Loci) und Interferenzschutz',
    intro: 'Lege die 5 Patientengruppen in 5 vertrauten Räumen deiner Wohnung ab.',
    simple: 'Räumliche Bilder werden durch das verbale Textverständnis kaum gestört.',
    steps: ['5 Räume à 3 Möbelstücke vorab festlegen.', 'Beim Üben 2-3 Routen im Wechsel nutzen (gegen proaktive Interferenz).'],
    examples: ['Küche: Kühlschrank, Herd, Esstisch = 3 Patienten.'],
    mnemonic: 'Der Raum ist der Haken, die Geschichte der Mantel.',
    mistakes: ['Route erst am Testtag erfinden.'],
    summary: 'Loci schützt optimal vor Vergessen während des Textverständnisses.',
    glossary: [{ term: 'Loci-Methode', def: 'Gedächtnisbilder an festen räumlichen Stationen ablegen.' }],
    svgCaption: 'Abb. 4.2: 5-Stationen-Loci-Route.',
    svgAria: 'Loci-Route',
    flashcards: [{ q: 'Wie vermeidet man proaktive Interferenz?', a: 'Mehrere verschiedene Routen im Wechsel nutzen.' }]
  },
  {
    id: '5.1', subtest: 'text', chapterTitle: 'Kapitel 5: Textverständnis',
    title: '5.1 Makrostruktur langer Fachtexte und Markieren',
    intro: 'Wer 80 % gelb anmalt, findet nichts schneller. Profis markieren unter 10 %.',
    simple: '16 Min. pro Text: 4-5 Min. Lesen mit 1-2-Wort-Randnotizen, 10-11 Min. Fragen.',
    steps: ['Nur Schlüsselbegriffe, Kontrastwörter (jedoch, außer) und Zahlen markieren.', 'Immer kurz im Text verifizieren.'],
    examples: ['Randnotiz „Ausnahme“ neben „jedoch GLUT-1“.'],
    mnemonic: 'Wenn alles bunt ist, ist nichts markiert.',
    mistakes: ['Aus dem Gedächtnis statt aus dem Text antworten.'],
    summary: 'Knappe Randnotizen verwandeln Fachtexte in schnelle Nachschlagewerke.',
    glossary: [{ term: 'Kontrastwort', def: 'Signalwort für Ausnahmen (jedoch, außer).' }],
    svgCaption: 'Abb. 5.1: 10-%-Markierstrategie.',
    svgAria: 'Markierstrategie',
    flashcards: [{ q: 'Wie viel Zeit hat man pro Text (3 Texte, 50 Min.)?', a: 'Rund 16 Minuten.' }]
  },
  {
    id: '5.2', subtest: 'text', chapterTitle: 'Kapitel 5: Textverständnis',
    title: '5.2 Ableitbarkeit versus Plausibilität (5 Distraktor-Typen)',
    intro: 'Eine medizinisch wahre Aussage ist falsch, wenn sie nicht im Text steht.',
    simple: 'Entlarve Übertreibung, Kausalitäts-Umkehr, Verallgemeinerung, Patchwork und Außenwissen.',
    steps: ['Prüfe Extremwörter (immer, nie, ausschließlich).', 'Prüfe, ob Originalwörter falsch kombiniert wurden (Patchwork).'],
    examples: ['Text: B-Zellen im Knochenmark, T-Zellen im Thymus -> Falle: B-Zellen im Thymus.'],
    mnemonic: '5-Finger-Check: Übertreibung, Umkehr, Verallgemeinerung, Patchwork, Außenwissen.',
    mistakes: ['Wörtliche Übereinstimmungen blind ankreuzen.'],
    summary: 'Ableitbarkeit schlägt immer Plausibilität.',
    glossary: [{ term: 'Ableitbarkeit', def: 'Folgt logisch zwingend aus dem vorgelegten Text.' }],
    svgCaption: 'Abb. 5.2: Die 5 Distraktor-Fallen.',
    svgAria: 'Distraktor-Fallen',
    flashcards: [{ q: 'Goldener Ableitbarkeits-Test?', a: 'Kann ich mit dem Finger direkt auf die belegende Zeile zeigen?' }]
  },
  {
    id: '6.1', subtest: 'dia', chapterTitle: 'Kapitel 6: Diagramme & Tabellen',
    title: '6.1 Achsen, Doppelachsen und absolut vs. relativ',
    intro: 'Von 40 % auf 50 % sind +10 Prozentpunkte, aber +25 % relative Steigerung.',
    simple: 'Starte jede Grafik mit T-A-E-L (Titel, Achsen, Einheiten, Legende).',
    steps: ['Nullpunkt und Skalenbrüche prüfen.', 'Prozentpunkte = Differenz; Prozent = Differenz / Startwert.', 'Schnittpunkt bei Doppelachsen bedeutet keine Gleichheit.'],
    examples: ['Ohne Grundgesamtheit n keine absoluten Fallzahlen ableitbar.'],
    mnemonic: 'T-A-E-L vor Aussage A.',
    mistakes: ['Durch den Endwert statt Startwert teilen.'],
    summary: 'T-A-E-L und saubere Trennung von absolut/relativ lösen fast alle Aufgaben.',
    glossary: [{ term: 'Prozentpunkt', def: 'Absolute Differenz zweier Prozentangaben.' }],
    svgCaption: 'Abb. 6.1: Doppelachsen & T-A-E-L.',
    svgAria: 'Doppelachsen',
    flashcards: [{ q: '40 % auf 50 %: Wie viel PP und wie viel % relativ?', a: '+10 PP und +25 % relativ.' }]
  },
  {
    id: '6.2', subtest: 'dia', chapterTitle: 'Kapitel 6: Diagramme & Tabellen',
    title: '6.2 Korrelation, Kausalität und Statistik',
    intro: 'Eisverkauf und Badeunfälle korrelieren – Ursache ist aber die Hitze (Confounder).',
    simple: 'Im Boxplot ist der Strich in der Box immer der Median, nicht der Mittelwert.',
    steps: ['Korrelation beweist keine Kausalität.', 'Median ist robust gegen Ausreißer; Mittelwert kippt.'],
    examples: ['4 Studis (1000 EUR) + 1 Chefarzt (16000 EUR) -> Median 1000 EUR, Mittelwert 4000 EUR.'],
    mnemonic: 'Der MEDian liegt in der MITte.',
    mistakes: ['Boxplot-Strich als Mittelwert ablesen.'],
    summary: 'Trenne Korrelation von Kausalität und Median von Mittelwert.',
    glossary: [{ term: 'Confounder', def: 'Dritte Störvariable bei Scheinkorrelationen.' }],
    svgCaption: 'Abb. 6.2: Boxplot & Statistik.',
    svgAria: 'Boxplot',
    flashcards: [{ q: 'Was zeigt der Strich in der Box eines Boxplots?', a: 'Immer den Median.' }]
  },
  {
    id: '7.1', subtest: 'arith', chapterTitle: 'Kapitel 7: Arithmetisches Problemlösen',
    title: '7.1 Kopfrechnen, Brüche, Prozente und Überschlag',
    intro: 'Mit Kürzen, Ankerwerten, Überschlag und Endziffern-Check brauchst du keinen Rechner.',
    simple: 'Zerlege Prozente in 10 %, 5 %, 25 % und kürze Brüche immer vor dem Multiplizieren.',
    steps: ['Erst kürzen.', 'Teilen durch 0,25 = Mal 4.', 'Endziffern prüfen (47 * 63 endet auf 1).'],
    examples: ['+20 % und danach -20 % ergibt 0,96 (-4 %).'],
    mnemonic: 'Erst kürzen, dann rechnen – erst überschlagen, dann wählen.',
    mistakes: ['+20 % und -20 % als 0 % rechnen.'],
    summary: '4-Wege-Kopfrechnen macht 16 Aufgaben in 25 Minuten locker machbar.',
    glossary: [{ term: 'Ankerwert', def: 'Leichte Prozentbausteine wie 10 %, 5 %, 25 %.' }],
    svgCaption: 'Abb. 7.1: 4-Wege-Kopfrechen-Architektur.',
    svgAria: 'Kopfrechnen',
    flashcards: [{ q: 'Wie teilt man schnell durch 0,25?', a: 'Einfach mit 4 multiplizieren.' }]
  },
  {
    id: '7.2', subtest: 'arith', chapterTitle: 'Kapitel 7: Arithmetisches Problemlösen',
    title: '7.2 Textgleichungen, Verhältnisse und Wahrscheinlichkeit',
    intro: 'Bei „mindestens ein(e)“ immer über 1 minus „kein einziges“ rechnen.',
    simple: 'Entlang eines Pfades multiplizieren (UND), günstige Pfade addieren (ODER).',
    steps: ['Verhältnisse addieren (2:3:4 = 9 Teile).', 'Gegenwahrscheinlichkeit: P(mind. 1) = 1 - P(0).'],
    examples: ['2 Tests (je 20 % Übersehen): 1 - (0,2 * 0,2) = 96 %.'],
    mnemonic: 'Längs malnehmen, quer addieren. Mindestens 1 = 1 minus Null.',
    mistakes: ['Bei „ohne Zurücklegen“ Nenner nicht verringern.'],
    summary: 'Gegenwahrscheinlichkeit und Pfadregeln lösen Kombinatorik blitzschnell.',
    glossary: [{ term: 'Gegenwahrscheinlichkeit', def: '1 - P(Ereignis).' }],
    svgCaption: 'Abb. 7.2: Baumdiagramm & Gegenwahrscheinlichkeit.',
    svgAria: 'Baumdiagramm',
    flashcards: [{ q: 'Formel für P(mindestens 1 Treffer)?', a: '1 minus P(kein einziger Treffer).' }]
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
        <text x="584" y="64" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFF">He</text>
        <rect x="536" y="74" width="32" height="28" rx="4" fill="#991B1B" />
        <text x="552" y="92" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFF">F</text>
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
        <text x="112" y="66" textAnchor="middle" fontSize="10" fill={muted}>Ohrmuschel -> Gehörgang</text>
        <rect x="225" y="24" width="215" height="68" rx="8" fill="#FEE2E2" stroke="#991B1B" />
        <text x="332" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill="#991B1B">2. MITTELOHR</text>
        <text x="332" y="64" textAnchor="middle" fontSize="10" fill="#0F172A">Trommelfell -> H-A-S</text>
        <rect x="460" y="24" width="200" height="68" rx="8" fill="#DBEAFE" stroke="#1D4ED8" />
        <text x="560" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">3. INNENOHR</text>
        <text x="560" y="64" textAnchor="middle" fontSize="10" fill="#0F172A">Cochlea -> Hörnerv</text>
        <rect x="20" y="110" width="310" height="92" rx="8" fill={card} stroke={stroke} />
        <text x="175" y="128" textAnchor="middle" fontSize="11" fontWeight="700" fill={text}>Schallleitung: Air-Bone-Gap</text>
        <polyline points="45,148 160,150 305,152" fill="none" stroke="#1D4ED8" strokeWidth="2.5" strokeDasharray="5 3" />
        <polyline points="45,184 160,186 305,182" fill="none" stroke="#991B1B" strokeWidth="2.5" />
        <rect x="350" y="110" width="310" height="92" rx="8" fill={card} stroke={stroke} />
        <text x="505" y="128" textAnchor="middle" fontSize="11" fontWeight="700" fill={text}>Schallempfindung: Beide fallen ab</text>
        <polyline points="375,146 470,154 550,176 635,192" fill="none" stroke="#1D4ED8" strokeWidth="2.5" strokeDasharray="5 3" />
        <polyline points="375,152 470,160 550,182 635,196" fill="none" stroke="#991B1B" strokeWidth="2.5" />
      </svg>
    );
  }
  const schemaMap = {
    '1.3': { title: 'Membrantransport', a: 'Diffusion & Osmose (passiv)', b: 'Biomembran (Lipide)', c: 'Na+/K+-ATPase (3 raus, 2 rein)', foot: 'Wasser folgt dem Salz · 1 ATP pro Pumpzyklus' },
    '1.4': { title: 'Hagen-Poiseuille & Stromkreis', a: 'Halber Radius -> 16 R', b: 'Reihe: R1 + R2', c: 'Parallel: 1/R1 + 1/R2', foot: 'R ~ 1/r^4 · Parallelschaltung senkt R_ges' },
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
      <rect x="243" y="48" width="194" height="62" rx="10" fill={card} stroke="#991B1B" strokeWidth="1.5" />
      <text x="340" y="83" textAnchor="middle" fontSize="11" fontWeight="700" fill="#991B1B">{s.b}</text>
      <line x1="437" y1="79" x2="457" y2="79" stroke={text} strokeWidth="2" />
      <rect x="462" y="48" width="194" height="62" rx="10" fill="#FEE2E2" stroke="#991B1B" strokeWidth="1.5" />
      <text x="559" y="83" textAnchor="middle" fontSize="11" fontWeight="700" fill="#991B1B">{s.c}</text>
      <rect x="24" y="130" width="632" height="36" rx="8" fill={darkMode ? '#1E293B' : '#0F172A'} />
      <text x="340" y="152" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFF">{s.foot}</text>
    </svg>
  );
}

// ============================================================================
// 4. ERWEITERTER AUFGABENPOOL, GENERATOREN & 36 UNIVERSITÄTEN
// ============================================================================
const ERROR_CAUSES = ['Wissenslücke', 'Verständnis', 'Rechenfehler', 'Falsch gelesen', 'Zeitdruck', 'Geraten'];
const SR_INTERVALS_DAYS = [1, 3, 7, 14];

const QUESTIONS_DB = [
  {
    id: 'nat-1', subtest: 'nat', subject: 'Biologie', topic: 'Ohr & Hörstörungen', difficulty: 'Mittel',
    stem: 'Ein Patient erleidet nach Lärmexposition einen Verlust von Haarzellen in der basalen Windung der Cochlea. Welche Aussage trifft zu?',
    options: ['Schallleitungsstörung tiefer Frequenzen.', 'Schallempfindungsstörung, die typischerweise zuerst hohe Frequenzen betrifft.', 'Durch Trommelfellersatz vollständig heilbar.', 'Eustachische Röhre ist verlegt.', 'Haarzellen regenerieren sich in wenigen Wochen.'],
    correctIndex: 1,
    optionExplanations: ['Falsch: Cochlea = Schallempfindung.', 'Richtig: Basale Haarzellen = Hochtonbereich, irreversibel.', 'Falsch: Innenohr, nicht Trommelfell.', 'Falsch: Mittelohr.', 'Falsch: Wachsen nicht nach.'],
    solutionSteps: 'Cochlea = Innenohr -> Schallempfindungsstörung. Basis = hohe Frequenzen.'
  },
  {
    id: 'nat-2', subtest: 'nat', subject: 'Chemie', topic: 'EN & IE', difficulty: 'Mittel',
    stem: 'Welches Element hat die höchste Elektronegativität (ohne Edelgase) und welches die höchste erste Ionisierungsenergie (inkl. Edelgase)?',
    options: ['Cäsium und Fluor', 'Fluor und Helium', 'Sauerstoff und Neon', 'Helium und Fluor', 'Chlor und Wasserstoff'],
    correctIndex: 1,
    optionExplanations: ['Falsch.', 'Richtig: Fluor (max. EN) und Helium (max. 1. IE).', 'Falsch.', 'Falsch: Vertauscht.', 'Falsch.'],
    solutionSteps: 'Max. EN = Fluor; max. erste IE = Helium.'
  },
  {
    id: 'nat-3', subtest: 'nat', subject: 'Physik', topic: 'Hagen-Poiseuille', difficulty: 'Schwer',
    stem: 'Halbiert sich der Innenradius eines Blutgefäßes, um welchen Faktor steigt der Strömungswiderstand nach Hagen-Poiseuille?',
    options: ['Faktor 2', 'Faktor 4', 'Faktor 8', 'Faktor 16', 'Faktor 32'],
    correctIndex: 3,
    optionExplanations: ['Falsch.', 'Falsch.', 'Falsch.', 'Richtig: 1 / (0,5^4) = 16.', 'Falsch.'],
    solutionSteps: 'R ~ 1/r^4 -> 16-facher Widerstand.'
  },
  {
    id: 'nat-4', subtest: 'nat', subject: 'Biologie', topic: 'Osmose', difficulty: 'Leicht',
    stem: 'Rote Blutkörperchen werden in destilliertes Wasser (stark hypoton) gegeben. Was passiert?',
    options: ['Sie schrumpfen (Stechapfelform).', 'Wasser strömt ein, die Zellen schwellen an und platzen (Hämolyse).', 'Nichts, Membran ist wasserdicht.', 'Na+/K+-Pumpe pumpt Wasser raus.', 'Salz strömt in die Zelle.'],
    correctIndex: 1,
    optionExplanations: ['Falsch: Wäre hyperton.', 'Richtig: Wasser folgt der höheren Teilchenkonzentration -> Hämolyse.', 'Falsch.', 'Falsch.', 'Falsch.'],
    solutionSteps: 'Hypoton -> Wassereinstrom -> Hämolyse.'
  },
  {
    id: 'nat-5', subtest: 'nat', subject: 'Biologie', topic: 'Na+/K+-ATPase', difficulty: 'Mittel',
    stem: 'Wie lautet die Stöchiometrie der Na+/K+-ATPase pro 1 ATP?',
    options: ['2 Na+ raus, 3 K+ rein', '3 Na+ raus, 2 K+ rein', '3 Na+ rein, 2 K+ raus', '1 Na+ raus, 1 K+ rein', '3 K+ raus, 2 Na+ rein'],
    correctIndex: 1,
    optionExplanations: ['Falsch.', 'Richtig: 3-2-1-NOKIA (3 Na+ raus, 2 K+ rein).', 'Falsch.', 'Falsch.', 'Falsch.'],
    solutionSteps: '3 Na+ raus, 2 K+ rein, 1 ATP.'
  },
  {
    id: 'nat-6', subtest: 'nat', subject: 'Chemie', topic: 'Isotope', difficulty: 'Leicht',
    stem: 'Iod-131 hat die Ordnungszahl Z = 53. Wie viele Neutronen besitzt der Kern?',
    options: ['53', '74', '78', '131', '184'],
    correctIndex: 2,
    optionExplanations: ['Falsch: Protonen.', 'Falsch: Iod-127.', 'Richtig: 131 - 53 = 78.', 'Falsch: Massenzahl.', 'Falsch.'],
    solutionSteps: 'N = A - Z = 131 - 53 = 78.'
  },
  {
    id: 'nat-7', subtest: 'nat', subject: 'Physik', topic: 'Parallelschaltung', difficulty: 'Mittel',
    stem: 'Zwei Widerstände (6 Ohm und 12 Ohm) werden parallel geschaltet. Gesamtwiderstand?',
    options: ['18 Ohm', '9 Ohm', '4 Ohm', '3 Ohm', '0,25 Ohm'],
    correctIndex: 2,
    optionExplanations: ['Falsch: Reihe.', 'Falsch.', 'Richtig: 1/6 + 1/12 = 3/12 -> Kehrwert 4 Ohm.', 'Falsch.', 'Falsch: Kehrwert vergessen.'],
    solutionSteps: '1/R = 2/12 + 1/12 = 3/12 -> R = 4 Ohm.'
  },
  {
    id: 'mednat-1', subtest: 'mednat', subject: 'Med.-nat. Grundverständnis', topic: 'Doppelte Negation', difficulty: 'Mittel',
    stem: 'Text: „Medikament M blockiert Enzym D, das normalerweise Neurotransmitter N abbaut.“ Was bewirkt M?',
    options: ['N sinkt.', 'N steigt.', 'D baut N schneller ab.', 'Neuproduktion von N stoppt.', 'Rezeptoren werden zerstört.'],
    correctIndex: 1,
    optionExplanations: ['Falsch.', 'Richtig: Hemmung eines Abbaus = Anstieg.', 'Falsch.', 'Falsch.', 'Falsch.'],
    solutionSteps: 'M (-) -> Abbau (-) -> N steigt.'
  },
  {
    id: 'mednat-2', subtest: 'mednat', subject: 'Med.-nat. Grundverständnis', topic: 'Rückkopplung', difficulty: 'Mittel',
    stem: 'Bei primärer Schilddrüsenunterfunktion (wenig T3/T4, gesunde Hypophyse): Wie verändert sich TSH?',
    options: ['TSH sinkt.', 'TSH steigt stark an (negative Rückkopplung entfällt).', 'TSH bleibt gleich.', 'TSH fällt auf null.', 'T3/T4 steigt automatisch.'],
    correctIndex: 1,
    optionExplanations: ['Falsch.', 'Richtig: Fehlende Bremse -> Hypophyse schüttet massiv TSH aus.', 'Falsch.', 'Falsch.', 'Falsch.'],
    solutionSteps: 'Wenig T3/T4 -> Bremse weg -> TSH hoch.'
  },
  {
    id: 'quanti-1', subtest: 'quanti', subject: 'Quanti', topic: 'Halbwertszeit', difficulty: 'Mittel',
    stem: 'Ein Medikament (640 mg) hat t1/2 = 6 h. Wie viel mg sind nach 24 h noch im Körper?',
    options: ['160 mg', '80 mg', '40 mg', '20 mg', '0 mg'],
    correctIndex: 2,
    optionExplanations: ['Falsch: 12 h.', 'Falsch: 18 h.', 'Richtig: 4 Halbwertszeiten -> 640 / 16 = 40 mg.', 'Falsch.', 'Falsch.'],
    solutionSteps: '24 / 6 = 4 -> 640 -> 320 -> 160 -> 80 -> 40 mg.'
  },
  {
    id: 'quanti-2', subtest: 'quanti', subject: 'Quanti', topic: 'pH-Wert', difficulty: 'Mittel',
    stem: 'Starke Salzsäure (pH 2) wird um den Faktor 1.000 mit Wasser verdünnt. Neuer pH-Wert?',
    options: ['pH 3', 'pH 4', 'pH 5', 'pH 6', 'pH 2000'],
    correctIndex: 2,
    optionExplanations: ['Falsch.', 'Falsch.', 'Richtig: 1.000 = 10^3 -> pH 2 + 3 = 5.', 'Falsch.', 'Falsch.'],
    solutionSteps: 'Faktor 10^3 -> pH steigt um 3 auf pH 5.'
  },
  {
    id: 'text-1', subtest: 'text', subject: 'Textverständnis', topic: 'Blut-Hirn-Schranke', difficulty: 'Mittel',
    passage: [
      'Die Blut-Hirn-Schranke (BHS) wird maßgeblich durch Endothelzellen mit dichten Tight Junctions gebildet.',
      'Kleine, fettlösliche Moleküle wie Sauerstoff passieren die BHS weitgehend ungehindert, während große wasserlösliche Moleküle zurückgehalten werden.',
      'Für Glukose existieren jedoch spezifische Transportproteine (GLUT-1).',
      'Bei einer Meningitis kann die Dichtigkeit vorübergehend abnehmen.'
    ],
    stem: 'Welche Aussage lässt sich korrekt aus dem Text ableiten?',
    options: ['Glukose kann die BHS nicht passieren.', 'Sauerstoff passiert die BHS als kleines, fettlösliches Molekül weitgehend ungehindert.', 'Meningitis zerstört Tight Junctions dauerhaft.', 'GLUT-1 transportiert Sauerstoff.', 'Alle Medikamente passieren die BHS.'],
    correctIndex: 1,
    optionExplanations: ['Falsch: GLUT-1.', 'Richtig: Satz 2.', 'Falsch: Vorübergehend.', 'Falsch: Patchwork.', 'Falsch.'],
    solutionSteps: 'Direkte Paraphrase von Satz 2.'
  },
  {
    id: 'dia-1', subtest: 'dia', subject: 'Diagramme & Tabellen', topic: 'Prozent vs. PP', difficulty: 'Mittel',
    chartMeta: {
      title: 'Impfquote (%) in Region Nord vs. Süd', unit: '%', chartType: 'bar', seriesAName: 'Nord', seriesBName: 'Süd',
      data: [{ label: '2022', a: 40, b: 45 }, { label: '2023', a: 44, b: 48 }, { label: '2024', a: 48, b: 50 }, { label: '2025', a: 50, b: 54 }]
    },
    stem: 'In Region Nord steigt die Quote von 40 % (2022) auf 50 % (2025). Was ist korrekt?',
    options: ['+10 % und +25 PP.', '+10 Prozentpunkte, was einer relativen Steigerung von 25 % entspricht.', '+10 PP und +20 % relativ.', '10.000 Personen mehr geimpft.', 'Verdoppelt.'],
    correctIndex: 1,
    optionExplanations: ['Falsch.', 'Richtig: 50 - 40 = 10 PP; 10 / 40 = +25 %.', 'Falsch.', 'Falsch: n unbekannt.', 'Falsch.'],
    solutionSteps: 'Differenz = 10 PP; 10 / 40 = 25 %.'
  },
  {
    id: 'arith-1', subtest: 'arith', subject: 'Arithmetik', topic: 'Kürzen', difficulty: 'Leicht',
    stem: 'Berechne ohne Taschenrechner: (36 * 25) / (15 * 12)',
    options: ['3', '4', '5', '6', '9'],
    correctIndex: 2,
    optionExplanations: ['Falsch.', 'Falsch.', 'Richtig: 36/12 = 3; 25/15 = 5/3 -> 3 * 5/3 = 5.', 'Falsch.', 'Falsch.'],
    solutionSteps: 'Erst kürzen -> 5.'
  },
  {
    id: 'arith-2', subtest: 'arith', subject: 'Arithmetik', topic: 'Gegenwahrscheinlichkeit', difficulty: 'Mittel',
    stem: 'Zwei unabhängige Schnelltests übersehen eine Infektion jeweils mit 20 %. Wahrscheinlichkeit, dass mind. 1 erkennt?',
    options: ['60 %', '80 %', '84 %', '96 %', '99 %'],
    correctIndex: 3,
    optionExplanations: ['Falsch.', 'Falsch.', 'Falsch.', 'Richtig: 1 - (0,2 * 0,2) = 0,96 = 96 %.', 'Falsch.'],
    solutionSteps: '1 - 0,04 = 96 %.'
  }
];

function buildUniqueOptions(correctVal, candidateVals, formatter) {
  const seen = new Set([formatter(correctVal)]);
  const list = [formatter(correctVal)];
  for (const cand of candidateVals) {
    const f = formatter(cand);
    if (!seen.has(f)) { seen.add(f); list.push(f); }
    if (list.length === 5) break;
  }
  let step = 1;
  while (list.length < 5) {
    const f = formatter(correctVal + step * 4);
    if (!seen.has(f)) { seen.add(f); list.push(f); }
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
      id: `tr-m-${Date.now()}-${seed}`, subtest: 'quanti', subject: 'Quanti (Generator)', topic: 'Verdünnung',
      stem: `Du hast ${v1} mL einer ${c1}%igen Stammlösung. Wie viel mL Wasser müssen ergänzt werden, um eine ${c2}%ige Lösung herzustellen?`,
      options, correctIndex,
      optionExplanations: options.map((o, i) => (i === correctIndex ? `Richtig: V2 = ${v2} mL, Zugabe = ${add} mL.` : `Falsch: Richtige Zugabe ist ${add} mL.`)),
      solutionSteps: `V2 = (${c1} * ${v1}) / ${c2} = ${v2} mL -> Zugabe = ${add} mL.`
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
      id: `tr-d-${Date.now()}-${seed}`, subtest: 'quanti', subject: 'Quanti (Dosierung)', topic: 'Körpergewicht',
      stem: `Ein Patient (${kg} kg) erhält ${dose} mg/kg Wirkstoff. Eine Tablette enthält ${perTab} mg. Wie viele Tabletten?`,
      options, correctIndex,
      optionExplanations: options.map((o, i) => (i === correctIndex ? `Richtig: ${kg * dose} mg / ${perTab} mg = ${fmt(tabs)}.` : `Falsch: Bedarf ist ${fmt(tabs)}.`)),
      solutionSteps: `${kg} * ${dose} = ${kg * dose} mg / ${perTab} mg = ${fmt(tabs)}.`
    };
  }
  const base = [120, 160, 200, 240][Math.floor(Math.random() * 4)];
  const pct = [15, 20, 25][Math.floor(Math.random() * 3)];
  const finalVal = base - (base * pct) / 100;
  const { options, correctIndex } = buildUniqueOptions(finalVal, [(base * pct) / 100, finalVal + 10, finalVal - 10, base + (base * pct) / 100], (x) => `${x} mg/dL`);
  return {
    id: `tr-p-${Date.now()}-${seed}`, subtest: 'arith', subject: 'Arithmetik (Prozent)', topic: 'Kopfrechnen',
    stem: `Ein Laborwert liegt bei ${base} mg/dL und sinkt um ${pct} %. Neuer Wert?`,
    options, correctIndex,
    optionExplanations: options.map((o, i) => (i === correctIndex ? `Richtig: ${finalVal} mg/dL.` : `Falsch: ${finalVal} mg/dL.`)),
    solutionSteps: `${base} - ${pct}% = ${finalVal} mg/dL.`
  };
}

function generateChartTrainerQuestion(seed = 0) {
  const baseA = 100 + Math.floor(Math.random() * 4) * 10;
  const data = ['Start', 'Woche 4', 'Woche 8', 'Woche 12'].map((label, idx) => ({ label, a: baseA - idx * 5, b: baseA - idx * 12 }));
  const diffEnd = data[3].a - data[3].b;
  const trueStmt = `In Woche 12 liegt Verum exakt ${diffEnd} mmHg unter Placebo.`;
  const opts = [trueStmt, 'Verum steigt kontinuierlich an.', 'Startwert Placebo ist doppelt so hoch.', `Gesamtsenkung Verum beträgt ${diffEnd + 25} mmHg.`, 'In Woche 8 liegt Verum über Placebo.'];
  for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
  const correctIndex = opts.indexOf(trueStmt);
  return {
    id: `tr-c-${Date.now()}-${seed}`, subtest: 'dia', subject: 'Diagramme (Generator)', topic: 'Blutdruck',
    chartMeta: { title: 'Systolischer Blutdruck (mmHg)', unit: 'mmHg', chartType: 'bar', seriesAName: 'Placebo', seriesBName: 'Verum', data },
    stem: 'Welche Aussage lässt sich exakt aus dem Diagramm ableiten?',
    options: opts, correctIndex,
    optionExplanations: opts.map((o, i) => (i === correctIndex ? `Richtig: ${data[3].a} - ${data[3].b} = ${diffEnd} mmHg.` : 'Falsch.')),
    solutionSteps: `Woche 12: ${data[3].a} - ${data[3].b} = ${diffEnd} mmHg.`
  };
}

function generateMemoryProfiles(count = 5) {
  const names = ['Frau Berger', 'Herr Kaya', 'Frau Richter', 'Herr Vogel', 'Frau Seidel', 'Herr Krüger'];
  const jobs = ['Architektin', 'Pilot', 'Lehrerin', 'Bäcker', 'Juristin', 'Tischler'];
  const diags = ['Hypertonie', 'Migräne', 'Diabetes Typ 2', 'Asthma', 'Hypothyreose', 'Anämie'];
  return Array.from({ length: count }, (_, i) => ({ name: names[i], age: 26 + i * 9, job: jobs[i], diag: diags[i] }));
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

const BUNDESLAENDER = [
  { code: 'BW', name: 'Baden-Württemberg', adj: 0.4 }, { code: 'BY', name: 'Bayern', adj: 0.6 },
  { code: 'BE', name: 'Berlin', adj: -0.4 }, { code: 'BB', name: 'Brandenburg', adj: -0.3 },
  { code: 'HB', name: 'Bremen', adj: -0.5 }, { code: 'HH', name: 'Hamburg', adj: -0.2 },
  { code: 'HE', name: 'Hessen', adj: 0.0 }, { code: 'MV', name: 'Mecklenburg-Vorpommern', adj: -0.2 },
  { code: 'NI', name: 'Niedersachsen', adj: 0.2 }, { code: 'NW', name: 'Nordrhein-Westfalen', adj: -0.1 },
  { code: 'RP', name: 'Rheinland-Pfalz', adj: 0.1 }, { code: 'SL', name: 'Saarland', adj: 0.0 },
  { code: 'SN', name: 'Sachsen', adj: 0.3 }, { code: 'ST', name: 'Sachsen-Anhalt', adj: 0.1 },
  { code: 'SH', name: 'Schleswig-Holstein', adj: 0.2 }, { code: 'TH', name: 'Thüringen', adj: 0.2 }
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
  { name: 'Universität Heidelberg', city: 'Heidelberg', state: 'BW', w: [46, 40, 10, 4], cut: 84, zeqCut: 78, special: null },
  { name: 'Universität Heidelberg (Mannheim)', city: 'Mannheim', state: 'BW', w: [46, 40, 10, 4], cut: 81, zeqCut: 75, special: null },
  { name: 'Charité – Universitätsmedizin Berlin', city: 'Berlin', state: 'BE', w: [30, 50, 10, 10], cut: 85, zeqCut: 82, special: 'HAM-Nat / TMS je nach Quote' },
  { name: 'LMU München', city: 'München', state: 'BY', w: [50, 40, 10, 0], cut: 82, zeqCut: 78, special: null },
  { name: 'TU München', city: 'München', state: 'BY', w: [50, 40, 10, 0], cut: 81, zeqCut: 77, special: null },
  { name: 'Goethe-Universität Frankfurt', city: 'Frankfurt', state: 'HE', w: [45, 45, 10, 0], cut: 79, zeqCut: 74, special: null },
  { name: 'Universität Freiburg', city: 'Freiburg', state: 'BW', w: [40, 45, 10, 5], cut: 81, zeqCut: 76, special: null },
  { name: 'Universität Tübingen', city: 'Tübingen', state: 'BW', w: [40, 45, 10, 5], cut: 80, zeqCut: 75, special: null },
  { name: 'Universität zu Köln', city: 'Köln', state: 'NW', w: [45, 45, 10, 0], cut: 80, zeqCut: 76, special: null },
  { name: 'Universität Bonn', city: 'Bonn', state: 'NW', w: [45, 45, 10, 0], cut: 79, zeqCut: 75, special: null },
  { name: 'Universität Münster', city: 'Münster', state: 'NW', w: [55, 35, 10, 0], cut: 83, zeqCut: 78, special: null },
  { name: 'RWTH Aachen', city: 'Aachen', state: 'NW', w: [45, 45, 10, 0], cut: 78, zeqCut: 74, special: null },
  { name: 'HHU Düsseldorf', city: 'Düsseldorf', state: 'NW', w: [45, 45, 10, 0], cut: 77, zeqCut: 73, special: null },
  { name: 'Universität Duisburg-Essen', city: 'Essen', state: 'NW', w: [50, 35, 10, 5], cut: 76, zeqCut: 72, special: null },
  { name: 'Ruhr-Universität Bochum', city: 'Bochum', state: 'NW', w: [45, 45, 10, 0], cut: 76, zeqCut: 72, special: null },
  { name: 'UKE Hamburg', city: 'Hamburg', state: 'HH', w: [35, 55, 10, 0], cut: 81, zeqCut: 78, special: 'HAM-Nat (eigenes Verfahren)' },
  { name: 'MHH Hannover', city: 'Hannover', state: 'NI', w: [45, 40, 10, 5], cut: 78, zeqCut: 74, special: 'Auswahlgespräch' },
  { name: 'Universität Göttingen', city: 'Göttingen', state: 'NI', w: [40, 40, 10, 10], cut: 77, zeqCut: 73, special: null },
  { name: 'CAU Kiel', city: 'Kiel', state: 'SH', w: [40, 45, 10, 5], cut: 76, zeqCut: 72, special: null },
  { name: 'Universität zu Lübeck', city: 'Lübeck', state: 'SH', w: [40, 45, 10, 5], cut: 78, zeqCut: 74, special: null },
  { name: 'Universität Rostock', city: 'Rostock', state: 'MV', w: [50, 40, 10, 0], cut: 74, zeqCut: 70, special: null },
  { name: 'Universität Greifswald', city: 'Greifswald', state: 'MV', w: [40, 40, 15, 5], cut: 74, zeqCut: 70, special: 'AdH-Auswahlgespräch' },
  { name: 'Universität Leipzig', city: 'Leipzig', state: 'SN', w: [40, 50, 10, 0], cut: 78, zeqCut: 74, special: null },
  { name: 'TU Dresden', city: 'Dresden', state: 'SN', w: [45, 40, 10, 5], cut: 77, zeqCut: 73, special: 'AdH-Auswahlgespräch' },
  { name: 'MLU Halle-Wittenberg', city: 'Halle', state: 'ST', w: [40, 45, 10, 5], cut: 73, zeqCut: 69, special: null },
  { name: 'FSU Jena', city: 'Jena', state: 'TH', w: [45, 45, 10, 0], cut: 74, zeqCut: 70, special: null },
  { name: 'OVGU Magdeburg', city: 'Magdeburg', state: 'ST', w: [35, 55, 10, 0], cut: 72, zeqCut: 68, special: 'HAM-Nat (eigenes Verfahren)' },
  { name: 'JGU Mainz', city: 'Mainz', state: 'RP', w: [40, 45, 10, 5], cut: 77, zeqCut: 73, special: null },
  { name: 'Philipps-Universität Marburg', city: 'Marburg', state: 'HE', w: [40, 45, 10, 5], cut: 75, zeqCut: 71, special: null },
  { name: 'JLU Gießen', city: 'Gießen', state: 'HE', w: [45, 45, 10, 0], cut: 75, zeqCut: 71, special: null },
  { name: 'Universität Würzburg', city: 'Würzburg', state: 'BY', w: [50, 40, 10, 0], cut: 79, zeqCut: 75, special: null },
  { name: 'FAU Erlangen-Nürnberg', city: 'Erlangen', state: 'BY', w: [45, 45, 10, 0], cut: 78, zeqCut: 74, special: null },
  { name: 'Universität Regensburg', city: 'Regensburg', state: 'BY', w: [45, 45, 10, 0], cut: 77, zeqCut: 73, special: null },
  { name: 'Universität Augsburg', city: 'Augsburg', state: 'BY', w: [40, 50, 10, 0], cut: 77, zeqCut: 73, special: null },
  { name: 'Universität Ulm', city: 'Ulm', state: 'BW', w: [45, 45, 10, 0], cut: 78, zeqCut: 74, special: null },
  { name: 'Universität des Saarlandes (Homburg)', city: 'Homburg', state: 'SL', w: [40, 45, 10, 5], cut: 73, zeqCut: 69, special: null }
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
  let status = 'Gut erreichbar', statusKey = 'gut', rank = 1;
  if (uni.special) { status = 'Abweichendes Verfahren'; statusKey = 'special'; rank = 5; }
  else if (sw === 0) { status = 'Ohne Test möglich'; statusKey = 'ohne'; rank = 0; }
  else if (sw > 130) { status = 'Rechnerisch nicht möglich'; statusKey = 'unmoeglich'; rank = 4; }
  else if (sw <= 104) { status = 'Gut erreichbar'; statusKey = 'gut'; rank = 1; }
  else if (sw <= 114) { status = 'Anspruchsvoll'; statusKey = 'anspruchsvoll'; rank = 2; }
  else { status = 'Sehr knapp'; statusKey = 'knapp'; rank = 3; }
  return { ...uni, pts, landAdj: bl.adj, bonusPts, sw, pr: sw === 0 ? 0 : sw > 130 ? 100 : swToPr(sw), zeqSw, zeqPr: zeqSw > 130 ? 100 : swToPr(zeqSw), status, statusKey, rank };
}

// ============================================================================
// 5. HAUPTKOMPONENTE APP
// ============================================================================
export default function App() {
  const saved = useMemo(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
  }, []);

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
        e.preventDefault(); setPinModalOpen(true); setPinError('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [adminUnlocked]);

  const handleLogoSecretClick = () => {
    const now = Date.now();
    const recent = [...logoClickTimesRef.current.filter((t) => now - t <= 5000), now];
    logoClickTimesRef.current = recent;
    if (recent.length >= 5) { logoClickTimesRef.current = []; setPinModalOpen(true); setPinError(''); }
  };

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_SECRET_PIN) {
      try { sessionStorage.setItem(ADMIN_UNLOCK_KEY, 'true'); } catch {}
      setAdminUnlocked(true); setPinModalOpen(false); setPinInput(''); setPinError(''); SoundEngine.win();
    } else { SoundEngine.err(); setPinError('Falscher Admin-Code.'); }
  };

  const lockMaintenanceView = () => {
    try { sessionStorage.removeItem(ADMIN_UNLOCK_KEY); } catch {}
    setAdminUnlocked(false); logoClickTimesRef.current = []; setPinInput(''); setPinError('');
  };

  // Auth & Supabase State
  const [authUser, setAuthUser] = useState(null);
  const [dbProfile, setDbProfile] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Ranking, Admin, Banner & Meldungen
  const [weeklyRanking, setWeeklyRanking] = useState([]);
  const [rankingLoading, setRankingLoading] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [announcement, setAnnouncement] = useState(() => saved.announcement || '');
  const [questionReports, setQuestionReports] = useState(() => (Array.isArray(saved.questionReports) ? saved.questionReports : []));

  // Navigation & UI
  const [activeTab, setActiveTab] = useState('start');
  const [moreTab, setMoreTab] = useState('ranking');
  const [legalSection, setLegalSection] = useState('datenschutz');
  const [searchQuery, setSearchQuery] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [labToolOpen, setLabToolOpen] = useState(false);

  const [darkMode, setDarkMode] = useState(() => Boolean(saved.darkMode));
  const [fontSize, setFontSize] = useState(() => saved.fontSize || 'normal');
  const [timeFactor, setTimeFactor] = useState(() => Number(saved.timeFactor) || 1.0);
  const [soundVol, setSoundVol] = useState(() => (typeof saved.soundVol === 'number' ? saved.soundVol : 80));
  const [soundMuted, setSoundMuted] = useState(() => Boolean(saved.soundMuted));
  const [toastMsg, setToastMsg] = useState('');

  // Gamification & Quests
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
  const [questProgress, setQuestProgress] = useState(() => saved.questProgress || { solved: 0, games: 0, cards: 0, claimed: {} });

  // Lernmodule
  const [completedChapters, setCompletedChapters] = useState(() => (Array.isArray(saved.completedChapters) ? saved.completedChapters : []));
  const [selectedChapterId, setSelectedChapterId] = useState('1.1');
  const [practiceSubTab, setPracticeSubTab] = useState('subtests');
  const [session, setSession] = useState(null);
  const [errorBook, setErrorBook] = useState(() => (Array.isArray(saved.errorBook) ? saved.errorBook : []));
  const [highscores, setHighscores] = useState(() => saved.highscores || { nachtschicht: 0, matrix: 0, triage: 0 });
  const [weeklyChecks, setWeeklyChecks] = useState(() => saved.weeklyChecks || {});
  const [probeAns, setProbeAns] = useState(null);

  // NC-Kompass
  const [abi, setAbi] = useState(() => (typeof saved.abi === 'number' ? saved.abi : 1.5));
  const [abiPoints, setAbiPoints] = useState(() => saved.abiPoints || '');
  const [bundesland, setBundesland] = useState(() => saved.bundesland || 'BW');
  const [hasAusbildung, setHasAusbildung] = useState(() => Boolean(saved.hasAusbildung));
  const [hasDienst, setHasDienst] = useState(() => Boolean(saved.hasDienst));
  const [hasPreis, setHasPreis] = useState(() => Boolean(saved.hasPreis));
  const [wishUnis, setWishUnis] = useState(() => (Array.isArray(saved.wishUnis) ? saved.wishUnis : ['Universität Heidelberg']));

  const isOwnerEmail = authUser?.email?.toLowerCase() === OWNER_ADMIN_EMAIL;
  const isAdmin = dbProfile?.role === 'admin' || isOwnerEmail || role === 'Administrator';
  const isModerator = dbProfile?.role === 'moderator' || isAdmin;
  const isStaff = isModerator;
  const isExamRunning = Boolean(session && !session.finished && session.mode !== 'learn');
  const career = useMemo(() => getCareerProgress(xp), [xp]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  }, []);

  const fetchWeeklyRanking = useCallback(async (currentUser = null, currentProf = null) => {
    setRankingLoading(true);
    try {
      const prevWeek = getPreviousWeekKey();
      if (currentUser && currentProf && currentProf.last_rewarded_week !== prevWeek) {
        const { data: prevTop } = await supabase.from('profiles').select('id, weekly_xp').eq('week_key', prevWeek).gt('weekly_xp', 0).order('weekly_xp', { ascending: false }).limit(1);
        if (prevTop && prevTop.length > 0 && prevTop[0].id === currentUser.id) {
          const newCoins = (currentProf.coins ?? 0) + 150;
          await supabase.from('profiles').update({ coins: newCoins, last_rewarded_week: prevWeek }).eq('id', currentUser.id);
          setCoins(newCoins);
          setDbProfile((p) => (p ? { ...p, coins: newCoins, last_rewarded_week: prevWeek } : p));
          SoundEngine.win();
          showToast('Platz 1 der Vorwoche: +150 Extra-Coins!');
        }
      }
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, email, role, xp, weekly_xp, week_key, coins')
        .order('weekly_xp', { ascending: false, nullsFirst: false })
        .order('xp', { ascending: false, nullsFirst: false })
        .limit(30);
      if (!error && Array.isArray(data)) setWeeklyRanking(data);
    } catch {} finally { setRankingLoading(false); }
  }, [showToast]);

  const loadUserProfile = useCallback(async (user) => {
    if (!user) { setDbProfile(null); fetchWeeklyRanking(); return; }
    try {
      const curWeek = getCurrentWeekKey();
      let { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
      if (!prof) {
        const fallbackName = user.user_metadata?.username || user.email?.split('@')[0] || 'Lernende/r';
        const defaultRole = user.email?.toLowerCase() === OWNER_ADMIN_EMAIL ? 'admin' : 'user';
        const { data: inserted } = await supabase
          .from('profiles')
          .upsert({ id: user.id, email: user.email, username: fallbackName, role: defaultRole, xp, coins, hearts, streak, weekly_xp: 0, week_key: curWeek })
          .select().single();
        prof = inserted;
      }
      if (prof) {
        let activeWeeklyXp = prof.weekly_xp ?? 0;
        if (prof.week_key !== curWeek) {
          activeWeeklyXp = 0;
          await supabase.from('profiles').update({ weekly_xp: 0, week_key: curWeek }).eq('id', user.id);
          prof = { ...prof, weekly_xp: 0, week_key: curWeek };
        }
        setDbProfile(prof);
        if (typeof prof.xp === 'number') setXp(prof.xp);
        if (typeof prof.coins === 'number') setCoins(prof.coins);
        if (typeof prof.hearts === 'number') setHearts(prof.hearts);
        if (typeof prof.streak === 'number') setStreak(prof.streak);
        setWeeklyXp(activeWeeklyXp);
        setWeekKey(curWeek);
        if (prof.role === 'admin' || user.email?.toLowerCase() === OWNER_ADMIN_EMAIL) setRole('Administrator');
        else if (prof.role === 'moderator') setRole('Moderator');
        else setRole('Mitglied');
        fetchWeeklyRanking(user, prof);
      }
    } catch {}
  }, [xp, coins, hearts, streak, fetchWeeklyRanking]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      const u = s?.user ?? null; setAuthUser(u); loadUserProfile(u);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      const u = s?.user ?? null; setAuthUser(u); loadUserProfile(u);
    });
    return () => subscription.unsubscribe();
  }, [loadUserProfile]);

  const fetchAllUsers = useCallback(async () => {
    if (!isStaff) return;
    setUsersLoading(true);
    try {
      const { data, error } = await supabase.from('profiles').select('*').order('xp', { ascending: false }).limit(100);
      if (!error && Array.isArray(data)) setAllUsers(data);
    } catch {} finally { setUsersLoading(false); }
  }, [isStaff]);

  useEffect(() => {
    if (activeTab === 'mehr' && moreTab === 'admin' && isStaff) fetchAllUsers();
    if (activeTab === 'mehr' && moreTab === 'ranking') fetchWeeklyRanking(authUser, dbProfile);
  }, [activeTab, moreTab, isStaff, fetchAllUsers, fetchWeeklyRanking, authUser, dbProfile]);

  const syncProgressToCloud = useCallback(async (nextXp, nextCoins, nextHearts, nextWeeklyXp) => {
    if (!authUser) return;
    try {
      await supabase.from('profiles').update({ xp: nextXp, coins: nextCoins, hearts: nextHearts, weekly_xp: nextWeeklyXp, week_key: getCurrentWeekKey() }).eq('id', authUser.id);
    } catch {}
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
    e.preventDefault(); setAuthError(''); setAuthLoading(true);
    try {
      if (authMode === 'register') {
        const cleanName = authUsername.trim() || authEmail.split('@')[0];
        const { data, error } = await supabase.auth.signUp({ email: authEmail.trim(), password: authPassword, options: { data: { username: cleanName } } });
        if (error) throw error;
        if (data?.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id, email: authEmail.trim(), username: cleanName,
            role: authEmail.trim().toLowerCase() === OWNER_ADMIN_EMAIL ? 'admin' : 'user',
            xp, coins, hearts, streak, weekly_xp: weeklyXp, week_key: getCurrentWeekKey()
          });
        }
        SoundEngine.win(); showToast('Konto erstellt!'); setAuthModalOpen(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: authEmail.trim(), password: authPassword });
        if (error) throw error;
        SoundEngine.ok(); showToast('Erfolgreich eingeloggt!'); setAuthModalOpen(false);
      }
      setAuthEmail(''); setAuthPassword(''); setAuthUsername('');
    } catch (err) { SoundEngine.err(); setAuthError(err?.message || 'Anmeldung fehlgeschlagen.'); }
    finally { setAuthLoading(false); }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut(); setAuthUser(null); setDbProfile(null); setRole('Mitglied'); showToast('Abgemeldet.');
  };

  const countdown = useMemo(() => {
    const diff = Math.max(0, new Date('2027-05-08T08:00:00+02:00').getTime() - Date.now());
    return { days: Math.floor(diff / 86400000), hours: Math.floor((diff % 86400000) / 3600000) };
  }, []);

  useEffect(() => { SoundEngine.volume = soundVol; SoundEngine.muted = soundMuted; }, [soundVol, soundMuted]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        darkMode, fontSize, timeFactor, soundVol, soundMuted, xp, coins, hearts, streak, weeklyXp, weekKey,
        role, maintenance, pulsSkin, unlockedSkins, completedChapters, errorBook, highscores, weeklyChecks,
        questProgress, abi, abiPoints, bundesland, hasAusbildung, hasDienst, hasPreis, wishUnis, announcement, questionReports
      }));
    } catch {}
  }, [darkMode, fontSize, timeFactor, soundVol, soundMuted, xp, coins, hearts, streak, weeklyXp, weekKey, role, maintenance, pulsSkin, unlockedSkins, completedChapters, errorBook, highscores, weeklyChecks, questProgress, abi, abiPoints, bundesland, hasAusbildung, hasDienst, hasPreis, wishUnis, announcement, questionReports]);

  const openLegal = useCallback((section) => {
    setLegalSection(section); setMoreTab('legal'); setActiveTab('mehr');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const recordError = useCallback((q, sel) => {
    setErrorBook((prev) => {
      if (prev.some((e) => e.stem === q.stem)) return prev;
      return [{
        id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        subtest: q.subtest || 'nat', subject: q.subject || 'Allgemein', topic: q.topic || 'Aufgabe',
        stem: q.stem, options: q.options, selectedWrong: sel, correctIndex: q.correctIndex,
        explanation: q.optionExplanations?.[q.correctIndex] || q.solutionSteps || 'Siehe Lösungsweg.',
        cause: 'Wissenslücke', stage: 0, nextReviewAt: Date.now()
      }, ...prev];
    });
  }, []);

  const reportQuestion = useCallback((q, note) => {
    setQuestionReports((prev) => [{
      id: `rep-${Date.now()}`, questionId: q.id, stem: q.stem, note: note || 'Fehler gemeldet',
      reporter: authUser?.email || 'Gast', createdAt: new Date().toLocaleString('de-DE'), resolved: false
    }, ...prev]);
    showToast('Meldung ans Admin-Panel gesendet. Danke!');
  }, [authUser, showToast]);

  const toggleWishUni = (name) => {
    setWishUnis((prev) => {
      if (prev.includes(name)) return prev.filter((u) => u !== name);
      if (prev.length >= 3) { showToast('Maximal 3 Wunsch-Unis möglich.'); return prev; }
      SoundEngine.ok(); showToast(`"${name}" gespeichert.`); return [...prev, name];
    });
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), xp, coins, completedChapters, errorBook, wishUnis }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `pulsnat-lernstand-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url);
    showToast('Lernstand exportiert.');
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return null;
    return {
      chaps: CHAPTERS_DB.filter((c) => c.title.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q)).slice(0, 5),
      unis: UNIS_36.filter((u) => u.name.toLowerCase().includes(q) || u.city.toLowerCase().includes(q)).slice(0, 5)
    };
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
            <button type="button" onClick={handleLogoSecretClick} className="mx-auto block focus:outline-none rounded-full p-1"><PulsMascot mood="neutral" skin={pulsSkin} size={84} className="mx-auto" /></button>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200">
              <span className="w-2 h-2 rounded-full bg-red-800 animate-pulse" /> Wartungsarbeiten aktiv
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">PulsNat befindet sich aktuell im Wartungsmodus</h1>
            <p className={`text-sm ${textMuted}`}>Unsere kostenlose TMSnat-Lernplattform wird gerade finalisiert.</p>
          </div>
        </div>
        {pinModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
            <div className={`max-w-sm w-full rounded-2xl border p-6 space-y-4 border-t-4 border-t-blue-700 ${bgCard}`}>
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-base flex items-center gap-2"><Lock className="w-4 h-4 text-blue-700" /> Admin-Zugang</h2>
                <button type="button" onClick={() => setPinModalOpen(false)}><X className="w-4 h-4" /></button>
              </div>
              <form onSubmit={handlePinSubmit} className="space-y-3">
                <input type="password" autoFocus value={pinInput} onChange={(e) => { setPinInput(e.target.value); setPinError(''); }} placeholder="Admin-PIN..." className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
                {pinError && <p className="text-xs font-bold text-red-700">{pinError}</p>}
                <button type="submit" className="w-full py-2.5 rounded-xl bg-red-800 text-white text-xs font-bold">Entsperren</button>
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
          <button type="button" onClick={lockMaintenanceView} className="px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold border border-white/25">Sperren</button>
        </div>
      )}
      {announcement && (
        <div className="bg-amber-500 text-slate-950 text-xs font-extrabold py-2 px-4 text-center flex items-center justify-center gap-2">
          <Megaphone className="w-4 h-4 shrink-0" /><span>{announcement}</span>
        </div>
      )}

      <header className={`sticky top-0 z-30 border-b ${darkMode ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-200'}`}>
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <button onClick={() => setActiveTab('start')} className="flex items-center gap-2 text-left">
            <PulsMascot mood="neutral" skin={pulsSkin} size={34} />
            <div className="leading-none">
              <div className="font-extrabold text-base">Puls<span className="text-red-800 dark:text-red-500">Nat</span></div>
              <div className={`text-[10px] font-semibold ${textMuted}`}>www.pulsnat.de</div>
            </div>
          </button>

          <div className="relative flex-1 max-w-xs min-w-[140px]">
            <Search className={`w-3.5 h-3.5 absolute left-3 top-2.5 ${textMuted}`} />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Kapitel oder Uni suchen..." className={`w-full pl-8 pr-7 py-1.5 rounded-lg border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
            {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-2 top-2"><X className="w-3.5 h-3.5" /></button>}
            {searchResults && (
              <div className={`absolute left-0 right-0 top-10 rounded-xl border p-3 shadow-xl z-50 space-y-2 text-xs ${bgCard}`}>
                {searchResults.chaps.map((c) => (
                  <button key={c.id} onClick={() => { setSelectedChapterId(c.id); setActiveTab('lehrbuch'); setSearchQuery(''); }} className="w-full text-left p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-slate-800 font-semibold block">
                    <span className="text-blue-700 font-bold">Lehrbuch:</span> {c.title}
                  </button>
                ))}
                {searchResults.unis.map((u) => (
                  <button key={u.name} onClick={() => { setActiveTab('kompass'); setSearchQuery(''); }} className="w-full text-left p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-slate-800 font-semibold block">
                    <span className="text-red-800 font-bold">Uni:</span> {u.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 relative">
            <button onClick={() => setLabToolOpen(true)} title="Labor-Tool" className={`p-2 rounded-lg border ${darkMode ? 'border-slate-700 bg-slate-800 text-blue-400' : 'border-slate-200 bg-blue-50 text-blue-800'}`}><Calculator className="w-4 h-4" /></button>
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-bold ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-red-50 border-red-200 text-red-900'}`}>
              <Heart className="w-3.5 h-3.5 text-red-700 fill-red-700" />
              {isStaff ? <InfinityIcon className="w-3.5 h-3.5" /> : <span>{hearts}/5</span>}
            </div>
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-bold ${darkMode ? 'bg-slate-800 border-slate-700 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
              <Coins className="w-3.5 h-3.5 text-amber-600" /><span>{coins}</span>
            </div>
            {authUser ? (
              <button onClick={handleLogout} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-bold">
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline max-w-[90px] truncate">{dbProfile?.username || 'Konto'}</span>
                {isAdmin && <span className="px-1 rounded bg-red-800 text-[10px]">ADMIN</span>}
                <LogOut className="w-3 h-3 opacity-80" />
              </button>
            ) : (
              <button onClick={() => { setAuthMode('login'); setAuthError(''); setAuthModalOpen(true); }} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-bold">
                <LogIn className="w-3.5 h-3.5" /><span>Anmelden</span>
              </button>
            )}
            <button onClick={() => setSettingsOpen((o) => !o)} className={`p-2 rounded-lg border ${settingsOpen ? 'bg-red-800 text-white border-red-800' : darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'}`}><Settings className="w-4 h-4" /></button>

            {settingsOpen && (
              <div className={`absolute right-0 top-11 w-72 rounded-xl border p-4 shadow-xl z-50 space-y-3 ${bgCard}`}>
                <div className="flex items-center justify-between"><span className="font-bold text-sm">Einstellungen</span><button onClick={() => setSettingsOpen(false)}><X className="w-4 h-4" /></button></div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-1.5">{darkMode ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />} Design</span>
                  <button onClick={() => setDarkMode((d) => !d)} className="px-3 py-1 rounded-lg bg-red-800 text-white font-bold">{darkMode ? 'Dunkel' : 'Hell'}</button>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1"><span className="flex items-center gap-1">{soundMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />} Audio</span><span>{soundVol}%</span></div>
                  <input type="range" min="0" max="200" step="10" value={soundVol} onChange={(e) => setSoundVol(Number(e.target.value))} className="w-full accent-red-800" />
                  <div className="flex justify-between mt-1">
                    <button onClick={() => setSoundMuted((m) => !m)} className="text-xs px-2 py-0.5 rounded border">{soundMuted ? 'Stumm' : 'Aktiv'}</button>
                    <button onClick={() => SoundEngine.win()} className="text-xs px-2 py-0.5 rounded bg-blue-700 text-white font-bold">Ton testen</button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {[{ id: 'normal', l: 'Normal' }, { id: 'large', l: 'Groß' }, { id: 'xlarge', l: 'Sehr Groß' }].map((f) => (
                    <button key={f.id} onClick={() => setFontSize(f.id)} className={`py-1 rounded text-xs font-bold border ${fontSize === f.id ? 'bg-red-800 text-white border-red-800' : ''}`}>{f.l}</button>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {[{ v: 1.0, l: '1x Zeit' }, { v: 1.25, l: '+25 %' }, { v: 1.5, l: '+50 %' }].map((t) => (
                    <button key={t.v} onClick={() => setTimeFactor(t.v)} className={`py-1 rounded text-xs font-bold border ${timeFactor === t.v ? 'bg-blue-700 text-white border-blue-700' : ''}`}>{t.l}</button>
                  ))}
                </div>
                <button onClick={exportJson} className="w-full py-2 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1.5"><Download className="w-3.5 h-3.5" /> Export (JSON)</button>
                <button onClick={() => { try { localStorage.removeItem(STORAGE_KEY); } catch {} setXp(120); setCoins(95); setHearts(5); setCompletedChapters([]); setErrorBook([]); showToast('Zurückgesetzt.'); }} className="w-full py-2 rounded-lg border border-red-300 text-red-800 text-xs font-bold flex items-center justify-center gap-1.5"><RotateCcw className="w-3.5 h-3.5" /> Zurücksetzen</button>
              </div>
            )}
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 pb-2">
          <nav className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {[{ id: 'start', label: 'Start' }, { id: 'lehrbuch', label: 'Lehrbuch' }, { id: 'practice', label: 'Üben' }, { id: 'kompass', label: 'NC-Kompass' }, { id: 'uniweg', label: 'Uni-Weg' }, { id: 'mehr', label: 'Mehr' }].map((t) => (
              <button key={t.id} onClick={() => setActiveTab(t.id)} className={`py-2 px-2 rounded-lg text-xs font-bold text-center ${activeTab === t.id ? 'bg-red-800 text-white' : darkMode ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-800'}`}>{t.label}</button>
            ))}
          </nav>
        </div>
      </header>

      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className={`max-w-md w-full rounded-2xl border p-6 space-y-4 border-t-4 border-t-red-800 ${bgCard}`}>
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-base">{authMode === 'login' ? 'Anmelden' : 'Registrieren'}</h2>
              <button onClick={() => setAuthModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" onClick={() => setAuthMode('login')} className={`py-2 rounded-xl text-xs font-bold border ${authMode === 'login' ? 'bg-red-800 text-white border-red-800' : ''}`}>Anmelden</button>
              <button type="button" onClick={() => setAuthMode('register')} className={`py-2 rounded-xl text-xs font-bold border ${authMode === 'register' ? 'bg-blue-700 text-white border-blue-700' : ''}`}>Registrieren</button>
            </div>
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'register' && <input type="text" required value={authUsername} onChange={(e) => setAuthUsername(e.target.value)} placeholder="Anzeigename..." className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />}
              <input type="email" required value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="E-Mail..." className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
              <input type="password" required minLength={6} value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} placeholder="Passwort..." className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
              {authError && <p className="text-xs font-bold text-red-700">{authError}</p>}
              <button type="submit" disabled={authLoading} className="w-full py-2.5 rounded-xl bg-red-800 text-white text-xs font-bold">{authLoading ? 'Bitte warten...' : authMode === 'login' ? 'Einloggen' : 'Konto anlegen'}</button>
            </form>
          </div>
        </div>
      )}

      {labToolOpen && <LabToolModal onClose={() => setLabToolOpen(false)} bgCard={bgCard} darkMode={darkMode} textMuted={textMuted} />}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {activeTab === 'start' && (
          <div className="space-y-6">
            <section className={`rounded-2xl border p-6 border-l-4 border-l-red-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${bgCard}`}>
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200"><ShieldCheck className="w-3.5 h-3.5" /> 100 % kostenlos · TMSnat-Vorbereitung</div>
                <h1 className="text-2xl sm:text-3xl font-extrabold">PulsNat – Dein Trainingsportal für den TMSnat.</h1>
                <p className={`max-w-2xl ${textMuted}`}>14 Lehrbuch-Kapitel mit Vektorgrafiken, Ernstfall-Simulator, spielbare Mini-Games, Blitz-Memo, NC-Kompass, Labor-Tool und KI-Coach Puls.</p>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setActiveTab('lehrbuch')} className="px-4 py-2.5 rounded-xl bg-red-800 text-white font-bold text-xs flex items-center gap-1.5"><BookOpen className="w-4 h-4" /> Lehrbuch</button>
                  <button onClick={() => setActiveTab('practice')} className="px-4 py-2.5 rounded-xl bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5"><Zap className="w-4 h-4" /> Üben & Ernstfall</button>
                  <button onClick={() => { setMoreTab('games'); setActiveTab('mehr'); }} className="px-4 py-2.5 rounded-xl border font-bold text-xs flex items-center gap-1.5"><Gamepad2 className="w-4 h-4 text-red-700" /> Mini-Games</button>
                  <button onClick={() => setLabToolOpen(true)} className="px-4 py-2.5 rounded-xl border font-bold text-xs flex items-center gap-1.5"><Calculator className="w-4 h-4 text-blue-700" /> Labor-Tool</button>
                </div>
              </div>
              <PulsMascot mood="happy" skin={pulsSkin} size={84} className="self-center" />
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className={`lg:col-span-2 rounded-2xl border p-5 space-y-4 ${bgCard}`}>
                <EkgProgressChart xp={xp} streak={streak} darkMode={darkMode} />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <span>Stufe: <strong className="text-red-800 dark:text-red-400">{career.current.title}</strong> ({xp} XP · Woche: {weeklyXp} XP)</span>
                  <span className={textMuted}>Lehrbuch: {completedChapters.length}/{CHAPTERS_DB.length}</span>
                </div>
                <div className={`w-full h-2.5 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-200'}`}><div className="h-full bg-red-800" style={{ width: `${career.pct}%` }} /></div>
              </div>
              <div className={`rounded-2xl border p-5 flex flex-col justify-between ${bgCard}`}>
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-blue-700 text-sm mb-1"><Clock className="w-4 h-4" /> TMSnat 2027</div>
                  <div className="grid grid-cols-2 gap-2 text-center my-3">
                    <div className={`p-3 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}><div className="text-2xl font-extrabold">{countdown.days}</div><div className={`text-xs ${textMuted}`}>Tage</div></div>
                    <div className={`p-3 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}><div className="text-2xl font-extrabold">{countdown.hours}</div><div className={`text-xs ${textMuted}`}>Stunden</div></div>
                  </div>
                </div>
                <button onClick={() => { setMoreTab('coach'); setActiveTab('mehr'); }} className="w-full py-2 rounded-xl bg-blue-700 text-white text-xs font-bold">KI-Coach Puls fragen</button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className={`rounded-2xl border p-5 space-y-3 ${bgCard}`}>
                <h2 className="font-extrabold text-base flex items-center gap-1.5"><Target className="w-4 h-4 text-red-800" /> Tages-Quests</h2>
                {[
                  { id: 'q1', label: '3 Übungsaufgaben lösen', cur: questProgress.solved || 0, goal: 3, reward: 25 },
                  { id: 'q2', label: '1 Mini-Game Runde spielen', cur: questProgress.games || 0, goal: 1, reward: 20 },
                  { id: 'q3', label: '5 Blitz-Memo Karten lernen', cur: questProgress.cards || 0, goal: 5, reward: 25 }
                ].map((q) => {
                  const done = q.cur >= q.goal;
                  const claimed = Boolean(questProgress.claimed?.[q.id]);
                  return (
                    <div key={q.id} className={`p-3 rounded-xl border flex items-center justify-between gap-2 text-xs ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                      <div><div className="font-bold">{q.label}</div><div className={textMuted}>{Math.min(q.cur, q.goal)} / {q.goal}</div></div>
                      {claimed ? <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold">Eingelöst ✓</span>
                        : done ? <button onClick={() => { addXpAndCoins(q.reward, 30); SoundEngine.win(); setQuestProgress((p) => ({ ...p, claimed: { ...p.claimed, [q.id]: true } })); showToast(`+${q.reward} Coins, +30 XP!`); }} className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-extrabold">+{q.reward} Coins</button>
                        : <span className={`font-bold ${textMuted}`}>+{q.reward} Coins</span>}
                    </div>
                  );
                })}
              </div>
              <div className={`rounded-2xl border p-5 space-y-3 ${bgCard}`}>
                <h2 className="font-extrabold text-base flex items-center gap-1.5"><Brain className="w-4 h-4 text-blue-700" /> Kompetenz-Radar</h2>
                {SUBTESTS.slice(0, 5).map((st) => {
                  const chaps = CHAPTERS_DB.filter((c) => c.subtest === st.id);
                  const done = chaps.filter((c) => completedChapters.includes(c.id)).length;
                  const errs = errorBook.filter((e) => e.subtest === st.id && e.stage < 3).length;
                  const pct = Math.min(100, Math.max(12, Math.round((done / Math.max(1, chaps.length)) * 80) + 20 - errs * 8));
                  return (
                    <div key={st.id} className="space-y-1 text-xs">
                      <div className="flex justify-between font-bold"><span>{st.name}</span><span className={errs > 0 ? 'text-red-700' : 'text-emerald-700'}>{pct} %</span></div>
                      <div className={`w-full h-2 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-200'}`}><div className="h-full bg-blue-700" style={{ width: `${pct}%` }} /></div>
                    </div>
                  );
                })}
              </div>
            </div>

            <section className={`rounded-2xl border p-5 space-y-3 ${bgCard}`}>
              <h2 className="font-extrabold text-base">Sofort-Probeaufgabe (Physik · Hagen-Poiseuille)</h2>
              <p className="font-semibold text-sm">Halbiert sich der Innenradius eines Blutgefäßes, um welchen Faktor steigt der Strömungswiderstand?</p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {['Faktor 2', 'Faktor 4', 'Faktor 8', 'Faktor 16', 'Faktor 32'].map((opt, idx) => (
                  <button key={opt} onClick={() => { setProbeAns(idx); if (idx === 3) { SoundEngine.ok(); addXpAndCoins(5, 10); } else SoundEngine.err(); }} className={`p-2.5 rounded-xl border-2 text-xs font-bold ${probeAns === null ? (darkMode ? 'border-slate-700' : 'border-slate-200') : idx === 3 ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40' : probeAns === idx ? 'border-red-600 bg-red-50' : 'opacity-50'}`}>{opt}</button>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'lehrbuch' && (
          <LehrbuchView
            selectedChapterId={selectedChapterId} setSelectedChapterId={setSelectedChapterId} completedChapters={completedChapters}
            onMarkComplete={(id) => { if (!completedChapters.includes(id)) { setCompletedChapters((p) => [...p, id]); addXpAndCoins(15, 25); SoundEngine.win(); showToast(`Kapitel ${id} abgeschlossen!`); } }}
            onStartQuiz={(subtestId) => {
              setPracticeSubTab('subtests'); setActiveTab('practice');
              const qs = QUESTIONS_DB.filter((q) => q.subtest === subtestId);
              setSession({ subtest: subtestId, mode: 'learn', questions: qs.length ? qs : QUESTIONS_DB.slice(0, 3), idx: 0, answers: {}, confirmed: {}, struck: {}, flagged: {}, isRetry: false, finished: false, timeLeft: 0, startedAt: Date.now() });
            }}
            bgCard={bgCard} darkMode={darkMode} textMuted={textMuted}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeAndTrainerView
            practiceSubTab={practiceSubTab} setPracticeSubTab={setPracticeSubTab} session={session} setSession={setSession}
            timeFactor={timeFactor} isStaff={isStaff} hearts={hearts} setHearts={setHearts}
            onReward={(c, x) => { addXpAndCoins(c, x); setQuestProgress((p) => ({ ...p, solved: (p.solved || 0) + 1 })); }}
            onRecordError={recordError} onReportQuestion={reportQuestion}
            bgCard={bgCard} darkMode={darkMode} textMuted={textMuted} showToast={showToast}
          />
        )}

        {activeTab === 'kompass' && (
          <NCKompassView
            abi={abi} setAbi={setAbi} abiPoints={abiPoints} setAbiPoints={setAbiPoints} bundesland={bundesland} setBundesland={setBundesland}
            hasAusbildung={hasAusbildung} setHasAusbildung={setHasAusbildung} hasDienst={hasDienst} setHasDienst={setHasDienst} hasPreis={hasPreis} setHasPreis={setHasPreis}
            wishUnis={wishUnis} toggleWishUni={toggleWishUni} onOpenUniWeg={() => setActiveTab('uniweg')}
            bgCard={bgCard} darkMode={darkMode} textMuted={textMuted}
          />
        )}

        {activeTab === 'uniweg' && (
          <MeinUniWegView
            wishUnis={wishUnis} profile={{ abi, abiPoints, bundesland, hasAusbildung, hasDienst, hasPreis }} xp={xp}
            completedChapters={completedChapters} errorBook={errorBook} highscores={highscores}
            weeklyChecks={weeklyChecks} setWeeklyChecks={setWeeklyChecks} onOpenKompass={() => setActiveTab('kompass')}
            bgCard={bgCard} textMuted={textMuted}
          />
        )}

        {activeTab === 'mehr' && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'ranking', label: 'Wochen-Ranking', icon: Trophy },
                { id: 'fehlerheft', label: `Fehlerheft (${errorBook.filter((e) => e.stage < 3).length})`, icon: BookMarked },
                { id: 'memo', label: 'Blitz-Memo', icon: Layers },
                { id: 'games', label: 'Spiele', icon: Gamepad2 },
                { id: 'coach', label: 'KI-Coach Puls', icon: MessageSquare },
                { id: 'rewards', label: 'Belohnungen', icon: Gift },
                { id: 'legal', label: 'Rechtliches', icon: ShieldCheck },
                { id: 'admin', label: 'Admin', icon: Shield }
              ].map((st) => {
                const Icon = st.icon;
                return (
                  <button key={st.id} onClick={() => setMoreTab(st.id)} className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${moreTab === st.id ? 'bg-blue-700 text-white border-blue-700' : darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                    <Icon className="w-3.5 h-3.5" /> {st.label}
                  </button>
                );
              })}
            </div>

            {moreTab === 'ranking' && <WeeklyRankingView weeklyRanking={weeklyRanking} loading={rankingLoading} currentUser={authUser} weeklyXp={weeklyXp} weekKey={weekKey} onRefresh={() => fetchWeeklyRanking(authUser, dbProfile)} onOpenAuth={() => { setAuthMode('register'); setAuthModalOpen(true); }} bgCard={bgCard} darkMode={darkMode} textMuted={textMuted} />}
            {moreTab === 'fehlerheft' && <ErrorBookView errorBook={errorBook} setErrorBook={setErrorBook} onReward={addXpAndCoins} bgCard={bgCard} darkMode={darkMode} textMuted={textMuted} showToast={showToast} />}
            {moreTab === 'memo' && <BlitzMemoView errorBook={errorBook} onCardReviewed={() => { addXpAndCoins(3, 5); setQuestProgress((p) => ({ ...p, cards: (p.cards || 0) + 1 })); }} bgCard={bgCard} darkMode={darkMode} textMuted={textMuted} />}
            {moreTab === 'games' && <GamesHub onDeltaCoins={(d) => addXpAndCoins(d, 0)} onDeltaXp={(x) => { addXpAndCoins(0, x); setQuestProgress((p) => ({ ...p, games: (p.games || 0) + 1 })); }} highscores={highscores} setHighscores={setHighscores} onRecordError={recordError} bgCard={bgCard} darkMode={darkMode} textMuted={textMuted} showToast={showToast} />}
            {moreTab === 'coach' && <PulsCoachView isExamRunning={isExamRunning} errorBook={errorBook} targetUni={wishUnis.join(', ') || 'Universität Heidelberg'} careerTitle={career.current.title} xp={xp} completedChapters={completedChapters} bgCard={bgCard} darkMode={darkMode} textMuted={textMuted} />}
            {moreTab === 'legal' && <LegalView section={legalSection} setSection={setLegalSection} bgCard={bgCard} darkMode={darkMode} textMuted={textMuted} />}
            {moreTab === 'rewards' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${bgCard}`}>
                  <div><Heart className="w-7 h-7 text-red-700 fill-red-700 mb-2" /><h2 className="font-extrabold text-base">Volle Herzen (5/5)</h2></div>
                  <button onClick={() => { if (coins < 40) { showToast('40 Coins benötigt.'); return; } addXpAndCoins(-40, 0); setHearts(5); SoundEngine.win(); showToast('Herzen aufgefüllt!'); }} className="w-full py-2.5 rounded-xl bg-red-800 text-white font-bold text-xs">Einlösen (40 Coins)</button>
                </div>
                {['clinic', 'night'].map((sk) => {
                  const owned = unlockedSkins.includes(sk);
                  return (
                    <div key={sk} className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${bgCard}`}>
                      <div className="flex justify-between items-start"><h2 className="font-extrabold text-base">Skin: {PULS_SKINS[sk].name}</h2><PulsMascot mood="happy" skin={sk} size={48} /></div>
                      <button onClick={() => { if (owned) { setPulsSkin(pulsSkin === sk ? 'classic' : sk); return; } if (coins < 80) { showToast('80 Coins benötigt.'); return; } addXpAndCoins(-80, 0); setUnlockedSkins((s) => [...s, sk]); setPulsSkin(sk); SoundEngine.win(); }} className="w-full py-2.5 rounded-xl bg-blue-700 text-white font-bold text-xs">{owned ? (pulsSkin === sk ? 'Aktiv' : 'Aktivieren') : 'Freischalten (80 Coins)'}</button>
                    </div>
                  );
                })}
              </div>
            )}
            {moreTab === 'admin' && <AdminPanelView isAdmin={isAdmin} isModerator={isModerator} maintenance={maintenance} setMaintenance={setMaintenance} allUsers={allUsers} usersLoading={usersLoading} onRefreshUsers={fetchAllUsers} authUser={authUser} onOpenAuth={() => { setAuthMode('login'); setAuthModalOpen(true); }} announcement={announcement} setAnnouncement={setAnnouncement} questionReports={questionReports} setQuestionReports={setQuestionReports} bgCard={bgCard} darkMode={darkMode} textMuted={textMuted} showToast={showToast} />}
          </div>
        )}
      </main>

      <footer className={`border-t py-6 px-4 text-xs ${darkMode ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-600'}`}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div><strong className={darkMode ? 'text-slate-100' : 'text-slate-900'}>PulsNat – 100 % kostenlos & werbefrei</strong> · www.pulsnat.de</div>
          <nav className="flex gap-3 font-bold">
            <button onClick={() => openLegal('impressum')} className="underline">Impressum</button>
            <button onClick={() => openLegal('datenschutz')} className="underline">Datenschutz</button>
            <button onClick={() => openLegal('unabhaengigkeit')} className="underline">Unabhängigkeit</button>
          </nav>
        </div>
      </footer>

      {toastMsg && <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-lg border-l-4 border-l-blue-600">{toastMsg}</div>}
    </div>
  );
}

// ============================================================================
// 6. LABOR-TOOL, RANKING & ADMIN-PANEL
// ============================================================================
function LabToolModal({ onClose, bgCard, darkMode, textMuted }) {
  const [tab, setTab] = useState('dilute');
  const [c1, setC1] = useState(40), [v1, setV1] = useState(20), [c2, setC2] = useState(10);
  const [n0, setN0] = useState(400), [tHalf, setTHalf] = useState(4), [tTotal, setTTotal] = useState(12);
  const [unitVal, setUnitVal] = useState(2.5), [unitFrom, setUnitFrom] = useState('mg');
  const v2 = c2 > 0 ? (c1 * v1) / c2 : 0;
  const hwzN = tHalf > 0 ? tTotal / tHalf : 0;
  const factors = { kg: 1e3, g: 1, mg: 1e-3, ug: 1e-6, ng: 1e-9 };
  const inGrams = unitVal * (factors[unitFrom] || 1);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
      <div className={`max-w-lg w-full rounded-2xl border p-6 space-y-4 border-t-4 border-t-blue-700 ${bgCard}`}>
        <div className="flex justify-between items-center"><h2 className="font-extrabold text-base flex items-center gap-2"><Calculator className="w-4 h-4 text-blue-700" /> Labor-Tool</h2><button onClick={onClose}><X className="w-4 h-4" /></button></div>
        <div className="grid grid-cols-3 gap-1.5 text-xs">
          {[{ id: 'dilute', l: 'Verdünnung' }, { id: 'hwz', l: 'Halbwertszeit' }, { id: 'units', l: 'SI-Einheiten' }].map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`py-2 rounded-xl font-bold border ${tab === t.id ? 'bg-blue-700 text-white border-blue-700' : ''}`}>{t.l}</button>
          ))}
        </div>
        {tab === 'dilute' && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-3 gap-2">
              <label className="font-bold">c1 (%)<input type="number" value={c1} onChange={(e) => setC1(Number(e.target.value))} className={`w-full p-2 rounded-lg border ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`} /></label>
              <label className="font-bold">V1 (mL)<input type="number" value={v1} onChange={(e) => setV1(Number(e.target.value))} className={`w-full p-2 rounded-lg border ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`} /></label>
              <label className="font-bold">c2 (%)<input type="number" value={c2} onChange={(e) => setC2(Number(e.target.value))} className={`w-full p-2 rounded-lg border ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`} /></label>
            </div>
            <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-blue-50'}`}>
              <div><strong>Endvolumen V2:</strong> {v2.toFixed(1)} mL</div>
              <div><strong>Wasserzugabe:</strong> <span className="text-red-800 dark:text-red-400 font-extrabold">{Math.max(0, v2 - v1).toFixed(1)} mL</span></div>
            </div>
          </div>
        )}
        {tab === 'hwz' && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-3 gap-2">
              <label className="font-bold">Start N0<input type="number" value={n0} onChange={(e) => setN0(Number(e.target.value))} className={`w-full p-2 rounded-lg border ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`} /></label>
              <label className="font-bold">t1/2 (h)<input type="number" value={tHalf} onChange={(e) => setTHalf(Number(e.target.value))} className={`w-full p-2 rounded-lg border ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`} /></label>
              <label className="font-bold">Zeit t (h)<input type="number" value={tTotal} onChange={(e) => setTTotal(Number(e.target.value))} className={`w-full p-2 rounded-lg border ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`} /></label>
            </div>
            <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-blue-50'}`}>
              <div><strong>Restmenge:</strong> <span className="text-red-800 dark:text-red-400 font-extrabold">{(n0 * Math.pow(0.5, hwzN)).toFixed(2)} mg</span> ({hwzN.toFixed(1)} HWZ)</div>
            </div>
          </div>
        )}
        {tab === 'units' && (
          <div className="space-y-3 text-xs">
            <div className="flex gap-2">
              <input type="number" value={unitVal} onChange={(e) => setUnitVal(Number(e.target.value))} className={`flex-1 p-2 rounded-lg border ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`} />
              <select value={unitFrom} onChange={(e) => setUnitFrom(e.target.value)} className={`p-2 rounded-lg border font-bold ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`}>
                {Object.keys(factors).map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(factors).map(([u, f]) => <div key={u} className={`p-2 rounded-lg border font-mono ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50'}`}><strong>{u}:</strong> {(inGrams / f).toLocaleString('de-DE', { maximumFractionDigits: 6 })}</div>)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function WeeklyRankingView({ weeklyRanking, loading, currentUser, weeklyXp, weekKey, onRefresh, onOpenAuth, bgCard, darkMode, textMuted }) {
  return (
    <div className="space-y-4">
      <div className={`rounded-2xl border p-6 border-t-4 border-t-amber-500 flex flex-wrap items-center justify-between gap-4 ${bgCard}`}>
        <div><h1 className="text-xl font-extrabold flex items-center gap-2"><Trophy className="w-5 h-5 text-amber-500" /> Wochen-Ranking ({weekKey})</h1><p className={`text-xs ${textMuted}`}>Platz 1 erhält automatisch +150 Extra-Coins!</p></div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 text-xs font-extrabold">Deine Woche: {weeklyXp} XP</span>
          <button onClick={onRefresh} className="px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1"><RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Laden</button>
        </div>
      </div>
      {!currentUser && <div className={`rounded-2xl border p-4 flex justify-between items-center ${bgCard}`}><span className="text-xs font-bold">Melde dich an, um im Ranking zu erscheinen.</span><button onClick={onOpenAuth} className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold">Teilnehmen</button></div>}
      <div className={`rounded-2xl border overflow-hidden divide-y divide-slate-200 dark:divide-slate-800 ${bgCard}`}>
        {weeklyRanking.length === 0 ? <div className={`p-8 text-center text-xs ${textMuted}`}>Noch keine Einträge.</div> : weeklyRanking.map((row, idx) => (
          <div key={row.id} className={`px-5 py-3 flex items-center justify-between text-xs ${currentUser && row.id === currentUser.id ? 'bg-blue-50/70 dark:bg-blue-950/30 font-extrabold' : ''}`}>
            <div className="flex items-center gap-3">
              <span className={`w-7 h-7 rounded-full flex items-center justify-center font-extrabold ${idx === 0 ? 'bg-amber-400 text-slate-950' : idx === 1 ? 'bg-slate-300 text-slate-900' : idx === 2 ? 'bg-amber-700 text-white' : darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>{idx + 1}</span>
              <div>
                <div className="flex items-center gap-1.5"><span>{row.username || row.email?.split('@')[0]}</span>{row.role === 'admin' && <span className="px-1.5 py-0.5 rounded bg-red-800 text-white text-[10px]">ADMIN</span>}</div>
                <div className={`text-[11px] ${textMuted}`}>Gesamt: {row.xp ?? 0} XP</div>
              </div>
            </div>
            <div className="font-extrabold text-red-800 dark:text-red-400">{row.weekly_xp ?? 0} XP</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminPanelView({ isAdmin, isModerator, maintenance, setMaintenance, allUsers, usersLoading, onRefreshUsers, authUser, onOpenAuth, announcement, setAnnouncement, questionReports, setQuestionReports, bgCard, darkMode, textMuted, showToast }) {
  const [bannerDraft, setBannerDraft] = useState(announcement || '');
  const updateUserRole = async (userId, newRole) => {
    if (!isAdmin) return;
    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', userId);
    if (error) showToast('Fehler beim Ändern.'); else { SoundEngine.ok(); showToast(`Rolle: ${newRole}`); onRefreshUsers(); }
  };
  const adjustCoins = async (userId, cur, delta) => {
    const { error } = await supabase.from('profiles').update({ coins: Math.max(0, (cur ?? 0) + delta) }).eq('id', userId);
    if (!error) { SoundEngine.coin(); showToast('+50 Coins gutgeschrieben.'); onRefreshUsers(); }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={`rounded-2xl border p-5 flex items-center justify-between ${bgCard}`}>
          <div><h2 className="font-bold text-base">Lokaler Wartungsmodus</h2><p className={`text-xs ${textMuted}`}>Sperrt Mitglieder-Ansicht.</p></div>
          <button onClick={() => setMaintenance((m) => !m)} className={`w-14 h-7 rounded-full p-1 ${maintenance ? 'bg-red-800' : 'bg-slate-300 dark:bg-slate-700'}`}><div className={`w-5 h-5 rounded-full bg-white transition-transform ${maintenance ? 'translate-x-7' : ''}`} /></button>
        </div>
        <div className={`rounded-2xl border p-5 space-y-2 ${bgCard}`}>
          <h2 className="font-bold text-base flex items-center gap-1.5"><Shield className="w-4 h-4 text-red-800" /> Admin-Status</h2>
          {authUser ? <p className={`text-xs ${textMuted}`}>Angemeldet als <strong>{authUser.email}</strong> · Berechtigung: <strong className="text-red-800 dark:text-red-400">{isAdmin ? 'Admin' : isModerator ? 'Moderator' : 'Mitglied'}</strong></p>
            : <button onClick={onOpenAuth} className="px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-bold">Anmelden</button>}
        </div>
      </div>

      {isModerator && (
        <>
          <div className={`rounded-2xl border p-5 space-y-3 ${bgCard}`}>
            <h2 className="font-extrabold text-sm flex items-center gap-2"><Megaphone className="w-4 h-4 text-amber-500" /> Ankündigungs-Banner</h2>
            <div className="flex gap-2">
              <input value={bannerDraft} onChange={(e) => setBannerDraft(e.target.value)} placeholder="Banner-Text (leer = aus)..." className={`flex-1 px-3 py-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`} />
              <button onClick={() => { setAnnouncement(bannerDraft.trim()); showToast('Banner gespeichert.'); }} className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold">Speichern</button>
            </div>
          </div>
          <div className={`rounded-2xl border p-5 space-y-4 ${bgCard}`}>
            <div className="flex justify-between items-center">
              <h2 className="font-extrabold text-base flex items-center gap-2"><Users className="w-4 h-4 text-blue-700" /> Nutzerverwaltung ({allUsers.length})</h2>
              <button onClick={onRefreshUsers} className="px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1"><RefreshCw className={`w-3.5 h-3.5 ${usersLoading ? 'animate-spin' : ''}`} /> Laden</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead><tr className="border-b border-slate-200 dark:border-slate-800"><th className="py-2">Nutzer</th><th className="py-2">Rolle</th><th className="py-2">XP</th><th className="py-2">Coins</th><th className="py-2 text-right">Aktion</th></tr></thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {allUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2 font-bold">{u.username || 'Ohne Namen'}<div className={`text-[11px] font-normal ${textMuted}`}>{u.email}</div></td>
                      <td className="py-2">
                        {isAdmin ? (
                          <select value={u.role || 'user'} onChange={(e) => updateUserRole(u.id, e.target.value)} className={`px-2 py-1 rounded border text-xs font-bold ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`}>
                            <option value="user">user</option><option value="moderator">moderator</option><option value="admin">admin</option>
                          </select>
                        ) : u.role}
                      </td>
                      <td className="py-2">{u.xp ?? 0}</td>
                      <td className="py-2 font-bold text-amber-600">{u.coins ?? 0}</td>
                      <td className="py-2 text-right"><button onClick={() => adjustCoins(u.id, u.coins, 50)} className="px-2 py-1 rounded bg-blue-700 text-white font-bold">+50 Coins</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className={`rounded-2xl border p-5 space-y-3 ${bgCard}`}>
            <h2 className="font-extrabold text-sm flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-red-700" /> Gemeldete Aufgaben ({questionReports.filter((r) => !r.resolved).length} offen)</h2>
            {questionReports.length === 0 ? <p className={`text-xs ${textMuted}`}>Keine Meldungen.</p> : questionReports.map((r) => (
              <div key={r.id} className={`p-3 rounded-xl border text-xs flex justify-between items-start gap-2 ${r.resolved ? 'opacity-50' : ''}`}>
                <div><div className="font-bold">{r.stem.slice(0, 80)}...</div><div className={textMuted}>{r.reporter} · {r.createdAt}</div></div>
                <button onClick={() => setQuestionReports((p) => p.map((x) => (x.id === r.id ? { ...x, resolved: !x.resolved } : x)))} className="px-2.5 py-1 rounded bg-emerald-700 text-white font-bold">{r.resolved ? 'Erledigt ✓' : 'Abhaken'}</button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ============================================================================
// 7. LEHRBUCH, ÜBEN, NC-KOMPASS, FEHLERHEFT, BLITZ-MEMO, SPIELE & COACH
// ============================================================================
function LehrbuchView({ selectedChapterId, setSelectedChapterId, completedChapters, onMarkComplete, onStartQuiz, bgCard, darkMode, textMuted }) {
  const chapter = CHAPTERS_DB.find((c) => c.id === selectedChapterId) || CHAPTERS_DB[0];
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  useEffect(() => { setCardIdx(0); setFlipped(false); }, [selectedChapterId]);
  const card = chapter.flashcards[cardIdx] || chapter.flashcards[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <aside className={`rounded-2xl border p-4 space-y-1 h-fit max-h-[540px] overflow-y-auto ${bgCard}`}>
        <div className="font-extrabold text-sm mb-2 flex items-center gap-1.5"><Layers className="w-4 h-4 text-blue-700" /> 14 Kapitel</div>
        {CHAPTERS_DB.map((c) => (
          <button key={c.id} onClick={() => setSelectedChapterId(c.id)} className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between gap-2 ${c.id === chapter.id ? 'bg-red-800 text-white' : darkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}>
            <span className="truncate">{c.title}</span>{completedChapters.includes(c.id) && <Check className="w-3.5 h-3.5 shrink-0" />}
          </button>
        ))}
      </aside>
      <article className={`lg:col-span-3 rounded-2xl border p-6 space-y-5 ${bgCard}`}>
        <div className="flex flex-wrap justify-between gap-3 border-b pb-4 border-slate-200 dark:border-slate-800">
          <div><div className="text-xs font-bold text-blue-700">{chapter.chapterTitle}</div><h1 className="text-xl font-extrabold">{chapter.title}</h1></div>
          <div className="flex gap-2">
            <button onClick={() => onMarkComplete(chapter.id)} className="px-3.5 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold">{completedChapters.includes(chapter.id) ? 'Gelernt ✓' : 'Als gelernt markieren'}</button>
            <button onClick={() => onStartQuiz(chapter.subtest)} className="px-3.5 py-2 rounded-xl bg-red-800 text-white text-xs font-bold">Kapitel-Quiz</button>
          </div>
        </div>
        <div className={`p-4 rounded-xl border-l-4 border-l-red-800 text-sm ${darkMode ? 'bg-slate-950' : 'bg-red-50/50'}`}>{chapter.intro}</div>
        <p className={`text-sm ${textMuted}`}>{chapter.simple}</p>
        <figure className="space-y-1"><ChapterIllustration chapterId={chapter.id} ariaLabel={chapter.svgAria} darkMode={darkMode} /><figcaption className={`text-xs text-center ${textMuted}`}>{chapter.svgCaption}</figcaption></figure>
        <ol className="list-decimal pl-5 space-y-1.5 text-sm">{chapter.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className={`p-4 rounded-xl border ${darkMode ? 'bg-blue-950/30 border-blue-900' : 'bg-blue-50 border-blue-200'}`}><strong>Eselsbrücke:</strong> {chapter.mnemonic}</div>
          <div className={`p-4 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50'}`}><strong>Zusammenfassung:</strong> {chapter.summary}</div>
        </div>
        <div className={`p-4 rounded-2xl border-2 border-blue-700/40 space-y-3 ${darkMode ? 'bg-slate-950' : 'bg-blue-50/30'}`}>
          <button onClick={() => setFlipped((f) => !f)} className={`w-full p-5 rounded-xl border text-center font-bold text-sm min-h-[90px] flex items-center justify-center ${bgCard}`}>
            {flipped ? <span className="text-emerald-700 dark:text-emerald-400">{card.a}</span> : card.q}
          </button>
          <div className="flex justify-between text-xs"><button onClick={() => { setFlipped(false); setCardIdx((i) => (i - 1 + chapter.flashcards.length) % chapter.flashcards.length); }} className="px-3 py-1 rounded border font-bold">Zurück</button><button onClick={() => { setFlipped(false); setCardIdx((i) => (i + 1) % chapter.flashcards.length); }} className="px-3 py-1 rounded bg-blue-700 text-white font-bold">Nächste Karte</button></div>
        </div>
      </article>
    </div>
  );
}

function PracticeAndTrainerView({ practiceSubTab, setPracticeSubTab, session, setSession, timeFactor, isStaff, hearts, setHearts, onReward, onRecordError, onReportQuestion, bgCard, darkMode, textMuted, showToast }) {
  const [mode, setMode] = useState('learn');
  const [hlMap, setHlMap] = useState({});
  const [faktenMem, setFaktenMem] = useState(null);
  const [genType, setGenType] = useState('math');
  const [genQ, setGenQ] = useState(() => generateMathTrainerQuestion(1));
  const [genSel, setGenSel] = useState(null);
  const [genChecked, setGenChecked] = useState(false);

  const startSubtest = (subId) => {
    if (!isStaff && hearts <= 0) { showToast('Keine Herzen mehr.'); return; }
    if (subId === 'fakten') { setFaktenMem({ profiles: generateMemoryProfiles(5) }); setSession(null); return; }
    const qs = QUESTIONS_DB.filter((q) => q.subtest === subId);
    const list = subId === 'quanti' ? [...qs, generateMathTrainerQuestion(2), generateMathTrainerQuestion(3)] : qs.length ? qs : QUESTIONS_DB.slice(0, 4);
    setSession({ subtest: subId, mode, questions: list, idx: 0, answers: {}, confirmed: {}, struck: {}, isRetry: false, finished: false, startedAt: Date.now(), timeLeft: Math.round((mode === 'blitz' ? 300 : list.length * 90) * timeFactor) });
  };

  const startErnstfall = () => {
    const mix = [...QUESTIONS_DB.slice(0, 8), generateMathTrainerQuestion(11), generateChartTrainerQuestion(12)];
    setSession({ subtest: 'ernstfall', mode: 'exam', questions: mix, idx: 0, answers: {}, confirmed: {}, struck: {}, isRetry: false, finished: false, startedAt: Date.now(), timeLeft: Math.round(mix.length * 75 * timeFactor) });
  };

  useEffect(() => {
    if (!session || session.finished || session.mode === 'learn') return;
    const id = setInterval(() => setSession((p) => (p && !p.finished ? (p.timeLeft <= 1 ? { ...p, timeLeft: 0, finished: true, endedAt: Date.now() } : { ...p, timeLeft: p.timeLeft - 1 }) : p)), 1000);
    return () => clearInterval(id);
  }, [session?.finished, session?.mode, setSession]);

  const letters = ['A', 'B', 'C', 'D', 'E'];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setPracticeSubTab('subtests')} className={`px-4 py-2 rounded-xl text-xs font-bold border ${practiceSubTab === 'subtests' ? 'bg-red-800 text-white border-red-800' : ''}`}>7 Untertests</button>
          <button onClick={() => setPracticeSubTab('trainer')} className={`px-4 py-2 rounded-xl text-xs font-bold border ${practiceSubTab === 'trainer' ? 'bg-blue-700 text-white border-blue-700' : ''}`}>Endlos-Trainer</button>
          <button onClick={startErnstfall} className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-amber-400" /> Ernstfall-Simulator (10 Aufg.)</button>
        </div>
        {practiceSubTab === 'subtests' && !session && (
          <div className="flex gap-1.5">
            {[{ id: 'learn', l: 'Lernmodus' }, { id: 'exam', l: 'Prüfung' }, { id: 'blitz', l: '5-Min.-Blitz' }].map((m) => (
              <button key={m.id} onClick={() => setMode(m.id)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${mode === m.id ? 'bg-blue-700 text-white border-blue-700' : ''}`}>{m.l}</button>
            ))}
          </div>
        )}
      </div>

      {practiceSubTab === 'subtests' && !session && !faktenMem && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SUBTESTS.map((st) => (
            <div key={st.id} className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${bgCard}`}>
              <div><h2 className="font-extrabold text-base">{st.name}</h2><p className={`text-xs mt-1 ${textMuted}`}>{st.short}</p></div>
              <button onClick={() => startSubtest(st.id)} className="w-full py-2.5 rounded-xl bg-red-800 text-white font-bold text-xs">Starten</button>
            </div>
          ))}
        </div>
      )}

      {faktenMem && (
        <div className={`rounded-2xl border p-6 space-y-4 ${bgCard}`}>
          <div className="flex justify-between items-center">
            <h2 className="font-extrabold text-base">Fakten lernen – Einprägephase</h2>
            <button onClick={() => {
              const qs = faktenMem.profiles.map((p, i) => {
                const opts = faktenMem.profiles.map((x) => x.diag).sort();
                return { id: `fk-${i}`, subtest: 'fakten', subject: 'Fakten', topic: 'Abruf', stem: `Diagnose von ${p.name} (${p.age} J., ${p.job})?`, options: opts, correctIndex: opts.indexOf(p.diag), optionExplanations: opts.map((o) => (o === p.diag ? 'Richtig.' : 'Falsch.')), solutionSteps: `${p.name} -> ${p.diag}` };
              });
              setFaktenMem(null); setSession({ subtest: 'fakten', mode: 'learn', questions: qs, idx: 0, answers: {}, confirmed: {}, struck: {}, isRetry: false, finished: false, timeLeft: 0, startedAt: Date.now() });
            }} className="px-4 py-2 rounded-xl bg-red-800 text-white text-xs font-bold">Zur Abfrage</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {faktenMem.profiles.map((p, i) => <div key={i} className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50'}`}><div className="font-extrabold text-sm">{p.name} ({p.age})</div><div className={`text-xs ${textMuted}`}>{p.job}</div><div className="text-xs font-bold text-red-800 mt-1">{p.diag}</div></div>)}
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
          if (session.idx < session.questions.length - 1) { setSession((p) => ({ ...p, idx: p.idx + 1 })); return; }
          if (session.subtest === 'ernstfall') { SoundEngine.win(); onReward(40, 80); setSession((p) => ({ ...p, finished: true, endedAt: Date.now() })); return; }
          const wrong = session.questions.filter((item) => session.answers[item.id] !== item.correctIndex);
          if (wrong.length > 0) { wrong.forEach((w) => onRecordError(w, session.answers[w.id])); showToast(`${wrong.length} Aufgabe(n) wiederholen.`); setSession((p) => ({ ...p, mode: 'learn', questions: wrong, idx: 0, answers: {}, confirmed: {}, isRetry: true })); return; }
          SoundEngine.win(); onReward(30, 50); setSession((p) => ({ ...p, finished: true, endedAt: Date.now() }));
        };
        return (
          <div className="max-w-3xl mx-auto space-y-4">
            <div className={`rounded-2xl border p-4 flex justify-between items-center ${bgCard}`}>
              <div className="flex items-center gap-2"><button onClick={() => setSession(null)} className="text-xs font-bold underline">Beenden</button><span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-900">{session.idx + 1}/{session.questions.length}</span></div>
              <div className="flex items-center gap-2">
                <button onClick={() => onReportQuestion(q, 'Gemeldet in Übung')} className="text-xs text-slate-500 hover:text-red-700 flex items-center gap-1"><Flag className="w-3.5 h-3.5" /> Melden</button>
                {session.mode !== 'learn' && <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-red-800 text-white">{formatTime(session.timeLeft)}</span>}
              </div>
            </div>
            <div className={`rounded-2xl border p-5 space-y-4 ${bgCard}`}>
              {q.passage && <div className={`p-3 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50'}`}>{q.passage.map((s, si) => <span key={si} onClick={() => setHlMap((m) => ({ ...m, [`${q.id}-${si}`]: !m[`${q.id}-${si}`] }))} className={`cursor-pointer mr-1 rounded px-0.5 ${hlMap[`${q.id}-${si}`] ? 'bg-amber-200 dark:bg-amber-800' : ''}`}>{s}</span>)}</div>}
              {q.chartMeta && <MedicalSvgChart meta={q.chartMeta} darkMode={darkMode} />}
              <h2 className="font-bold text-base">{q.stem}</h2>
              <div className="space-y-2">
                {q.options.map((opt, idx) => (
                  <div key={idx} className="flex gap-1.5">
                    <button disabled={isConf} onClick={() => setSession((p) => ({ ...p, answers: { ...p.answers, [q.id]: idx } }))} className={`flex-1 text-left p-3 rounded-xl border-2 flex items-start gap-3 ${isConf ? (idx === q.correctIndex ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40' : idx === sel ? 'border-red-600 bg-red-50' : 'border-slate-200 dark:border-slate-800') : idx === sel ? 'border-red-800 bg-red-50 dark:bg-red-950/40' : darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
                      <span className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-800 text-xs font-bold flex items-center justify-center shrink-0">{letters[idx]}</span>
                      <span className={struck.includes(idx) ? 'line-through opacity-40' : ''}>{opt}</span>
                    </button>
                    <button onClick={() => setSession((p) => ({ ...p, struck: { ...p.struck, [q.id]: struck.includes(idx) ? struck.filter((x) => x !== idx) : [...struck, idx] } }))} className="px-2.5 rounded-xl border"><Strikethrough className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
              {isConf && <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs"><strong>Lösung:</strong> {q.solutionSteps}</div>}
              <div className="flex justify-end"><button onClick={handleNext} disabled={session.mode === 'learn' && !isConf && sel === undefined} className="px-5 py-2.5 rounded-xl bg-red-800 disabled:opacity-40 text-white font-bold text-xs">{session.mode === 'learn' && !isConf ? 'Prüfen' : 'Weiter'}</button></div>
            </div>
          </div>
        );
      })()}

      {session && session.finished && (() => {
        const correct = session.questions.filter((q) => session.answers[q.id] === q.correctIndex).length;
        const pct = Math.round((correct / session.questions.length) * 100);
        const estSw = Math.min(130, Math.max(70, Math.round(70 + (pct / 100) * 60)));
        const secPerQ = Math.max(1, Math.round(((session.endedAt || Date.now()) - (session.startedAt || Date.now())) / 1000 / session.questions.length));
        return (
          <div className={`max-w-lg mx-auto rounded-2xl border p-7 text-center space-y-4 ${bgCard}`}>
            <h2 className="text-xl font-extrabold">Auswertung</h2>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className={`p-3 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}><div className="text-lg font-extrabold text-red-800">{correct}/{session.questions.length}</div><div>{pct}%</div></div>
              <div className={`p-3 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}><div className="text-lg font-extrabold text-blue-700">SW {estSw}</div><div>PR ~{swToPr(estSw)}%</div></div>
              <div className={`p-3 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}><div className="text-lg font-extrabold">{secPerQ} s</div><div>/ Aufgabe</div></div>
            </div>
            <button onClick={() => setSession(null)} className="px-5 py-2.5 rounded-xl bg-red-800 text-white font-bold text-xs">Weitere Übung</button>
          </div>
        );
      })()}

      {practiceSubTab === 'trainer' && (
        <div className={`rounded-2xl border p-5 space-y-4 ${bgCard}`}>
          <div className="flex justify-between gap-2">
            <div className="flex gap-2">
              <button onClick={() => { setGenType('math'); setGenQ(generateMathTrainerQuestion(Date.now())); setGenSel(null); setGenChecked(false); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${genType === 'math' ? 'bg-blue-700 text-white border-blue-700' : ''}`}>Rechen-Generator</button>
              <button onClick={() => { setGenType('chart'); setGenQ(generateChartTrainerQuestion(Date.now())); setGenSel(null); setGenChecked(false); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${genType === 'chart' ? 'bg-blue-700 text-white border-blue-700' : ''}`}>Diagramm-Generator</button>
            </div>
            <button onClick={() => { setGenQ(genType === 'math' ? generateMathTrainerQuestion(Date.now()) : generateChartTrainerQuestion(Date.now())); setGenSel(null); setGenChecked(false); }} className="text-xs font-bold text-red-800 flex items-center gap-1"><RefreshCw className="w-3.5 h-3.5" /> Neu</button>
          </div>
          {genQ.chartMeta && <MedicalSvgChart meta={genQ.chartMeta} darkMode={darkMode} />}
          <h2 className="font-bold text-base">{genQ.stem}</h2>
          <div className="space-y-2">{genQ.options.map((opt, idx) => <button key={idx} disabled={genChecked} onClick={() => setGenSel(idx)} className={`w-full text-left p-3 rounded-xl border-2 text-xs font-semibold ${genChecked ? (idx === genQ.correctIndex ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40' : idx === genSel ? 'border-red-600 bg-red-50' : 'opacity-50') : idx === genSel ? 'border-blue-700 bg-blue-50 dark:bg-blue-950/40' : ''}`}><strong>{letters[idx]}:</strong> {opt}</button>)}</div>
          {genChecked && <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs"><strong>Lösungsweg:</strong> {genQ.solutionSteps}</div>}
          <div className="flex justify-end">{!genChecked ? <button disabled={genSel === null} onClick={() => { setGenChecked(true); if (genSel === genQ.correctIndex) { SoundEngine.ok(); onReward(8, 15); } else { SoundEngine.err(); onRecordError(genQ, genSel); } }} className="px-5 py-2 rounded-xl bg-red-800 text-white text-xs font-bold">Prüfen</button> : <button onClick={() => { setGenQ(genType === 'math' ? generateMathTrainerQuestion(Date.now()) : generateChartTrainerQuestion(Date.now())); setGenSel(null); setGenChecked(false); }} className="px-5 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold">Nächste</button>}</div>
        </div>
      )}
    </div>
  );
}

function NCKompassView({ abi, setAbi, abiPoints, setAbiPoints, bundesland, setBundesland, hasAusbildung, setHasAusbildung, hasDienst, setHasDienst, hasPreis, setHasPreis, wishUnis, toggleWishUni, onOpenUniWeg, bgCard, darkMode, textMuted }) {
  const [showOpt, setShowOpt] = useState(false);
  const [uniFilter, setUniFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const list = useMemo(() => UNIS_36.map((u) => evaluateUni(u, { abi, abiPoints, bundesland, hasAusbildung, hasDienst, hasPreis })).filter((u) => (!uniFilter || u.name.toLowerCase().includes(uniFilter.toLowerCase()) || u.city.toLowerCase().includes(uniFilter.toLowerCase())) && (statusFilter === 'all' || u.statusKey === statusFilter)).sort((a, b) => a.rank - b.rank || a.sw - b.sw), [abi, abiPoints, bundesland, hasAusbildung, hasDienst, hasPreis, uniFilter, statusFilter]);

  return (
    <div className="space-y-5">
      <section className={`rounded-2xl border p-6 space-y-4 border-t-4 border-t-blue-700 ${bgCard}`}>
        <div className="flex justify-between items-center"><h1 className="text-xl font-extrabold">NC-Kompass (36 staatliche Unis)</h1><button onClick={onOpenUniWeg} className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold">Mein Uni-Weg ({wishUnis.length}/3)</button></div>
        <div className={`p-4 rounded-xl border space-y-2 ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50'}`}>
          <div className="flex justify-between text-sm font-extrabold"><span>Abiturschnitt: <span className="text-red-800">{abi.toFixed(1).replace('.', ',')}</span></span><span className={`text-xs ${textMuted}`}>{getKmkPointRange(abi).min}–{getKmkPointRange(abi).max} Pkt.</span></div>
          <input type="range" min="1.0" max="4.0" step="0.1" value={abi} onChange={(e) => setAbi(parseFloat(e.target.value))} className="w-full accent-red-800" />
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <input value={uniFilter} onChange={(e) => setUniFilter(e.target.value)} placeholder="Uni oder Stadt..." className={`flex-1 min-w-[150px] px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`} />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`px-3 py-2 rounded-xl border font-bold ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`}>
            <option value="all">Alle ({UNIS_36.length})</option><option value="ohne">Ohne Test</option><option value="gut">Gut erreichbar</option><option value="anspruchsvoll">Anspruchsvoll</option><option value="knapp">Sehr knapp</option>
          </select>
          <button onClick={() => setShowOpt((o) => !o)} className="px-3 py-2 rounded-xl border font-bold text-blue-700 flex items-center gap-1">Boni {showOpt ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}</button>
        </div>
        {showOpt && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
            <input type="number" min="300" max="900" value={abiPoints} onChange={(e) => setAbiPoints(e.target.value)} placeholder="Abiturpunkte (300-900)" className={`p-2 rounded-lg border ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`} />
            <select value={bundesland} onChange={(e) => setBundesland(e.target.value)} className={`p-2 rounded-lg border ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`}>{BUNDESLAENDER.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}</select>
            <div className="md:col-span-2 flex gap-4 font-semibold">
              <label className="flex items-center gap-1"><input type="checkbox" checked={hasAusbildung} onChange={(e) => setHasAusbildung(e.target.checked)} /> Ausbildung</label>
              <label className="flex items-center gap-1"><input type="checkbox" checked={hasDienst} onChange={(e) => setHasDienst(e.target.checked)} /> FSJ/BFD</label>
              <label className="flex items-center gap-1"><input type="checkbox" checked={hasPreis} onChange={(e) => setHasPreis(e.target.checked)} /> Preis</label>
            </div>
          </div>
        )}
      </section>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {list.map((u) => (
          <article key={u.name} className={`rounded-2xl border p-4 space-y-2 ${bgCard}`}>
            <div className="flex justify-between items-start"><div><h2 className="font-extrabold text-sm">{u.name}</h2><div className={`text-xs ${textMuted}`}>{u.city} ({u.state})</div></div><span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-900">{u.status}</span></div>
            <div className={`p-2.5 rounded-xl text-xs ${darkMode ? 'bg-slate-950' : 'bg-slate-50'}`}><strong>AdH:</strong> <span className="text-red-800 font-extrabold">{u.special ? u.special : u.sw === 0 ? 'Ohne Test' : u.sw > 130 ? 'Nicht möglich' : `SW ${u.sw} (PR ${u.pr}%)`}</span></div>
            <button onClick={() => toggleWishUni(u.name)} className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${wishUnis.includes(u.name) ? 'bg-blue-700 text-white border-blue-700' : ''}`}>{wishUnis.includes(u.name) ? 'In Uni-Weg ✓' : '+ Uni-Weg'}</button>
          </article>
        ))}
      </div>
    </div>
  );
}

function MeinUniWegView({ wishUnis, profile, xp, completedChapters, errorBook, highscores, weeklyChecks, setWeeklyChecks, onOpenKompass, bgCard, textMuted }) {
  const evals = wishUnis.map((n) => UNIS_36.find((u) => u.name === n)).filter(Boolean).map((u) => evaluateUni(u, profile));
  const targetSw = Math.max(105, ...evals.filter((u) => !u.special && u.sw <= 130).map((u) => u.sw), 110);
  const days = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  return (
    <div className="space-y-5">
      <section className={`rounded-2xl border p-6 border-l-4 border-l-blue-700 flex justify-between items-center ${bgCard}`}>
        <div><h1 className="text-2xl font-extrabold">Mein Uni-Weg</h1><p className={`text-xs ${textMuted}`}>Ziel: <strong>SW {targetSw} (PR {swToPr(targetSw)}%)</strong></p></div>
        <button onClick={onOpenKompass} className="px-4 py-2 rounded-xl bg-red-800 text-white text-xs font-bold">Wunsch-Unis ändern</button>
      </section>
      <div className={`rounded-2xl border p-5 space-y-3 ${bgCard}`}>
        <h2 className="font-extrabold text-base">7-Tage-Wochenplan</h2>
        <div className="grid grid-cols-7 gap-1.5">{days.map((d) => <button key={d} onClick={() => setWeeklyChecks((p) => ({ ...p, [d]: !p[d] }))} className={`p-2.5 rounded-xl border text-center text-xs font-bold ${weeklyChecks[d] ? 'bg-blue-700 text-white border-blue-700' : ''}`}><div>{d}</div><div>{weeklyChecks[d] ? '✓' : '○'}</div></button>)}</div>
      </div>
    </div>
  );
}

function ErrorBookView({ errorBook, setErrorBook, onReward, bgCard, darkMode, textMuted, showToast }) {
  const [filterSub, setFilterSub] = useState('all');
  const [filterStatus, setFilterStatus] = useState('open');
  const [drillIdx, setDrillIdx] = useState(null);
  const [drillSel, setDrillSel] = useState(null);
  const filtered = errorBook.filter((e) => (filterSub === 'all' || e.subtest === filterSub) && (filterStatus === 'all' || (filterStatus === 'open' ? e.stage < 3 : e.stage >= 3)));

  if (drillIdx !== null && filtered[drillIdx]) {
    const e = filtered[drillIdx];
    return (
      <div className={`max-w-2xl mx-auto rounded-2xl border p-6 space-y-4 ${bgCard}`}>
        <div className="flex justify-between text-xs font-bold"><span className="text-red-800">Fehler-Drill {drillIdx + 1}/{filtered.length}</span><button onClick={() => { setDrillIdx(null); setDrillSel(null); }} className="underline">Beenden</button></div>
        <h2 className="font-bold text-base">{e.stem}</h2>
        <div className="space-y-2">{e.options.map((opt, idx) => <button key={idx} disabled={drillSel !== null} onClick={() => { setDrillSel(idx); if (idx === e.correctIndex) { SoundEngine.ok(); onReward(10, 15); setErrorBook((p) => p.map((x) => (x.id === e.id ? { ...x, stage: Math.min(3, x.stage + 1) } : x))); } else SoundEngine.err(); }} className={`w-full text-left p-3 rounded-xl border-2 text-xs font-semibold ${drillSel !== null ? (idx === e.correctIndex ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40' : idx === drillSel ? 'border-red-600 bg-red-50' : 'opacity-50') : ''}`}>{opt}</button>)}</div>
        {drillSel !== null && <button onClick={() => { setDrillSel(null); if (drillIdx + 1 < filtered.length) setDrillIdx(drillIdx + 1); else { setDrillIdx(null); showToast('Drill fertig!'); } }} className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold">Weiter</button>}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className={`rounded-2xl border p-4 flex flex-wrap justify-between gap-2 ${bgCard}`}>
        <div className="flex gap-2 text-xs">
          <select value={filterSub} onChange={(e) => setFilterSub(e.target.value)} className={`px-3 py-1.5 rounded-lg border font-bold ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`}><option value="all">Alle Fächer</option>{SUBTESTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className={`px-3 py-1.5 rounded-lg border font-bold ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`}><option value="open">Offen</option><option value="mastered">Gemeistert</option><option value="all">Alle</option></select>
        </div>
        {filtered.length > 0 && <button onClick={() => { setDrillIdx(0); setDrillSel(null); }} className="px-4 py-2 rounded-xl bg-red-800 text-white text-xs font-bold">Fehler-Drill ({filtered.length})</button>}
      </div>
      {filtered.length === 0 ? <div className={`rounded-2xl border p-8 text-center text-xs ${bgCard}`}>Keine Einträge.</div> : filtered.map((e) => (
        <div key={e.id} className={`rounded-2xl border p-4 space-y-1.5 ${bgCard}`}>
          <div className="flex justify-between text-xs font-bold"><span className="text-red-800">{e.subject} · Stufe {e.stage + 1}/4</span><button onClick={() => { setErrorBook((p) => p.map((x) => (x.id === e.id ? { ...x, stage: Math.min(3, x.stage + 1) } : x))); onReward(10, 15); SoundEngine.ok(); }} className="px-2.5 py-0.5 rounded bg-blue-700 text-white">Sicher gewusst</button></div>
          <p className="text-sm font-semibold">{e.stem}</p>
          <p className="text-xs text-emerald-700"><strong>Lösung:</strong> {e.options[e.correctIndex]} — {e.explanation}</p>
        </div>
      ))}
    </div>
  );
}

function BlitzMemoView({ errorBook, onCardReviewed, bgCard, darkMode, textMuted }) {
  const allCards = useMemo(() => [...errorBook.filter((e) => e.stage < 3).map((e) => ({ q: e.stem, a: e.options[e.correctIndex], tag: 'Fehlerheft' })), ...CHAPTERS_DB.flatMap((c) => c.flashcards.map((f) => ({ q: f.q, a: f.a, tag: c.title })))], [errorBook]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = allCards[idx % allCards.length];
  const rate = (step) => { SoundEngine.ok(); onCardReviewed(); setFlipped(false); setIdx((i) => (i + step) % allCards.length); };
  return (
    <div className={`max-w-2xl mx-auto rounded-2xl border p-6 space-y-4 text-center ${bgCard}`}>
      <div className="flex justify-between text-xs font-bold"><span className="text-blue-700">Blitz-Memo ({allCards.length} Karten)</span><span className={textMuted}>{card.tag}</span></div>
      <button onClick={() => setFlipped((f) => !f)} className={`w-full min-h-[150px] p-6 rounded-2xl border-2 border-dashed flex items-center justify-center font-bold text-sm ${darkMode ? 'border-slate-700 bg-slate-950' : 'border-slate-300 bg-slate-50'}`}>{flipped ? <span className="text-emerald-700">{card.a}</span> : card.q}</button>
      {!flipped ? <button onClick={() => setFlipped(true)} className="px-6 py-2.5 rounded-xl bg-blue-700 text-white text-xs font-bold">Aufdecken</button> : (
        <div className="grid grid-cols-4 gap-2 text-xs font-bold">
          <button onClick={() => rate(1)} className="py-2 rounded-xl bg-red-100 text-red-900">Nochmal</button>
          <button onClick={() => rate(2)} className="py-2 rounded-xl bg-amber-100 text-amber-900">Schwer</button>
          <button onClick={() => rate(3)} className="py-2 rounded-xl bg-blue-100 text-blue-900">Gut</button>
          <button onClick={() => rate(5)} className="py-2 rounded-xl bg-emerald-100 text-emerald-900">Leicht</button>
        </div>
      )}
    </div>
  );
}

const TRIAGE_CASES = [
  { text: '62 J., stärkster Brustschmerz mit Ausstrahlung in den linken Arm, Kaltschweißigkeit', level: 'rot', reason: 'V. a. Herzinfarkt -> Rot' },
  { text: '28 J., verstauchter Knöchel, kann leicht auftreten, stabil', level: 'gruen', reason: 'Leichte Verletzung -> Grün' },
  { text: '45 J., Fieber 39,6 °C, starke Flankenschmerzen, Kreislauf stabil', level: 'gelb', reason: 'Dringend -> Gelb' },
  { text: '74 J., plötzliche halbseitige Lähmung & Sprachstörung seit 20 Min.', level: 'rot', reason: 'V. a. Schlaganfall -> Rot' },
  { text: '19 J., leichter Schnupfen seit 3 Tagen, kein Fieber', level: 'gruen', reason: 'Unkompliziert -> Grün' }
];

function GamesHub({ onDeltaCoins, onDeltaXp, highscores, setHighscores, onRecordError, bgCard, darkMode, textMuted, showToast }) {
  const [game, setGame] = useState(null);
  const [q, setQ] = useState(null), [hour, setHour] = useState(0);
  const [matrixLevel, setMatrixLevel] = useState(1), [matrixPattern, setMatrixPattern] = useState([]), [matrixShowing, setMatrixShowing] = useState(false), [matrixPicked, setMatrixPicked] = useState([]);
  const [triageTime, setTriageTime] = useState(30), [triageScore, setTriageScore] = useState(0), [triageCase, setTriageCase] = useState(TRIAGE_CASES[0]);

  const startMatrixLevel = useCallback((lvl) => {
    const set = new Set(); while (set.size < Math.min(8, 2 + lvl)) set.add(Math.floor(Math.random() * 16));
    setMatrixLevel(lvl); setMatrixPattern(Array.from(set)); setMatrixPicked([]); setMatrixShowing(true);
    setTimeout(() => setMatrixShowing(false), 1500);
  }, []);

  useEffect(() => {
    if (game !== 'triage') return;
    if (triageTime <= 0) {
      SoundEngine.win(); onDeltaCoins(triageScore * 5); onDeltaXp(triageScore * 10);
      setHighscores((h) => ({ ...h, triage: Math.max(h.triage || 0, triageScore) }));
      showToast(`Triage-Rush: ${triageScore} Pkt.!`); setGame(null); return;
    }
    const id = setInterval(() => setTriageTime((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [game, triageTime, triageScore, onDeltaCoins, onDeltaXp, setHighscores, showToast]);

  if (game === 'nachtschicht' && q) {
    return (
      <div className={`max-w-xl mx-auto rounded-2xl border p-5 space-y-4 ${bgCard}`}>
        <div className="flex justify-between text-xs font-bold"><span>Nachtschicht ({hour}/12)</span><button onClick={() => setGame(null)} className="underline">Beenden</button></div>
        <h2 className="font-bold text-base">{q.stem}</h2>
        <div className="space-y-2">{q.options.map((o, idx) => <button key={idx} onClick={() => { if (idx === q.correctIndex) { SoundEngine.ok(); setHour((h) => h + 1); onDeltaCoins(8); onDeltaXp(15); setHighscores((h) => ({ ...h, nachtschicht: Math.max(h.nachtschicht || 0, hour + 1) })); setQ(generateMathTrainerQuestion(Date.now())); } else { SoundEngine.err(); onRecordError(q, idx); showToast('Falsch – im Fehlerheft.'); } }} className="w-full text-left p-3 rounded-xl border hover:border-red-800 text-xs font-semibold">{o}</button>)}</div>
      </div>
    );
  }
  if (game === 'matrix') {
    return (
      <div className={`max-w-md mx-auto rounded-2xl border p-6 space-y-4 text-center ${bgCard}`}>
        <div className="flex justify-between text-xs font-bold"><span>Synapsen-Matrix · Level {matrixLevel}</span><button onClick={() => setGame(null)} className="underline">Beenden</button></div>
        <p className={`text-xs ${textMuted}`}>{matrixShowing ? 'Merke dir die blauen Felder!' : `Klicke ${matrixPattern.length} Felder`}</p>
        <div className="grid grid-cols-4 gap-2 max-w-[260px] mx-auto">
          {Array.from({ length: 16 }, (_, i) => {
            const isTarget = matrixPattern.includes(i), isPicked = matrixPicked.includes(i);
            return <button key={i} disabled={matrixShowing || isPicked} onClick={() => { if (isTarget) { SoundEngine.ok(); const next = [...matrixPicked, i]; setMatrixPicked(next); if (next.length === matrixPattern.length) { onDeltaCoins(10); onDeltaXp(20); setHighscores((h) => ({ ...h, matrix: Math.max(h.matrix || 0, matrixLevel) })); setTimeout(() => startMatrixLevel(matrixLevel + 1), 500); } } else { SoundEngine.err(); showToast(`Game Over bei Level ${matrixLevel}`); setGame(null); } }} className={`aspect-square rounded-xl border-2 ${(matrixShowing && isTarget) || (isPicked && isTarget) ? 'bg-blue-700 border-blue-800' : darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'}`} />;
          })}
        </div>
      </div>
    );
  }
  if (game === 'triage') {
    const ans = (lvl) => { if (lvl === triageCase.level) { SoundEngine.ok(); setTriageScore((s) => s + 1); } else { SoundEngine.err(); showToast(triageCase.reason); } setTriageCase(TRIAGE_CASES[Math.floor(Math.random() * TRIAGE_CASES.length)]); };
    return (
      <div className={`max-w-lg mx-auto rounded-2xl border p-6 space-y-4 ${bgCard}`}>
        <div className="flex justify-between text-xs font-extrabold"><span>Triage-Rush · {triageScore} Pkt.</span><span className="px-2.5 py-1 rounded bg-red-800 text-white font-mono">{triageTime}s</span></div>
        <div className={`p-4 rounded-xl border text-sm font-bold ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50'}`}>{triageCase.text}</div>
        <div className="grid grid-cols-3 gap-2 text-xs font-extrabold">
          <button onClick={() => ans('rot')} className="py-3 rounded-xl bg-red-700 text-white">ROT</button>
          <button onClick={() => ans('gelb')} className="py-3 rounded-xl bg-amber-500 text-slate-950">GELB</button>
          <button onClick={() => ans('gruen')} className="py-3 rounded-xl bg-emerald-600 text-white">GRÜN</button>
        </div>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className={`rounded-2xl border-2 border-red-800 p-5 flex flex-col justify-between gap-4 ${bgCard}`}><div><h2 className="font-extrabold text-base">Nachtschicht</h2><p className={`text-xs mt-1 ${textMuted}`}>Rekord: {highscores.nachtschicht || 0}/12 Std.</p></div><button onClick={() => { setHour(0); setQ(generateMathTrainerQuestion(1)); setGame('nachtschicht'); }} className="w-full py-2.5 rounded-xl bg-red-800 text-white font-bold text-xs">Spielen</button></div>
      <div className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${bgCard}`}><div><h2 className="font-extrabold text-base">Synapsen-Matrix (4×4)</h2><p className={`text-xs mt-1 ${textMuted}`}>Rekord: Level {highscores.matrix || 0}</p></div><button onClick={() => { setGame('matrix'); startMatrixLevel(1); }} className="w-full py-2.5 rounded-xl bg-blue-700 text-white font-bold text-xs">Spielen</button></div>
      <div className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${bgCard}`}><div><h2 className="font-extrabold text-base">Triage-Rush (30s)</h2><p className={`text-xs mt-1 ${textMuted}`}>Rekord: {highscores.triage || 0} Pkt.</p></div><button onClick={() => { setTriageTime(30); setTriageScore(0); setTriageCase(TRIAGE_CASES[0]); setGame('triage'); }} className="w-full py-2.5 rounded-xl bg-blue-700 text-white font-bold text-xs">Spielen</button></div>
    </div>
  );
}

function PulsCoachView({ isExamRunning, errorBook, targetUni, careerTitle, xp, completedChapters, bgCard, darkMode, textMuted }) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([{ role: 'assistant', text: `Hallo! Ich bin Puls. Dein Ziel: ${targetUni} (${xp} XP, ${careerTitle}). Frag mich zu Bio, Chemie, Physik, pH, Loci-Methode oder deinen Schwächen!` }]);
  if (isExamRunning) return <div className={`max-w-md mx-auto rounded-2xl border p-8 text-center ${bgCard}`}><Lock className="w-8 h-8 mx-auto text-red-800 mb-2" /><h2 className="font-extrabold">Coach Puls pausiert während der Prüfung.</h2></div>;

  const replyFor = (q) => {
    const low = q.toLowerCase();
    if (/schwäch|fehler/.test(low)) {
      const open = errorBook.filter((e) => e.stage < 3);
      return open.length ? `Du hast ${open.length} offene Fehler. Fokus: „${open[0].topic}“. Starte den Fehler-Drill unter Mehr -> Fehlerheft!` : 'Dein Fehlerheft ist sauber! Teste dich im Ernstfall-Simulator.';
    }
    if (/plan/.test(low)) return `Dein 20-Min-Plan (${targetUni}): 1 Kapitel Lehrbuch (${completedChapters.length}/14 fertig), 5 Karten Blitz-Memo, 1 Runde Triage-Rush.`;
    if (/osmose|membran|atpase/.test(low)) return 'Osmose: Wasser folgt dem Salz (hypoton -> Hämolyse). Na+/K+-ATPase: 3-2-1-NOKIA (3 Na+ raus, 2 K+ rein, 1 ATP).';
    if (/hagen|radius|widerstand|ohm/.test(low)) return 'Hagen-Poiseuille: R ~ 1/r^4 (halber Radius = 16-facher Widerstand). Parallel: 1/R_ges = 1/R1 + 1/R2 (Kehrwert nicht vergessen!).';
    if (/ph|halbwert/.test(low)) return '1 pH-Schritt = Faktor 10. Halbwertszeit: n = t / t1/2, dann N0 n-mal halbieren. Nutze auch das Labor-Tool oben rechts!';
    if (/loci|fakten/.test(low)) return 'Loci-Methode: 5 Räume à 3 Möbelstücke + B-A-B-E-Regel. Letzte 2 von 6 Minuten unbedingt blind wiederholen!';
    if (/quiz/.test(low)) return 'Kurz-Quiz: 800 mg Wirkstoff, t1/2 = 5 h. Wie viel mg nach 15 h? Schreib deine Zahl!';
    if (/\b100\b/.test(low)) return 'Perfekt! 15/5 = 3 HWZ -> 800 -> 400 -> 200 -> 100 mg!';
    return `Gute Frage zu „${q}“! Frag mich gerne direkt nach Osmose, Hagen-Poiseuille, pH-Wert, Loci-Methode, deinem Lernplan oder deinen Schwächen.`;
  };

  const send = (txt) => {
    const clean = (txt ?? input).trim();
    if (!clean) return;
    setMessages((p) => [...p, { role: 'user', text: clean }, { role: 'assistant', text: replyFor(clean) }]);
    setInput('');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-3">
      <div className={`rounded-2xl border p-4 h-[320px] overflow-y-auto space-y-2.5 ${bgCard}`}>
        {messages.map((m, i) => <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[85%] rounded-2xl px-4 py-2 text-xs ${m.role === 'user' ? 'bg-red-800 text-white' : darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>{m.text}</div></div>)}
      </div>
      <div className="flex flex-wrap gap-1.5">{['Meine Schwächen', 'Mein Plan', 'Quiz mich', 'Osmose', 'Hagen-Poiseuille', 'pH & Halbwertszeit', 'Loci-Methode'].map((c) => <button key={c} onClick={() => send(c)} className={`px-3 py-1 rounded-full border text-xs font-bold ${bgCard}`}>{c}</button>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Frage an Puls..." className={`flex-1 px-3 py-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-900 border-slate-700' : ''}`} />
        <button type="submit" className="px-4 py-2 rounded-xl bg-red-800 text-white text-xs font-bold flex items-center gap-1"><Send className="w-3.5 h-3.5" /> Senden</button>
      </form>
    </div>
  );
}

function LegalView({ section, setSection, bgCard, darkMode, textMuted }) {
  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className={`rounded-2xl border p-5 flex flex-wrap justify-between gap-3 ${bgCard}`}>
        <h1 className="text-xl font-extrabold">Rechtliches</h1>
        <div className="flex gap-1.5">{[{ id: 'datenschutz', l: 'Datenschutz' }, { id: 'impressum', l: 'Impressum' }, { id: 'unabhaengigkeit', l: 'Unabhängigkeit' }].map((t) => <button key={t.id} onClick={() => setSection(t.id)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${section === t.id ? 'bg-red-800 text-white border-red-800' : ''}`}>{t.l}</button>)}</div>
      </div>
      <article className={`rounded-2xl border p-6 text-xs leading-relaxed ${bgCard}`}>
        {section === 'datenschutz' && <p>Hosting über Vercel Inc., optionale Konten & Ranglisten über Supabase. Ohne Anmeldung werden alle Daten ausschließlich lokal im Browser (localStorage) gespeichert.</p>}
        {section === 'impressum' && <p>Betreiber: [Vor- und Nachname], [Adresse], Deutschland · E-Mail: [kontakt@pulsnat.de]</p>}
        {section === 'unabhaengigkeit' && <p>PulsNat ist ein unabhängiges, privates Lernprojekt ohne offizielle Verbindung zur ITB Consulting GmbH, tms-info.org oder hochschulstart.de.</p>}
      </article>
    </div>
  );
}
