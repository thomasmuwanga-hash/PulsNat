import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  BookOpen, Clock, Settings, Strikethrough, Search,
  ShieldCheck, X, Heart, Infinity as InfinityIcon, Coins,
  Lock, Check, Gamepad2, MessageSquare, User,
  LogIn, LogOut, Megaphone, Sparkles, Music,
  Calendar, Play, Plus, Trash2, Users, Swords, Timer, RotateCcw, Info, ArrowLeft, Trophy
} from 'lucide-react';

import { SoundEngine } from './utils/audioEngine';
import {
  buildSubtestSession,
  buildSimulationQuestions,
  generateFaktenBatch,
  generateFaktenQuestions,
  markQuestionSeen
} from './utils/taskGenerators';
import { TEXTBOOK_VOLUMES } from './data/pulsTextbooks';
import LearningTools from './components/LearningTools';
import ShopAndSocial from './components/ShopAndSocial';

const SUPABASE_URL = 'https://osydegblwwhvufwxzdek.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9zeWRlZ2Jsd3dodnVmd3h6ZGVrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgxMTg4MjEsImV4cCI6MjExMzY5NDgyMX0.3U_bV-ETxZFY6lz1nv8ZvWu-ssRlhWH4rqRCOmebkVo';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const OWNER_ADMIN_EMAIL = 'thomasmuwanga@gmail.com';
const ADMIN_SECRET_PIN = '2027';
const ADMIN_UNLOCK_KEY = 'pulsnat_admin_unlocked_v2';
const STORAGE_KEY = 'pulsnat_mega_v1';
const PLAN_STORAGE_KEY = 'pulsnat_tmsnat_plan_v2';
const FRIENDS_STORAGE_KEY = 'pulsnat_friends_v1';

const SUBTESTS = [
  { id: 'nat', name: 'Naturwiss. Kenntnisse', short: 'Bio, Chemie, Physik · Oberstufe bis Vorklinik' },
  { id: 'mednat', name: 'Med.-nat. Grundverständnis', short: 'Wirkungsketten, Rückkopplung & I/II/III-Logik' },
  { id: 'quanti', name: 'Quantitative Probleme', short: 'Verdünnung, Dosierung, HWZ, pH & Mischungskreuz' },
  { id: 'fakten', name: 'Fakten lernen', short: '15–20 Patienten in 5 Clustern · 2-Phasen-Simulator' },
  { id: 'text', name: 'Textverständnis', short: 'Medizinische Fachtexte mit Klick-Markierung' },
  { id: 'dia', name: 'Diagramme & Tabellen', short: 'Klinische Studien, Prozentpunkte vs. relativ' },
  { id: 'arith', name: 'Arithmetisches Problemlösen', short: 'Brüche, Prozentketten, Verhältnisse & Reihen' },
  { id: 'hard', name: 'Profi-Modus (Schwere Sammlung)', short: 'Extraharte Aufgaben für Top-Prozentränge' }
];

const PLAN_DAYS = [
  { key: 'd1', label: 'Tag 1' },
  { key: 'd2', label: 'Tag 2' },
  { key: 'd3', label: 'Tag 3' },
  { key: 'd4', label: 'Tag 4' },
  { key: 'd5', label: 'Tag 5' },
  { key: 'd6', label: 'Tag 6' },
  { key: 'd7', label: 'Langer Tag' }
];

const DEFAULT_TMSNAT_PLAN = {
  phase1: {
    d1: [
      { id: 'p1-d1-1', title: 'Naturwissenschaft (Bio, Chemie oder Physik) – mind. 25 Seiten lesen', actionType: 'book', targetId: 'bio', minutes: 120, done: false },
      { id: 'p1-d1-2', title: 'Lernkarten-Tool: 15–50 Lernkarten bearbeiten', actionType: 'book', targetId: 'guide', minutes: 20, done: false }
    ],
    d2: [
      { id: 'p1-d2-1', title: 'Naturwissenschaft (Bio, Chemie oder Physik) – mind. 25 Seiten lesen', actionType: 'book', targetId: 'bio', minutes: 120, done: false },
      { id: 'p1-d2-2', title: 'Lernkarten-Tool: 15–50 Lernkarten bearbeiten', actionType: 'book', targetId: 'guide', minutes: 20, done: false }
    ],
    d3: [
      { id: 'p1-d3-1', title: 'Naturwissenschaft (Bio, Chemie oder Physik) – mind. 25 Seiten lesen', actionType: 'book', targetId: 'chem', minutes: 120, done: false },
      { id: 'p1-d3-2', title: 'Lernkarten-Tool: 15–50 Lernkarten bearbeiten', actionType: 'book', targetId: 'guide', minutes: 20, done: false }
    ],
    d4: [
      { id: 'p1-d4-1', title: 'Naturwissenschaft (Bio, Chemie oder Physik) – mind. 25 Seiten lesen', actionType: 'book', targetId: 'chem', minutes: 120, done: false },
      { id: 'p1-d4-2', title: 'Lernkarten-Tool: 15–50 Lernkarten bearbeiten', actionType: 'book', targetId: 'guide', minutes: 20, done: false }
    ],
    d5: [
      { id: 'p1-d5-1', title: 'Naturwissenschaft (Bio, Chemie oder Physik) – mind. 25 Seiten lesen', actionType: 'book', targetId: 'phys', minutes: 120, done: false },
      { id: 'p1-d5-2', title: 'Lernkarten-Tool: 15–50 Lernkarten bearbeiten', actionType: 'book', targetId: 'guide', minutes: 20, done: false }
    ],
    d6: [
      { id: 'p1-d6-1', title: 'Naturwissenschaft (Bio, Chemie oder Physik) – mind. 25 Seiten lesen', actionType: 'book', targetId: 'phys', minutes: 120, done: false },
      { id: 'p1-d6-2', title: 'Lernkarten-Tool: 15–50 Lernkarten bearbeiten', actionType: 'book', targetId: 'guide', minutes: 20, done: false }
    ],
    d7: [
      { id: 'p1-d7-1', title: 'Naturwissenschaft – mind. 25 Seiten lesen (oder optionaler Erholungstag)', actionType: 'book', targetId: 'guide', minutes: 90, done: false },
      { id: 'p1-d7-2', title: 'Lernkarten-Tool: 15–50 Lernkarten bearbeiten', actionType: 'book', targetId: 'guide', minutes: 20, done: false }
    ]
  },
  phase2: {
    d1: [
      { id: 'p2-d1-1', title: 'Naturwiss. Kenntnisse: 15 Aufgaben (22 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'nat', minutes: 40, done: false },
      { id: 'p2-d1-2', title: 'Med.-Nat. Grundverständnis: 5 Aufgaben (12,5 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'mednat', minutes: 20, done: false },
      { id: 'p2-d1-3', title: 'Quantitative & Formale Probleme: 10 Aufgaben (25 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'quanti', minutes: 60, done: false },
      { id: 'p2-d1-4', title: 'Lernkarten-Tool: 15–50 Lernkarten bearbeiten', actionType: 'book', targetId: 'guide', minutes: 20, done: false }
    ],
    d2: [
      { id: 'p2-d2-1', title: 'Lernkarten-Tool: 15–50 Lernkarten bearbeiten', actionType: 'book', targetId: 'guide', minutes: 20, done: false },
      { id: 'p2-d2-2', title: 'Fakten lernen – EINPRÄGEPHASE (15 Patienten: 6 Min.)', actionType: 'subtest', targetId: 'fakten', minutes: 6, done: false },
      { id: 'p2-d2-3', title: 'Textverständnis: 1 Text inkl. Fragen (12 Min.) + Nachbereitung (15 Min.)', actionType: 'subtest', targetId: 'text', minutes: 40, done: false },
      { id: 'p2-d2-4', title: 'Lernkarten-Tool: 15–50 Lernkarten bearbeiten', actionType: 'book', targetId: 'guide', minutes: 20, done: false },
      { id: 'p2-d2-5', title: 'Fakten lernen – REPRODUKTIONSPHASE (15 Patienten: 7 Min.)', actionType: 'subtest', targetId: 'fakten', minutes: 7, done: false },
      { id: 'p2-d2-6', title: 'Arithmetisches Problemlösen: 4 Aufgaben (6 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'arith', minutes: 15, done: false }
    ],
    d3: [
      { id: 'p2-d3-1', title: 'Naturwiss. Kenntnisse: 15 Aufgaben (22 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'nat', minutes: 40, done: false },
      { id: 'p2-d3-2', title: 'Fakten lernen – EINPRÄGEPHASE (15 Patienten: 6 Min.)', actionType: 'subtest', targetId: 'fakten', minutes: 6, done: false },
      { id: 'p2-d3-3', title: 'Quantitative & Formale Probleme: 5 Aufgaben (12,5 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'quanti', minutes: 30, done: false },
      { id: 'p2-d3-4', title: 'Textverständnis: 1 Text inkl. Fragen (12 Min.) + Nachbereitung (10 Min.)', actionType: 'subtest', targetId: 'text', minutes: 22, done: false },
      { id: 'p2-d3-5', title: 'Lernkarten-Tool: 15–50 Lernkarten bearbeiten', actionType: 'book', targetId: 'guide', minutes: 20, done: false },
      { id: 'p2-d3-6', title: 'Fakten lernen – REPRODUKTIONSPHASE (15 Patienten: 7 Min.)', actionType: 'subtest', targetId: 'fakten', minutes: 7, done: false },
      { id: 'p2-d3-7', title: 'Diagramme & Tab.: 5 Übungsaufgaben (12,5 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'dia', minutes: 25, done: false },
      { id: 'p2-d3-8', title: 'Arithmetisches Problemlösen: 4 Aufgaben (6 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'arith', minutes: 15, done: false }
    ],
    d4: [
      { id: 'p2-d4-1', title: 'Quantitative & Formale Probleme: 5 Aufgaben (12,5 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'quanti', minutes: 30, done: false },
      { id: 'p2-d4-2', title: 'Med.-Nat. Grundverständnis: 5 Aufgaben (12,5 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'mednat', minutes: 20, done: false },
      { id: 'p2-d4-3', title: 'Textverständnis: 2 Texte inkl. Fragen (25 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'text', minutes: 40, done: false },
      { id: 'p2-d4-4', title: 'Fakten lernen – EINPRÄGEPHASE (15 Patienten: 6 Min.)', actionType: 'subtest', targetId: 'fakten', minutes: 6, done: false },
      { id: 'p2-d4-5', title: 'Diagramme & Tab.: 10 Übungsaufgaben (25 Min.) + Nachbereitung (20 Min.)', actionType: 'subtest', targetId: 'dia', minutes: 45, done: false },
      { id: 'p2-d4-6', title: 'Diagramme & Tab.: 5 Übungsaufgaben (12,5 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'dia', minutes: 25, done: false },
      { id: 'p2-d4-7', title: 'Arithmetisches Problemlösen: 4 Aufgaben (6 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'arith', minutes: 15, done: false }
    ],
    d5: [
      { id: 'p2-d5-1', title: 'Naturwissenschaft (Bio, Chemie, Physik) – Wiederholen & Wissenslücken füllen', actionType: 'book', targetId: 'bio', minutes: 120, done: false },
      { id: 'p2-d5-2', title: 'Lernkarten-Tool: 15–50 Lernkarten bearbeiten', actionType: 'book', targetId: 'guide', minutes: 20, done: false }
    ],
    d6: [
      { id: 'p2-d6-1', title: 'Naturwiss. Kenntnisse: 15 Aufgaben (22 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'nat', minutes: 40, done: false },
      { id: 'p2-d6-2', title: 'Med.-Nat. Grundverständnis: 5 Aufgaben (12,5 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'mednat', minutes: 20, done: false },
      { id: 'p2-d6-3', title: 'Quantitative & Formale Probleme: 5 Aufgaben (12,5 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'quanti', minutes: 30, done: false },
      { id: 'p2-d6-4', title: 'Lernkarten-Tool: 15–50 Lernkarten bearbeiten', actionType: 'book', targetId: 'guide', minutes: 20, done: false }
    ],
    d7: [
      { id: 'p2-d7-1', title: 'Naturwiss. Kenntnisse: 15 Aufgaben (22 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'nat', minutes: 40, done: false },
      { id: 'p2-d7-2', title: 'Med.-Nat. Grundverständnis: 10 Aufgaben (25 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'mednat', minutes: 40, done: false },
      { id: 'p2-d7-3', title: 'Quantitative & Formale Probleme: 5 Aufgaben (12,5 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'quanti', minutes: 30, done: false },
      { id: 'p2-d7-4', title: 'Fakten lernen – EINPRÄGEPHASE (15 Patienten: 6 Min.)', actionType: 'subtest', targetId: 'fakten', minutes: 6, done: false },
      { id: 'p2-d7-5', title: 'Textverständnis: 2 Texte inkl. Fragen (25 Min.) + Nachbereitung (15 Min.)', actionType: 'subtest', targetId: 'text', minutes: 40, done: false },
      { id: 'p2-d7-6', title: 'Textverständnis / MedNat: Kurzlehrbuch Physiologie/Biochemie lesen', actionType: 'book', targetId: 'bio', minutes: 15, done: false },
      { id: 'p2-d7-7', title: 'Fakten lernen – REPRODUKTIONSPHASE (15 Patienten: 7 Min.)', actionType: 'subtest', targetId: 'fakten', minutes: 7, done: false },
      { id: 'p2-d7-8', title: 'Diagramme & Tab.: 5 Übungsaufgaben (12,5 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'dia', minutes: 25, done: false },
      { id: 'p2-d7-9', title: 'Arithmetisches Problemlösen: 8 Aufgaben (12 Min.) + Nachbereitung', actionType: 'subtest', targetId: 'arith', minutes: 20, done: false }
    ]
  },
  phase3: {
    d1: [
      { id: 'p3-d1-1', title: 'Schwächen-Drill: Naturwiss. Kenntnisse (15 Aufg.) + Fehler-Klinik', actionType: 'subtest', targetId: 'nat', minutes: 40, done: false },
      { id: 'p3-d1-2', title: 'Quantitative Probleme: 10 Aufgaben unter Echtzeit + Analyse', actionType: 'subtest', targetId: 'quanti', minutes: 50, done: false }
    ],
    d2: [
      { id: 'p3-d2-1', title: 'Textverständnis + Fakten lernen (Einpräge- & Reproduktionsphase)', actionType: 'subtest', targetId: 'text', minutes: 45, done: false },
      { id: 'p3-d2-2', title: 'Lernkarten-Tool: 30 Lernkarten Wiederholung', actionType: 'book', targetId: 'guide', minutes: 20, done: false }
    ],
    d3: [
      { id: 'p3-d3-1', title: 'Diagramme & Tabellen + Arithmetisches Problemlösen (Echtzeit)', actionType: 'subtest', targetId: 'dia', minutes: 45, done: false },
      { id: 'p3-d3-2', title: 'Profi-Modus (Schwere Sammlung): 10 Aufgaben', actionType: 'subtest', targetId: 'hard', minutes: 35, done: false }
    ],
    d4: [
      { id: 'p3-d4-1', title: 'Med.-Nat. Grundverständnis + Quantitative Probleme', actionType: 'subtest', targetId: 'mednat', minutes: 50, done: false },
      { id: 'p3-d4-2', title: 'Fakten lernen (bis max. 3 Tage vor Testtag!)', actionType: 'subtest', targetId: 'fakten', minutes: 20, done: false }
    ],
    d5: [
      { id: 'p3-d5-1', title: 'Gezielte Nachbereitung aller markierten Problemaufgaben', actionType: 'tools', targetId: 'clinic', minutes: 60, done: false },
      { id: 'p3-d5-2', title: 'Lernkarten-Tool: 20–50 Lernkarten', actionType: 'book', targetId: 'guide', minutes: 20, done: false }
    ],
    d6: [
      { id: 'p3-d6-1', title: 'Mittel-Simulation unter realistischem Zeitdruck', actionType: 'sim', targetId: 'sim-medium', minutes: 45, done: false },
      { id: 'p3-d6-2', title: 'Auswertung & Strategie-Check in „Die Anleitung“', actionType: 'book', targetId: 'guide', minutes: 30, done: false }
    ],
    d7: [
      { id: 'p3-d7-1', title: 'Komplette TMSnat-Testtag-Simulation (3–4× im letzten Monat · 298 Min.)', actionType: 'sim', targetId: 'sim-full', minutes: 298, done: false }
    ]
  }
};

const THEMES = {
  light: { label: 'Klinikweiß', main: 'bg-slate-50 text-slate-900', card: 'bg-white border-slate-200 text-slate-900', sub: 'bg-slate-100 border-slate-200', muted: 'text-slate-600' },
  beige: { label: 'Medi-Beige', main: 'bg-[#F6F1E7] text-stone-900', card: 'bg-[#FCF9F2] border-stone-300 text-stone-900', sub: 'bg-[#EFE8D8] border-stone-300', muted: 'text-stone-600' },
  dark: { label: 'Nachtschicht', main: 'bg-slate-950 text-slate-100', card: 'bg-slate-900 border-slate-800 text-slate-100', sub: 'bg-slate-950 border-slate-800', muted: 'text-slate-400' },
  contrast: { label: 'Kontrast', main: 'bg-black text-white', card: 'bg-neutral-950 border-neutral-700 text-white', sub: 'bg-neutral-900 border-neutral-700', muted: 'text-neutral-300' }
};

function getCurrentWeekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function swToPr(sw) {
  const z = (sw - 100) / 10;
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return Math.min(99, Math.max(1, Math.round((z > 0 ? 1 - p : p) * 100)));
}

function MiniAvatar({ config = {}, size = 64 }) {
  const skin = config.skin || '#F1C27D';
  const hair = config.hair || '#1E293B';
  const coatColor = config.coat === 'blue' ? '#1D4ED8' : config.coat === 'green' ? '#059669' : config.coat === 'red' ? '#991B1B' : '#FFFFFF';
  const coatStroke = config.coat === 'white' || !config.coat ? '#CBD5E1' : '#0F172A';
  const frameStroke = config.frame === 'gold' ? '#F59E0B' : config.frame === 'blue' ? '#2563EB' : '#991B1B';

  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" role="img" aria-label="Dein Charakter" className="shrink-0">
      <circle cx="40" cy="40" r="37" fill="#F1F5F9" stroke={frameStroke} strokeWidth="3" />
      <path d="M18 72 C20 55 28 50 40 50 C52 50 60 55 62 72 Z" fill={coatColor} stroke={coatStroke} strokeWidth="2" />
      <path d="M35 50 L40 62 L45 50" fill="#1E293B" opacity="0.15" />
      <circle cx="40" cy="34" r="15" fill={skin} />
      <path d="M25 32 C25 18 55 18 55 32 C52 24 28 24 25 32 Z" fill={hair} />
      <circle cx="34.5" cy="34" r="2.1" fill="#0F172A" />
      <circle cx="45.5" cy="34" r="2.1" fill="#0F172A" />
      <path d="M35 40.5 Q40 44.5 45 40.5" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
      {config.accessory === 'stetho' && (
        <path d="M32 51 C32 60 48 60 48 51" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      )}
      {config.accessory === 'glasses' && (
        <>
          <rect x="29" y="30.5" width="9" height="6.5" rx="2" stroke="#0F172A" strokeWidth="1.6" />
          <rect x="42" y="30.5" width="9" height="6.5" rx="2" stroke="#0F172A" strokeWidth="1.6" />
          <line x1="38" y1="33.5" x2="42" y2="33.5" stroke="#0F172A" strokeWidth="1.6" />
        </>
      )}
    </svg>
  );
}

function PulsMascot({ mood = 'neutral', size = 44, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" role="img" aria-label="Maskottchen Puls" className={`shrink-0 ${className}`}>
      <path d="M40 69C40 69 12 52 12 30.5C12 20.5 19.8 13 29 13C34.4 13 38.2 15.8 40 19.2C41.8 15.8 45.6 13 51 13C60.2 13 68 20.5 68 30.5C68 52 40 69 40 69Z" fill="#991B1B" stroke="#7F1D1D" strokeWidth="2.5" />
      <path d="M21 50H30L34 42L39 56L44 45L47 50H59" stroke="#FCA5A5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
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
    </svg>
  );
}

function TextbookDiagram({ diagramId, darkMode = false }) {
  if (!diagramId) return null;
  const strokeMain = darkMode ? '#E2E8F0' : '#0F172A';
  const strokeMuted = darkMode ? '#64748B' : '#94A3B8';
  const textFill = darkMode ? '#F8FAFC' : '#0F172A';
  const subFill = darkMode ? '#94A3B8' : '#475569';
  const boxCls = darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200';

  if (diagramId === 'chem_shells') {
    return (
      <div className={`p-4 rounded-2xl border space-y-2 ${boxCls}`}>
        <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">Schalenmodell (2n²): Chlor (Z = 17)</div>
        <svg viewBox="0 0 420 195" className="w-full max-w-lg mx-auto">
          <circle cx="135" cy="98" r="28" fill="none" stroke="#2563EB" strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx="135" cy="98" r="54" fill="none" stroke="#1D4ED8" strokeWidth="1.8" />
          <circle cx="135" cy="98" r="80" fill="none" stroke="#991B1B" strokeWidth="2" />
          <circle cx="135" cy="98" r="14" fill="#991B1B" />
          <text x="135" y="102" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#FFF">17p⁺</text>
          {[0, 180].map((d) => <circle key={d} cx={135 + 28 * Math.cos((d * Math.PI) / 180)} cy={98 + 28 * Math.sin((d * Math.PI) / 180)} r="3.8" fill="#2563EB" />)}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => <circle key={d} cx={135 + 54 * Math.cos((d * Math.PI) / 180)} cy={98 + 54 * Math.sin((d * Math.PI) / 180)} r="3.8" fill="#1D4ED8" />)}
          {[0, 50, 100, 150, 205, 255, 310].map((d) => <circle key={d} cx={135 + 80 * Math.cos((d * Math.PI) / 180)} cy={98 + 80 * Math.sin((d * Math.PI) / 180)} r="4.2" fill="#DC2626" />)}
          <text x="240" y="52" fontSize="11" fontWeight="800" fill={textFill}>K (n=1): max. 2 e⁻</text>
          <text x="240" y="76" fontSize="11" fontWeight="800" fill="#1D4ED8">L (n=2): max. 8 e⁻</text>
          <text x="240" y="100" fontSize="11" fontWeight="800" fill="#DC2626">M (n=3): 7 Valenz-e⁻</text>
          <text x="240" y="132" fontSize="10" fill={subFill}>Ziel: Oktett (Cl⁻)</text>
        </svg>
      </div>
    );
  }
  if (diagramId === 'chem_hybrid') {
    return (
      <div className={`p-4 rounded-2xl border space-y-2 ${boxCls}`}>
        <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">Hybridisierung & Bindungswinkel</div>
        <svg viewBox="0 0 420 130" className="w-full max-w-lg mx-auto">
          {[
            { x: 75, t: 'sp³', a: '109,5°', s: 'Tetraeder', c: '#1D4ED8' },
            { x: 210, t: 'sp²', a: '120°', s: 'Trigonal-planar', c: '#991B1B' },
            { x: 345, t: 'sp', a: '180°', s: 'Linear', c: '#059669' }
          ].map((item) => (
            <g key={item.t}>
              <rect x={item.x - 56} y="14" width="112" height="100" rx="12" fill={darkMode ? '#0F172A' : '#FFF'} stroke={item.c} strokeWidth="2" />
              <text x={item.x} y="40" textAnchor="middle" fontSize="14" fontWeight="800" fill={item.c}>{item.t}</text>
              <text x={item.x} y="66" textAnchor="middle" fontSize="12" fontWeight="800" fill={textFill}>{item.a}</text>
              <text x={item.x} y="92" textAnchor="middle" fontSize="9.5" fill={subFill}>{item.s}</text>
            </g>
          ))}
        </svg>
      </div>
    );
  }
  if (diagramId === 'chem_titration') {
    return (
      <div className={`p-4 rounded-2xl border space-y-2 ${boxCls}`}>
        <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">Titrationskurve: Schwache Säure + starke Base</div>
        <svg viewBox="0 0 420 175" className="w-full max-w-lg mx-auto">
          <line x1="48" y1="18" x2="48" y2="150" stroke={strokeMain} strokeWidth="2" />
          <line x1="48" y1="150" x2="390" y2="150" stroke={strokeMain} strokeWidth="2" />
          <path d="M 54 128 Q 105 110 155 106 T 230 96 C 246 88 250 52 264 38 Q 310 28 380 26" fill="none" stroke="#991B1B" strokeWidth="2.8" />
          <circle cx="155" cy="106" r="5" fill="#2563EB" />
          <text x="155" y="92" textAnchor="middle" fontSize="9" fontWeight="800" fill="#2563EB">pH = pKs</text>
          <circle cx="252" cy="72" r="5" fill="#DC2626" />
          <text x="266" y="75" fontSize="9" fontWeight="800" fill="#DC2626">ÄP (> 7)</text>
        </svg>
      </div>
    );
  }
  if (diagramId === 'bio_membrane') {
    return (
      <div className={`p-4 rounded-2xl border space-y-2 ${boxCls}`}>
        <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">Biomembran & Transport</div>
        <svg viewBox="0 0 420 150" className="w-full max-w-lg mx-auto">
          {Array.from({ length: 16 }, (_, i) => {
            const cx = 24 + i * 24;
            if (i === 5 || i === 11) return null;
            return (
              <g key={i}>
                <circle cx={cx} cy="52" r="6.5" fill="#2563EB" />
                <line x1={cx} y1="58" x2={cx} y2="92" stroke="#60A5FA" strokeWidth="2" />
                <circle cx={cx} cy="98" r="6.5" fill="#2563EB" />
              </g>
            );
          })}
          <rect x="132" y="42" width="24" height="66" rx="7" fill="#10B981" />
          <rect x="274" y="42" width="32" height="66" rx="8" fill="#991B1B" />
          <text x="144" y="24" textAnchor="middle" fontSize="9" fontWeight="800" fill="#059669">Passiv</text>
          <text x="290" y="24" textAnchor="middle" fontSize="9" fontWeight="800" fill="#DC2626">3 Na⁺ / 2 K⁺ (ATP)</text>
        </svg>
      </div>
    );
  }
  if (diagramId === 'bio_action_potential') {
    return (
      <div className={`p-4 rounded-2xl border space-y-2 ${boxCls}`}>
        <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">Aktionspotenzial</div>
        <svg viewBox="0 0 420 165" className="w-full max-w-lg mx-auto">
          <line x1="48" y1="18" x2="48" y2="145" stroke={strokeMain} strokeWidth="2" />
          <line x1="48" y1="115" x2="395" y2="115" stroke={strokeMuted} strokeDasharray="4 3" />
          <path d="M 54 115 L 115 115 Q 135 112 145 92 L 170 28 L 200 132 Q 235 135 275 115 L 385 115" fill="none" stroke="#DC2626" strokeWidth="2.8" />
          <text x="178" y="44" fontSize="9" fontWeight="800" fill="#DC2626">Na⁺ rein</text>
          <text x="212" y="92" fontSize="9" fontWeight="800" fill="#059669">K⁺ raus</text>
        </svg>
      </div>
    );
  }
  if (diagramId === 'bio_atp') {
    return (
      <div className={`p-4 rounded-2xl border space-y-2 ${boxCls}`}>
        <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">Zellatmung im Überblick</div>
        <svg viewBox="0 0 420 115" className="w-full max-w-lg mx-auto">
          {[
            { x: 14, t: 'Glykolyse', s: 'Zytosol · 2 ATP' },
            { x: 150, t: 'Citratzyklus', s: 'Matrix · NADH' },
            { x: 286, t: 'Atmungskette', s: 'Innere Membran · O₂' }
          ].map((b) => (
            <g key={b.t}>
              <rect x={b.x} y="16" width="120" height="82" rx="12" fill={darkMode ? '#0F172A' : '#FFF'} stroke="#1D4ED8" strokeWidth="1.8" />
              <text x={b.x + 60} y="46" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={textFill}>{b.t}</text>
              <text x={b.x + 60} y="70" textAnchor="middle" fontSize="9" fill={subFill}>{b.s}</text>
            </g>
          ))}
        </svg>
      </div>
    );
  }
  if (diagramId === 'phys_hagen') {
    return (
      <div className={`p-4 rounded-2xl border space-y-2 ${boxCls}`}>
        <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">Hagen-Poiseuille (R ~ 1/r⁴)</div>
        <svg viewBox="0 0 420 130" className="w-full max-w-lg mx-auto">
          <rect x="24" y="22" width="170" height="38" rx="19" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2" />
          <text x="109" y="45" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1E3A8A">r = 100 % → R = 1×</text>
          <rect x="24" y="76" width="170" height="19" rx="9.5" fill="#FEE2E2" stroke="#991B1B" strokeWidth="2" />
          <text x="109" y="114" textAnchor="middle" fontSize="10" fontWeight="800" fill="#991B1B">r = 50 % → R = 16×</text>
          <text x="308" y="64" textAnchor="middle" fontSize="11" fontWeight="800" fill={textFill}>I ~ Δp · r⁴</text>
        </svg>
      </div>
    );
  }
  if (diagramId === 'phys_optics') {
    return (
      <div className={`p-4 rounded-2xl border space-y-2 ${boxCls}`}>
        <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">Sammellinse (1/f = 1/g + 1/b)</div>
        <svg viewBox="0 0 420 135" className="w-full max-w-lg mx-auto">
          <line x1="20" y1="68" x2="400" y2="68" stroke={strokeMuted} strokeDasharray="4 3" />
          <ellipse cx="210" cy="68" rx="10" ry="50" fill="#93C5FD" fillOpacity="0.45" stroke="#1D4ED8" strokeWidth="2" />
          <line x1="85" y1="68" x2="85" y2="34" stroke="#059669" strokeWidth="3" />
          <line x1="85" y1="34" x2="210" y2="34" stroke="#2563EB" strokeWidth="1.8" />
          <line x1="210" y1="34" x2="340" y2="104" stroke="#2563EB" strokeWidth="1.8" />
          <line x1="340" y1="68" x2="340" y2="102" stroke="#DC2626" strokeWidth="3" />
        </svg>
      </div>
    );
  }
  if (diagramId === 'phys_decay') {
    return (
      <div className={`p-4 rounded-2xl border space-y-2 ${boxCls}`}>
        <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">Halbwertszeit-Kurve</div>
        <svg viewBox="0 0 420 135" className="w-full max-w-lg mx-auto">
          <line x1="48" y1="18" x2="48" y2="118" stroke={strokeMain} strokeWidth="2" />
          <line x1="48" y1="118" x2="380" y2="118" stroke={strokeMain} strokeWidth="2" />
          <path d="M 48 26 Q 105 72 128 72 T 208 96 T 288 108 T 368 113" fill="none" stroke="#991B1B" strokeWidth="2.8" />
          <text x="136" y="64" fontSize="9" fontWeight="800" fill="#2563EB">1 T½: 50%</text>
          <text x="216" y="88" fontSize="9" fontWeight="800" fill="#2563EB">2 T½: 25%</text>
        </svg>
      </div>
    );
  }
  return (
    <div className={`p-4 rounded-2xl border ${boxCls}`}>
      <svg viewBox="0 0 420 96" className="w-full max-w-lg mx-auto">
        {[
          { x: 14, t: 'Welle 1 · 60 %', c: '#059669' },
          { x: 150, t: 'Welle 2 · 30 %', c: '#1D4ED8' },
          { x: 286, t: 'Welle 3 · 10 %', c: '#991B1B' }
        ].map((w) => (
          <g key={w.t}>
            <rect x={w.x} y="16" width="120" height="64" rx="12" fill={darkMode ? '#0F172A' : '#FFF'} stroke={w.c} strokeWidth="2" />
            <text x={w.x + 60} y="52" textAnchor="middle" fontSize="11" fontWeight="800" fill={w.c}>{w.t}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function StudyChart({ meta, darkMode }) {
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
      <svg viewBox="0 0 360 145" className="w-full max-w-md mx-auto">
        {meta.data.map((d, i) => {
          const x = 42 + i * 78;
          const hA = (d.a / maxVal) * 100;
          const hB = (d.b / maxVal) * 100;
          return (
            <g key={d.label}>
              <rect x={x} y={120 - hA} width="22" height={hA} rx="3" fill="#1D4ED8" />
              <rect x={x + 26} y={120 - hB} width="22" height={hB} rx="3" fill="#991B1B" />
              <text x={x + 24} y="136" textAnchor="middle" fontSize="9" fill={darkMode ? '#94A3B8' : '#475569'}>{d.label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const TRIAGE_CASES = [
  { text: '62 J., stärkster Brustschmerz mit Ausstrahlung in den linken Arm, Kaltschweißigkeit', level: 'rot', reason: 'V. a. Herzinfarkt → Rot' },
  { text: '28 J., verstauchter Knöchel, kann leicht auftreten, Kreislauf stabil', level: 'gruen', reason: 'Leichte Verletzung → Grün' },
  { text: '45 J., Fieber 39,6 °C, starke Flankenschmerzen, Kreislauf stabil', level: 'gelb', reason: 'Dringend → Gelb' },
  { text: '74 J., plötzliche halbseitige Lähmung & Sprachstörung seit 20 Min.', level: 'rot', reason: 'V. a. Schlaganfall → Rot' },
  { text: '19 J., leichter Schnupfen seit 3 Tagen, kein Fieber', level: 'gruen', reason: 'Unkompliziert → Grün' }
];

export default function App() {
  const saved = useMemo(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; } }, []);

  const [adminUnlocked, setAdminUnlocked] = useState(() => { try { return sessionStorage.getItem(ADMIN_UNLOCK_KEY) === 'true'; } catch { return false; } });
  const [maintenanceMode, setMaintenanceMode] = useState(true);
  const [announcement, setAnnouncement] = useState('');
  const logoClicksRef = useRef([]);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [authUser, setAuthUser] = useState(null);
  const [dbProfile, setDbProfile] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState('start');
  const [themeKey, setThemeKey] = useState(() => saved.themeKey || 'light');
  const [fontSize, setFontSize] = useState(() => saved.fontSize || 'normal');
  const [timeFactor, setTimeFactor] = useState(() => Number(saved.timeFactor) || 1.0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const [masterMute, setMasterMute] = useState(() => Boolean(saved.masterMute));
  const [musicEnabled, setMusicEnabled] = useState(() => Boolean(saved.musicEnabled));
  const [sfxEnabled, setSfxEnabled] = useState(() => saved.sfxEnabled !== false);
  const [musicVolume, setMusicVolume] = useState(() => (typeof saved.musicVolume === 'number' ? saved.musicVolume : 45));
  const [sfxVolume, setSfxVolume] = useState(() => (typeof saved.sfxVolume === 'number' ? saved.sfxVolume : 75));
  const [currentTrack, setCurrentTrack] = useState(() => saved.currentTrack || 'calm');

  const [xp, setXp] = useState(() => (typeof saved.xp === 'number' ? saved.xp : 120));
  const [coins, setCoins] = useState(() => (typeof saved.coins === 'number' ? saved.coins : 120));
  const [hearts, setHearts] = useState(() => (typeof saved.hearts === 'number' ? saved.hearts : 5));
  const [weeklyXp, setWeeklyXp] = useState(() => (typeof saved.weeklyXp === 'number' ? saved.weeklyXp : 0));
  const [weeklyWins, setWeeklyWins] = useState(() => (typeof saved.weeklyWins === 'number' ? saved.weeklyWins : 0));
  const [weekKey, setWeekKey] = useState(() => saved.weekKey || getCurrentWeekKey());
  const [jokers, setJokers] = useState(() => (typeof saved.jokers === 'number' ? saved.jokers : 3));
  const [streakShields, setStreakShields] = useState(() => (typeof saved.streakShields === 'number' ? saved.streakShields : 1));
  const [unlockedItems, setUnlockedItems] = useState(() => (Array.isArray(saved.unlockedItems) ? saved.unlockedItems : ['classic']));
  const [avatarConfig, setAvatarConfig] = useState(() => saved.avatarConfig || { skin: '#F1C27D', hair: '#1E293B', hairStyle: 'short', coat: 'white', accessory: 'stetho', frame: 'none', title: 'Ersthelfer' });

  const [tmsPlan, setTmsPlan] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(PLAN_STORAGE_KEY) || 'null');
      return parsed && parsed.phase1 && parsed.phase2 && parsed.phase3 ? parsed : DEFAULT_TMSNAT_PLAN;
    } catch {
      return DEFAULT_TMSNAT_PLAN;
    }
  });
  const [planPhase, setPlanPhase] = useState('phase2');
  const [selectedDay, setSelectedDay] = useState('d1');
  const [newBlockTitle, setNewBlockTitle] = useState('');
  const [newBlockAction, setNewBlockAction] = useState('subtest');
  const [newBlockTarget, setNewBlockTarget] = useState('nat');
  const [newBlockMinutes, setNewBlockMinutes] = useState(30);
  const [activeBlockTimer, setActiveBlockTimer] = useState(null);

  const [friends, setFriends] = useState(() => {
    try { return JSON.parse(localStorage.getItem(FRIENDS_STORAGE_KEY) || '[]'); } catch { return []; }
  });
  const [friendNameInput, setFriendNameInput] = useState('');
  const [duelMode, setDuelMode] = useState('pass');
  const [duelOpponent, setDuelOpponent] = useState('');
  const [duelRoomCode, setDuelRoomCode] = useState('TMS-2027');
  const [passScores, setPassScores] = useState({ p1: null, p2: null });

  const [selectedVolId, setSelectedVolId] = useState('guide');
  const [selectedChapId, setSelectedChapId] = useState('g-1');
  const [completedChapters, setCompletedChapters] = useState(() => (Array.isArray(saved.completedChapters) ? saved.completedChapters : []));
  const [errorBook, setErrorBook] = useState(() => (Array.isArray(saved.errorBook) ? saved.errorBook : []));
  const [session, setSession] = useState(null);
  const [faktenMem, setFaktenMem] = useState(null);
  const [hlMap, setHlMap] = useState({});
  const [hiddenOptions, setHiddenOptions] = useState({});

  const [ranking, setRanking] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [gameMode, setGameMode] = useState(null);
  const [nightQ, setNightQ] = useState(null);
  const [nightHour, setNightHour] = useState(0);
  const [matrixLevel, setMatrixLevel] = useState(1);
  const [matrixScore, setMatrixScore] = useState(0);
  const [matrixHighscore, setMatrixHighscore] = useState(() => Number(saved.matrixHighscore) || 0);
  const [matrixPattern, setMatrixPattern] = useState([]);
  const [matrixShowing, setMatrixShowing] = useState(false);
  const [matrixPicked, setMatrixPicked] = useState([]);
  const [triageTime, setTriageTime] = useState(30);
  const [triageScore, setTriageScore] = useState(0);
  const [triageCase, setTriageCase] = useState(TRIAGE_CASES[0]);
  const [coachMessages, setCoachMessages] = useState([{ role: 'assistant', text: 'Hallo! Ich bin Puls. Frag mich zu Bio, Chemie, Physik, pH oder deinem TMSnat-Lernplan.' }]);
  const [coachInput, setCoachInput] = useState('');

  const isDark = themeKey === 'dark' || themeKey === 'contrast';
  const theme = THEMES[themeKey] || THEMES.light;
  const isOwner = authUser?.email?.toLowerCase() === OWNER_ADMIN_EMAIL;
  const isStaff = isOwner || dbProfile?.role === 'admin' || dbProfile?.role === 'moderator';
  const isExamRunning = Boolean(session && !session.finished && session.mode === 'exam');

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  }, []);

  useEffect(() => { SoundEngine.configure({ masterMute, musicEnabled, sfxEnabled, musicVolume, sfxVolume, currentTrack }); }, [masterMute, musicEnabled, sfxEnabled, musicVolume, sfxVolume, currentTrack]);
  useEffect(() => { try { localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(tmsPlan)); } catch {} }, [tmsPlan]);
  useEffect(() => { try { localStorage.setItem(FRIENDS_STORAGE_KEY, JSON.stringify(friends)); } catch {} }, [friends]);

  useEffect(() => {
    if (!activeBlockTimer) return;
    const id = setInterval(() => {
      setActiveBlockTimer((prev) => {
        if (!prev) return null;
        if (prev.secondsLeft <= 1) {
          SoundEngine.win();
          setTmsPlan((tp) => ({
            ...tp,
            [prev.phase]: {
              ...tp[prev.phase],
              [prev.dayKey]: (tp[prev.phase][prev.dayKey] || []).map((b) => (b.id === prev.blockId ? { ...b, done: true } : b))
            }
          }));
          showToast(`Abgeschlossen: ${prev.title}`);
          return null;
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [activeBlockTimer, showToast]);

  useEffect(() => {
    if (!maintenanceMode || adminUnlocked) return;
    const onKey = (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) { e.preventDefault(); setPinModalOpen(true); setPinError(''); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [maintenanceMode, adminUnlocked]);

  const fetchAppSettings = useCallback(async () => {
    try {
      const { data, error } = await supabase.from('app_settings').select('*').eq('id', 1).maybeSingle();
      if (error) console.error('app_settings Fehler:', error.message);
      if (data) { setMaintenanceMode(Boolean(data.maintenance_mode)); setAnnouncement(data.announcement || ''); }
    } catch {}
  }, []);

  const fetchRanking = useCallback(async () => {
    try {
      const { data } = await supabase.from('profiles').select('id, username, email, role, xp, weekly_xp, weekly_wins').order('weekly_xp', { ascending: false, nullsFirst: false }).order('xp', { ascending: false, nullsFirst: false }).limit(30);
      if (Array.isArray(data)) setRanking(data);
    } catch {}
  }, []);

  const fetchFeedback = useCallback(async () => {
    try {
      const { data, error } = await supabase.from('feedback_reports').select('*').order('created_at', { ascending: false }).limit(50);
      if (error) { showToast(`Feedback-Ladefehler: ${error.message}`); return; }
      if (Array.isArray(data)) setFeedbackList(data);
    } catch {}
  }, [showToast]);

  const loadUserProfile = useCallback(async (user) => {
    if (!user) { setDbProfile(null); return; }
    try {
      const curWeek = getCurrentWeekKey();
      let { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
      if (!prof) {
        const name = user.user_metadata?.username || user.email?.split('@')[0] || 'Lernende/r';
        const { data: inserted } = await supabase.from('profiles').upsert({ id: user.id, email: user.email, username: name, role: user.email?.toLowerCase() === OWNER_ADMIN_EMAIL ? 'admin' : 'user', xp, coins, hearts, weekly_xp: 0, week_key: curWeek }).select().single();
        prof = inserted;
      }
      if (prof) {
        setDbProfile(prof);
        if (typeof prof.xp === 'number') setXp(prof.xp);
        if (typeof prof.coins === 'number') setCoins(prof.coins);
        if (typeof prof.hearts === 'number') setHearts(prof.hearts);
        if (typeof prof.weekly_wins === 'number') setWeeklyWins(prof.weekly_wins);
        if (typeof prof.jokers === 'number') setJokers(prof.jokers);
        if (typeof prof.streak_shields === 'number') setStreakShields(prof.streak_shields);
        if (Array.isArray(prof.unlocked_items)) setUnlockedItems(prof.unlocked_items);
        if (prof.avatar_config) setAvatarConfig(prof.avatar_config);
        setWeeklyXp(prof.week_key === curWeek ? (prof.weekly_xp ?? 0) : 0);
        setWeekKey(curWeek);
      }
    } catch {}
  }, [xp, coins, hearts]);

  useEffect(() => {
    fetchAppSettings();
    fetchRanking();
    supabase.auth.getSession().then(({ data: { session: s } }) => { const u = s?.user ?? null; setAuthUser(u); loadUserProfile(u); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_ev, s) => { const u = s?.user ?? null; setAuthUser(u); loadUserProfile(u); });
    return () => subscription.unsubscribe();
  }, [fetchAppSettings, fetchRanking, loadUserProfile]);

  useEffect(() => { if (isStaff) fetchFeedback(); }, [isStaff, fetchFeedback]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ themeKey, fontSize, timeFactor, masterMute, musicEnabled, sfxEnabled, musicVolume, sfxVolume, currentTrack, xp, coins, hearts, weeklyXp, weeklyWins, weekKey, jokers, streakShields, unlockedItems, avatarConfig, completedChapters, errorBook, matrixHighscore }));
    } catch {}
  }, [themeKey, fontSize, timeFactor, masterMute, musicEnabled, sfxEnabled, musicVolume, sfxVolume, currentTrack, xp, coins, hearts, weeklyXp, weeklyWins, weekKey, jokers, streakShields, unlockedItems, avatarConfig, completedChapters, errorBook, matrixHighscore]);

  const syncProfile = useCallback(async (patch, notifySuccess = false) => {
    if (!authUser) {
      if (notifySuccess) showToast('Nur lokal gespeichert (bitte einloggen für Sync).');
      return;
    }
    try {
      const { error } = await supabase.from('profiles').update(patch).eq('id', authUser.id);
      if (error) {
        showToast(`Datenbank-Fehler: ${error.message}`);
      } else if (notifySuccess) {
        showToast('In Datenbank gespeichert ✓');
      }
    } catch (err) {
      showToast(`Sync-Fehler: ${err?.message || 'Unbekannt'}`);
    }
  }, [authUser, showToast]);

  const addXpAndCoins = useCallback((coinDelta, xpDelta) => {
    const curWeek = getCurrentWeekKey();
    const boostMult = unlockedItems.includes('boost_24h') ? 1.5 : 1.0;
    const finalXp = xpDelta > 0 ? Math.round(xpDelta * boostMult) : xpDelta;
    setCoins((prevC) => {
      const nextC = Math.max(0, prevC + coinDelta);
      setXp((prevX) => {
        const nextX = Math.max(0, prevX + finalXp);
        setWeeklyXp((prevW) => {
          const nextW = Math.max(0, (weekKey === curWeek ? prevW : 0) + Math.max(0, finalXp));
          setWeekKey(curWeek);
          syncProfile({ xp: nextX, coins: nextC, weekly_xp: nextW, week_key: curWeek });
          return nextW;
        });
        return nextX;
      });
      return nextC;
    });
  }, [weekKey, unlockedItems, syncProfile]);

  const recordError = useCallback((q, sel) => {
    setErrorBook((prev) => prev.some((e) => e.stem === q.stem) ? prev : [{
      id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      subtest: q.subtest || 'nat', subject: q.subject || 'Untertest', topic: q.topic || 'Aufgabe',
      stem: q.stem, options: q.options, selectedWrong: sel, correctIndex: q.correctIndex,
      explanation: q.optionExplanations?.[q.correctIndex] || q.solutionSteps || '', cause: 'Wissenslücke', stage: 0
    }, ...prev]);
  }, []);

  useEffect(() => {
    if (!session || session.finished || session.mode !== 'exam') return;
    const id = setInterval(() => {
      setSession((prev) => (!prev || prev.finished) ? prev : prev.timeLeft <= 1 ? { ...prev, timeLeft: 0, finished: true, endedAt: Date.now() } : { ...prev, timeLeft: prev.timeLeft - 1 });
    }, 1000);
    return () => clearInterval(id);
  }, [session?.finished, session?.mode]);

  useEffect(() => {
    if (!session || session.finished || activeTab !== 'practice') return;
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      const q = session.questions[session.idx];
      if (!q) return;
      const isConf = session.mode === 'learn' && Boolean(session.confirmed[q.id]);
      const map = { A: 0, '1': 0, B: 1, '2': 1, C: 2, '3': 2, D: 3, '4': 3, E: 4, '5': 4 };
      const k = e.key.toUpperCase();
      if (!isConf && map[k] !== undefined && map[k] < q.options.length) {
        e.preventDefault(); SoundEngine.click();
        setSession((p) => ({ ...p, answers: { ...p.answers, [q.id]: map[k] } }));
      } else if (e.key === 'Enter') {
        const sel = session.answers[q.id];
        if (session.mode === 'learn' && !isConf && sel === undefined) return;
        e.preventDefault();
        if (session.mode === 'learn' && !isConf) {
          if (sel === q.correctIndex) SoundEngine.ok(); else { SoundEngine.err(); recordError(q, sel); if (!isStaff) setHearts((h) => Math.max(0, h - 1)); }
          markQuestionSeen(q.id);
          setSession((p) => ({ ...p, confirmed: { ...p.confirmed, [q.id]: true } }));
        } else if (session.idx < session.questions.length - 1) setSession((p) => ({ ...p, idx: p.idx + 1 }));
        else { SoundEngine.win(); addXpAndCoins(35, 65); setSession((p) => ({ ...p, finished: true, endedAt: Date.now() })); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [session, activeTab, isStaff, recordError, addXpAndCoins]);

  useEffect(() => {
    if (gameMode !== 'triage') return;
    if (triageTime <= 0) { SoundEngine.win(); addXpAndCoins(triageScore * 5, triageScore * 12); showToast(`Triage-Rush: ${triageScore} Pkt.`); setGameMode(null); return; }
    const id = setInterval(() => setTriageTime((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [gameMode, triageTime, triageScore, addXpAndCoins, showToast]);

  const startSubtest = useCallback((subId, mode = 'learn', duelMeta = null) => {
    if (!isStaff && hearts <= 0) { showToast('Keine Herzen mehr.'); return; }
    SoundEngine.click();
    if (subId === 'fakten') { setFaktenMem(generateFaktenBatch(15)); setSession(null); return; }
    if (subId === 'sim-short' || subId === 'sim-medium' || subId === 'sim-full') {
      const tier = subId.replace('sim-', '');
      const qs = buildSimulationQuestions(tier);
      setFaktenMem(null); setHiddenOptions({});
      const simSeconds = tier === 'full' ? Math.round(298 * 60 * timeFactor) : tier === 'medium' ? Math.round(149 * 60 * timeFactor) : Math.round(qs.length * 75 * timeFactor);
      setSession({ subtest: subId, mode: 'exam', questions: qs, idx: 0, answers: {}, confirmed: {}, struck: {}, finished: false, startedAt: Date.now(), timeLeft: simSeconds, duelMeta });
      return;
    }
    const qs = buildSubtestSession(subId, subId === 'hard' ? 10 : 8, subId === 'hard');
    setHiddenOptions({});
    setSession({ subtest: subId, mode, questions: qs, idx: 0, answers: {}, confirmed: {}, struck: {}, finished: false, startedAt: Date.now(), timeLeft: Math.round(qs.length * 75 * timeFactor), duelMeta });
  }, [isStaff, hearts, showToast, timeFactor]);

  const startSimulation = (tier) => startSubtest(`sim-${tier}`, 'exam');

  const launchPlanBlock = (phaseKey, dayKey, block) => {
    SoundEngine.click();
    setActiveBlockTimer({ phase: phaseKey, dayKey, blockId: block.id, title: block.title, secondsLeft: (block.minutes || 30) * 60 });
    if (block.actionType === 'book') {
      const vol = TEXTBOOK_VOLUMES.find((v) => v.id === block.targetId) || TEXTBOOK_VOLUMES[0];
      setSelectedVolId(vol.id);
      setSelectedChapId(vol.chapters[0].id);
      setActiveTab('lehrbuch');
    } else if (block.actionType === 'tools') {
      setActiveTab('tools');
    } else if (block.actionType === 'sim') {
      setActiveTab('practice');
      startSubtest(block.targetId || 'sim-full', 'exam');
    } else {
      setActiveTab('practice');
      startSubtest(block.targetId || 'nat', 'learn');
    }
  };

  const toggleBlockDone = (phaseKey, dayKey, blockId) => {
    SoundEngine.ok();
    setTmsPlan((tp) => ({
      ...tp,
      [phaseKey]: {
        ...tp[phaseKey],
        [dayKey]: (tp[phaseKey][dayKey] || []).map((b) => (b.id === blockId ? { ...b, done: !b.done } : b))
      }
    }));
  };

  const phaseStats = useMemo(() => {
    const dayMap = tmsPlan[planPhase] || {};
    let plannedMin = 0;
    let doneMin = 0;
    let totalBlocks = 0;
    let doneBlocks = 0;
    Object.values(dayMap).forEach((list) => {
      (list || []).forEach((b) => {
        totalBlocks += 1;
        plannedMin += Number(b.minutes) || 0;
        if (b.done) { doneBlocks += 1; doneMin += Number(b.minutes) || 0; }
      });
    });
    const dayList = dayMap[selectedDay] || [];
    const dayDoneMin = dayList.filter((b) => b.done).reduce((a, b) => a + (Number(b.minutes) || 0), 0);
    const dayTotalMin = dayList.reduce((a, b) => a + (Number(b.minutes) || 0), 0);
    return { plannedMin, doneMin, totalBlocks, doneBlocks, dayDoneMin, dayTotalMin };
  }, [tmsPlan, planPhase, selectedDay]);

  const handleBuyItem = (item) => {
    if (coins < item.price) { showToast('Nicht genug Coins.'); return; }
    SoundEngine.coin();
    const nextCoins = coins - item.price;
    const nextUnlocked = unlockedItems.includes(item.id) ? unlockedItems : [...unlockedItems, item.id];
    const nextJokers = item.id === 'joker_5050' ? jokers + 3 : item.id === 'deal_week' ? jokers + 2 : jokers;
    const nextShields = (item.id === 'deal_week' || item.id === 'shield_pack') ? streakShields + 1 : streakShields;
    setCoins(nextCoins); setUnlockedItems(nextUnlocked); setJokers(nextJokers); setStreakShields(nextShields);
    syncProfile({ coins: nextCoins, unlocked_items: nextUnlocked, jokers: nextJokers, streak_shields: nextShields });
    showToast(`Gekauft: ${item.name}`);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault(); setAuthError(''); setAuthLoading(true);
    try {
      if (authMode === 'register') {
        const cleanName = authUsername.trim() || authEmail.split('@')[0];
        const { data, error } = await supabase.auth.signUp({ email: authEmail.trim(), password: authPassword, options: { data: { username: cleanName } } });
        if (error) throw error;
        if (data?.user) await supabase.from('profiles').upsert({ id: data.user.id, email: authEmail.trim(), username: cleanName, role: authEmail.trim().toLowerCase() === OWNER_ADMIN_EMAIL ? 'admin' : 'user', xp, coins, hearts, weekly_xp: weeklyXp, week_key: getCurrentWeekKey() });
        SoundEngine.win(); showToast('Konto erstellt!'); setAuthModalOpen(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: authEmail.trim(), password: authPassword });
        if (error) throw error;
        SoundEngine.ok(); showToast('Angemeldet!'); setAuthModalOpen(false);
      }
    } catch (err) { SoundEngine.err(); setAuthError(err?.message || 'Fehler.'); }
    finally { setAuthLoading(false); }
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return null;
    const hits = [];
    TEXTBOOK_VOLUMES.forEach((v) => v.chapters.forEach((c) => {
      if (c.title.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q)) hits.push({ volId: v.id, chapId: c.id, title: c.title, volTitle: v.title });
    }));
    return hits.slice(0, 6);
  }, [searchQuery]);

  if (maintenanceMode && !adminUnlocked && !isStaff) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${theme.main}`}>
        <div className={`max-w-md w-full rounded-2xl border p-8 text-center space-y-5 border-t-4 border-t-red-800 ${theme.card}`}>
          <button type="button" onClick={() => { const now = Date.now(); const recent = [...logoClicksRef.current.filter((t) => now - t <= 5000), now]; logoClicksRef.current = recent; if (recent.length >= 5) { logoClicksRef.current = []; setPinModalOpen(true); setPinError(''); } }} className="mx-auto block">
            <PulsMascot mood="neutral" size={80} className="mx-auto" />
          </button>
          <h1 className="text-2xl font-extrabold">PulsNat · Geschlossene Beta</h1>
          <p className={`text-xs ${theme.muted}`}>Zugang aktuell nur für freigeschaltete Tester und das Team.</p>
          <button type="button" onClick={() => { setAuthMode('login'); setAuthModalOpen(true); }} className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold">Team-Login</button>
        </div>
        {pinModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
            <div className={`max-w-sm w-full rounded-2xl border p-6 space-y-4 ${theme.card}`}>
              <div className="flex justify-between"><h2 className="font-extrabold text-sm flex items-center gap-1.5"><Lock className="w-4 h-4 text-blue-700" /> Admin-PIN</h2><button type="button" onClick={() => setPinModalOpen(false)}><X className="w-4 h-4" /></button></div>
              <form onSubmit={(e) => { e.preventDefault(); if (pinInput.trim() === ADMIN_SECRET_PIN) { try { sessionStorage.setItem(ADMIN_UNLOCK_KEY, 'true'); } catch {} setAdminUnlocked(true); setPinModalOpen(false); SoundEngine.win(); } else { SoundEngine.err(); setPinError('Falscher PIN.'); } }} className="space-y-3">
                <input type="password" autoFocus value={pinInput} onChange={(e) => { setPinInput(e.target.value); setPinError(''); }} className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono ${theme.sub}`} />
                {pinError && <p className="text-xs font-bold text-red-700">{pinError}</p>}
                <button type="submit" className="w-full py-2.5 rounded-xl bg-red-800 text-white text-xs font-bold">Entsperren</button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  const textSizeCls = fontSize === 'xlarge' ? 'text-lg' : fontSize === 'large' ? 'text-base' : 'text-sm';
  const currentVolume = TEXTBOOK_VOLUMES.find((v) => v.id === selectedVolId) || TEXTBOOK_VOLUMES[0];
  const currentChapter = currentVolume.chapters.find((c) => c.id === selectedChapId) || currentVolume.chapters[0];
  const letters = ['A', 'B', 'C', 'D', 'E'];
  const volCompletedCount = currentVolume.chapters.filter((ch) => completedChapters.includes(ch.id)).length;

  return (
    <div className={`min-h-screen flex flex-col font-sans ${theme.main} ${textSizeCls}`}>
      {maintenanceMode && adminUnlocked && (
        <div className="bg-blue-900 text-white text-xs font-bold py-1.5 px-4 flex justify-between">
          <span>Admin-Ansicht aktiv</span>
          <button type="button" onClick={() => { try { sessionStorage.removeItem(ADMIN_UNLOCK_KEY); } catch {} setAdminUnlocked(false); }} className="px-2 py-0.5 rounded bg-white/15 text-[11px]">Sperren</button>
        </div>
      )}
      {announcement && <div className="bg-amber-500 text-slate-950 text-xs font-extrabold py-2 px-4 text-center flex items-center justify-center gap-2"><Megaphone className="w-4 h-4" /><span>{announcement}</span></div>}

      <header className={`sticky top-0 z-30 border-b backdrop-blur ${theme.card}`}>
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={() => setActiveTab('start')} className="flex items-center gap-2 text-left">
            <PulsMascot mood="neutral" size={34} />
            <div className="leading-none"><div className="font-extrabold text-base">Puls<span className="text-red-800 dark:text-red-500">Nat</span></div><div className={`text-[10px] font-semibold ${theme.muted}`}>TMSnat Trainingsportal</div></div>
          </button>

          <div className="relative flex-1 max-w-xs min-w-[140px]">
            <Search className={`w-3.5 h-3.5 absolute left-3 top-2.5 ${theme.muted}`} />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Lehrbuch durchsuchen..." className={`w-full pl-8 pr-7 py-1.5 rounded-lg border text-xs ${theme.sub}`} />
            {searchResults && (
              <div className={`absolute left-0 right-0 top-10 rounded-xl border p-2 shadow-xl z-50 text-xs ${theme.card}`}>
                {searchResults.map((h) => (
                  <button key={h.chapId} type="button" onClick={() => { setSelectedVolId(h.volId); setSelectedChapId(h.chapId); setActiveTab('lehrbuch'); setSearchQuery(''); }} className="w-full text-left p-2 rounded-lg hover:bg-blue-500/10 block">
                    <div className="text-[10px] text-blue-700 font-bold">{h.volTitle}</div>
                    <div>{h.title}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 relative">
            {activeBlockTimer && (
              <button type="button" onClick={() => setActiveTab('plan')} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-xs font-extrabold" title={activeBlockTimer.title}>
                <Timer className="w-3.5 h-3.5" /> {formatTime(activeBlockTimer.secondsLeft)}
              </button>
            )}
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-bold ${theme.sub}`}><Heart className="w-3.5 h-3.5 text-red-700 fill-red-700" />{isStaff ? <InfinityIcon className="w-3.5 h-3.5" /> : <span>{hearts}/5</span>}</div>
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-bold ${theme.sub}`}><Coins className="w-3.5 h-3.5 text-amber-500" /><span>{coins}</span></div>
            {authUser ? (
              <button type="button" onClick={async () => { await supabase.auth.signOut(); setAuthUser(null); setDbProfile(null); }} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-bold"><User className="w-3.5 h-3.5" /><span className="hidden sm:inline">{dbProfile?.username || 'Konto'}</span><LogOut className="w-3 h-3" /></button>
            ) : (
              <button type="button" onClick={() => { setAuthMode('login'); setAuthModalOpen(true); }} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-bold"><LogIn className="w-3.5 h-3.5" /><span>Login</span></button>
            )}
            <button type="button" onClick={() => setSettingsOpen((o) => !o)} className={`p-2 rounded-lg border ${settingsOpen ? 'bg-red-800 text-white border-red-800' : theme.sub}`}><Settings className="w-4 h-4" /></button>

            {settingsOpen && (
              <div className={`absolute right-0 top-11 w-80 rounded-2xl border p-4 shadow-2xl z-50 space-y-3 text-xs ${theme.card}`}>
                <div className="flex justify-between font-extrabold text-sm"><span>Design & Audio</span><button type="button" onClick={() => setSettingsOpen(false)}><X className="w-4 h-4" /></button></div>
                <div className="grid grid-cols-2 gap-1">{Object.entries(THEMES).map(([k, val]) => <button key={k} type="button" onClick={() => setThemeKey(k)} className={`py-1.5 px-2 rounded-lg font-bold border text-left ${themeKey === k ? 'bg-red-800 text-white border-red-800' : ''}`}>{val.label}</button>)}</div>
                <div className={`p-3 rounded-xl border space-y-2 ${theme.sub}`}>
                  <div className="flex justify-between font-bold"><span className="flex items-center gap-1"><Music className="w-3.5 h-3.5 text-blue-700" /> WAV-Audio</span><button type="button" onClick={() => setMasterMute((m) => !m)} className={`px-2 py-0.5 rounded ${masterMute ? 'bg-red-800 text-white' : 'bg-emerald-600 text-white'}`}>{masterMute ? 'Stille' : 'Ton an'}</button></div>
                  <div className="flex justify-between"><span>Musik</span><button type="button" onClick={() => setMusicEnabled((m) => !m)} className={`px-2 py-0.5 rounded border font-bold ${musicEnabled ? 'bg-blue-700 text-white border-blue-700' : ''}`}>{musicEnabled ? 'Läuft' : 'Aus'}</button></div>
                  <input type="range" min="0" max="100" value={musicVolume} onChange={(e) => setMusicVolume(Number(e.target.value))} className="w-full accent-blue-700" />
                  <div className="flex justify-between"><span>Button-Sounds</span><button type="button" onClick={() => setSfxEnabled((s) => !s)} className={`px-2 py-0.5 rounded border font-bold ${sfxEnabled ? 'bg-blue-700 text-white border-blue-700' : ''}`}>{sfxEnabled ? 'An' : 'Aus'}</button></div>
                </div>
                <div className="grid grid-cols-3 gap-1">{[{ id: 'normal', l: 'Normal' }, { id: 'large', l: 'Groß' }, { id: 'xlarge', l: 'Sehr Groß' }].map((f) => <button key={f.id} type="button" onClick={() => setFontSize(f.id)} className={`py-1 rounded font-bold border ${fontSize === f.id ? 'bg-red-800 text-white border-red-800' : ''}`}>{f.l}</button>)}</div>
              </div>
            )}
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 pb-2">
          <nav className="grid grid-cols-4 sm:grid-cols-8 gap-1">
            {[
              { id: 'start', label: 'Start' },
              { id: 'plan', label: 'TMSnat-Plan' },
              { id: 'lehrbuch', label: 'Lehrbücher' },
              { id: 'practice', label: 'Üben & Sim' },
              { id: 'duel', label: 'Freunde & Duell' },
              { id: 'tools', label: 'Lern-Tools' },
              { id: 'shop', label: 'Shop & Rank' },
              { id: 'games', label: 'Games' }
            ].map((t) => <button key={t.id} type="button" onClick={() => { SoundEngine.click(); if (t.id === 'games') setGameMode(null); setActiveTab(t.id); }} className={`py-2 px-1.5 rounded-lg text-[11px] font-bold text-center ${activeTab === t.id ? 'bg-red-800 text-white' : theme.sub}`}>{t.label}</button>)}
          </nav>
        </div>
      </header>

      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className={`max-w-md w-full rounded-2xl border p-6 space-y-4 ${theme.card}`}>
            <div className="flex justify-between"><h2 className="font-extrabold text-base">{authMode === 'login' ? 'Anmelden' : 'Registrieren'}</h2><button type="button" onClick={() => setAuthModalOpen(false)}><X className="w-4 h-4" /></button></div>
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" onClick={() => setAuthMode('login')} className={`py-2 rounded-xl text-xs font-bold border ${authMode === 'login' ? 'bg-red-800 text-white border-red-800' : ''}`}>Anmelden</button>
              <button type="button" onClick={() => setAuthMode('register')} className={`py-2 rounded-xl text-xs font-bold border ${authMode === 'register' ? 'bg-blue-700 text-white border-blue-700' : ''}`}>Registrieren</button>
            </div>
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'register' && <input type="text" required value={authUsername} onChange={(e) => setAuthUsername(e.target.value)} placeholder="Anzeigename..." className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${theme.sub}`} />}
              <input type="email" required value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="E-Mail..." className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${theme.sub}`} />
              <input type="password" required minLength={6} value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} placeholder="Passwort..." className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${theme.sub}`} />
              {authError && <p className="text-xs font-bold text-red-700">{authError}</p>}
              <button type="submit" disabled={authLoading} className="w-full py-2.5 rounded-xl bg-red-800 text-white text-xs font-bold">{authLoading ? 'Bitte warten...' : 'Bestätigen'}</button>
            </form>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {activeTab === 'start' && (
          <div className="space-y-6">
            <section className={`rounded-2xl border p-6 border-l-4 border-l-red-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${theme.card}`}>
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900"><ShieldCheck className="w-3.5 h-3.5" /> 3-Phasen-TMSnat-Lernplan integriert</div>
                <h1 className="text-2xl sm:text-3xl font-extrabold">Willkommen bei PulsNat.</h1>
                <p className={`max-w-2xl ${theme.muted}`}>Starte direkt in deinen 3-Phasen-Lernplan (Tag 1–6 + Langer Tag), hake deine Einheiten ab und behalte Tages- und Wochenminuten im Blick.</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setActiveTab('plan')} className="px-4 py-2.5 rounded-xl bg-red-800 text-white font-bold text-xs flex items-center gap-1.5"><Calendar className="w-4 h-4" /> Zum TMSnat-Lernplan</button>
                  <button type="button" onClick={() => setActiveTab('lehrbuch')} className="px-4 py-2.5 rounded-xl bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5"><BookOpen className="w-4 h-4" /> 4 Lehrbücher</button>
                  <button type="button" onClick={() => setActiveTab('duel')} className="px-4 py-2.5 rounded-xl border font-bold text-xs flex items-center gap-1.5"><Swords className="w-4 h-4 text-blue-700" /> Freunde & Duell</button>
                </div>
              </div>
              <div className="flex items-center gap-4 self-center">
                <button type="button" onClick={() => setActiveTab('shop')} className={`p-3 rounded-2xl border flex items-center gap-3 text-left hover:border-red-800 transition ${theme.sub}`} title="Charakter bearbeiten">
                  <MiniAvatar config={avatarConfig} size={64} />
                  <div className="text-xs">
                    <div className="font-extrabold">{dbProfile?.username || 'Dein Charakter'}</div>
                    <div className="text-[11px] font-bold text-red-800 dark:text-red-400">{avatarConfig.title || 'Ersthelfer'}</div>
                    <div className={`text-[10px] mt-0.5 ${theme.muted}`}>Im Editor anpassen →</div>
                  </div>
                </button>
                <PulsMascot mood="happy" size={76} className="hidden sm:block" />
              </div>
            </section>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className={`rounded-2xl border p-4 ${theme.card}`}><div className={`text-xs font-bold ${theme.muted}`}>Aktuelle Phase erledigt</div><div className="text-2xl font-extrabold text-emerald-600 mt-1">{phaseStats.doneMin} / {phaseStats.plannedMin} Min.</div></div>
              <div className={`rounded-2xl border p-4 ${theme.card}`}><div className={`text-xs font-bold ${theme.muted}`}>Wochen-XP ({weekKey})</div><div className="text-2xl font-extrabold text-blue-700 dark:text-blue-400 mt-1">{weeklyXp} XP</div></div>
              <div className={`rounded-2xl border p-4 ${theme.card}`}><div className={`text-xs font-bold ${theme.muted}`}>Freunde</div><div className="text-2xl font-extrabold mt-1">{friends.length}</div></div>
              <div className={`rounded-2xl border p-4 ${theme.card}`}><div className={`text-xs font-bold ${theme.muted}`}>Joker & Eis-Packs</div><div className="text-2xl font-extrabold text-amber-600 mt-1">{jokers} · {streakShields}</div></div>
            </div>
          </div>
        )}

        {activeTab === 'plan' && (
          <div className="space-y-5">
            <div className={`rounded-2xl border p-5 space-y-4 ${theme.card}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-extrabold flex items-center gap-2"><Calendar className="w-5 h-5 text-red-700" /> DEIN TMSnat-Lernplan (3 Phasen)</h1>
                  <p className={`text-xs ${theme.muted}`}>Klick auf „Starten“ öffnet direkt das jeweilige Fach/Tool inkl. Minutentimer und hakt den Block ab.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">Heute: {phaseStats.dayDoneMin}/{phaseStats.dayTotalMin} Min.</span>
                  <span className="px-3 py-1.5 rounded-xl bg-blue-500/15 text-blue-700 dark:text-blue-400">Woche: {phaseStats.doneMin}/{phaseStats.plannedMin} Min. ({phaseStats.doneBlocks}/{phaseStats.totalBlocks})</span>
                  <button type="button" onClick={() => { setTmsPlan(DEFAULT_TMSNAT_PLAN); showToast('Original-TMSnat-Plan wiederhergestellt.'); }} className="px-2.5 py-1.5 rounded-xl border flex items-center gap-1"><RotateCcw className="w-3.5 h-3.5" /> Reset</button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                {[
                  { id: 'phase1', title: 'Phase 1 – Lernphase (1–2 Monate)', sub: 'Ca. 40 Lerntage · 1,5–2,5 h/Tag · Mind. 25 Seiten/Tag + 15–50 Lernkarten + Die Anleitung' },
                  { id: 'phase2', title: 'Phase 2 – Trainingsphase (2–3 Monate)', sub: '60–90 Lerntage · 1,5–2,5 h/Tag · Tag 1–6 + Langer Tag inkl. Nachbereitung' },
                  { id: 'phase3', title: 'Phase 3 – Simulationsphase (1 Monat)', sub: '1,5–2,5 h/Tag · 3–4× komplette Testtag-Simulation (298 Min.) + Ruhe-Regel vor Testtag' }
                ].map((ph) => (
                  <button key={ph.id} type="button" onClick={() => { SoundEngine.click(); setPlanPhase(ph.id); }} className={`p-3.5 rounded-2xl border text-left transition ${planPhase === ph.id ? 'bg-red-800 text-white border-red-800' : theme.sub}`}>
                    <div className="font-extrabold">{ph.title}</div>
                    <div className={`text-[11px] mt-1 ${planPhase === ph.id ? 'text-red-100' : theme.muted}`}>{ph.sub}</div>
                  </button>
                ))}
              </div>

              <div className={`p-3.5 rounded-xl border text-xs flex items-start gap-2 ${theme.sub}`}>
                <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  {planPhase === 'phase1' && 'Regel Phase 1: Wähle ein Naturwissenschaftsbuch (Bio, Chemie, Physik), arbeite es durch (mind. 25 Seiten/Tag), danach „Die Anleitung“ und täglich 15–50 Lernkarten.'}
                  {planPhase === 'phase2' && 'Regel Phase 2: Plane zu Wochenbeginn, an welchem Wochentag du Tag 1 bis Tag 6 + Langer Tag bearbeitest. Tag 5 dient zum Wiederholen, Nachlesen und Schließen von Wissenslücken.'}
                  {planPhase === 'phase3' && 'Regel Phase 3: Ersetze den Langen Tag 3–4× durch eine komplette Testtag-Simulation (298 Min. + Pause). Fakten lernen mindestens 3 Tage vorher beenden, 1 Tag vorher entspannen.'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
              {PLAN_DAYS.map((d) => {
                const list = (tmsPlan[planPhase] && tmsPlan[planPhase][d.key]) || [];
                const done = list.filter((b) => b.done).length;
                const mins = list.reduce((a, b) => a + (Number(b.minutes) || 0), 0);
                return (
                  <button key={d.key} type="button" onClick={() => setSelectedDay(d.key)} className={`p-3 rounded-2xl border text-left ${selectedDay === d.key ? 'bg-blue-700 text-white border-blue-700' : theme.card}`}>
                    <div className="font-extrabold text-xs">{d.label}</div>
                    <div className={`text-[11px] mt-1 ${selectedDay === d.key ? 'text-blue-100' : theme.muted}`}>{done}/{list.length} · {mins} Min.</div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className={`lg:col-span-2 rounded-2xl border p-5 space-y-3 ${theme.card}`}>
                <div className="flex justify-between items-center">
                  <h2 className="font-extrabold text-base">{PLAN_DAYS.find((d) => d.key === selectedDay)?.label} · {planPhase.toUpperCase()}</h2>
                  {activeBlockTimer && (
                    <button type="button" onClick={() => setActiveBlockTimer(null)} className="text-xs font-bold text-red-700 underline">Timer stoppen</button>
                  )}
                </div>

                {((tmsPlan[planPhase] && tmsPlan[planPhase][selectedDay]) || []).map((block) => (
                  <div key={block.id} className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${theme.sub}`}>
                    <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                      <button type="button" onClick={() => toggleBlockDone(planPhase, selectedDay, block.id)} className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${block.done ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-400'}`}>
                        {block.done && <Check className="w-4 h-4" />}
                      </button>
                      <div>
                        <div className={`font-extrabold text-sm ${block.done ? 'line-through opacity-60' : ''}`}>{block.title}</div>
                        <div className={`text-xs ${theme.muted}`}>Richtzeit: ca. {block.minutes} Min. · {block.done ? 'Abgeschlossen ✓' : 'Offen'}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => launchPlanBlock(planPhase, selectedDay, block)} className="px-3.5 py-2 rounded-xl bg-red-800 text-white text-xs font-bold flex items-center gap-1"><Play className="w-3.5 h-3.5" /> Starten</button>
                      <button type="button" onClick={() => setTmsPlan((tp) => ({ ...tp, [planPhase]: { ...tp[planPhase], [selectedDay]: tp[planPhase][selectedDay].filter((b) => b.id !== block.id) } }))} className="p-2 text-red-700"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                if (!newBlockTitle.trim()) return;
                const entry = { id: `blk-${Date.now()}`, title: newBlockTitle.trim(), actionType: newBlockAction, targetId: newBlockTarget, minutes: Math.max(5, Number(newBlockMinutes) || 30), done: false };
                setTmsPlan((tp) => ({ ...tp, [planPhase]: { ...tp[planPhase], [selectedDay]: [...(tp[planPhase][selectedDay] || []), entry] } }));
                setNewBlockTitle('');
                SoundEngine.ok();
                showToast('Eigener Lernblock ergänzt.');
              }} className={`rounded-2xl border p-5 space-y-3 h-fit ${theme.card}`}>
                <h3 className="font-extrabold text-sm">Eigenen Block ergänzen</h3>
                <input value={newBlockTitle} onChange={(e) => setNewBlockTitle(e.target.value)} placeholder="z. B. Bio Kapitel 2.3 + Karten" className={`w-full px-3 py-2 rounded-xl border text-xs ${theme.sub}`} />
                <select value={newBlockAction} onChange={(e) => setNewBlockAction(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${theme.sub}`}>
                  <option value="subtest">Untertest-Training starten</option>
                  <option value="book">Lehrbuch öffnen</option>
                  <option value="sim">Simulation starten</option>
                  <option value="tools">Lern-Tools öffnen</option>
                </select>
                {newBlockAction === 'subtest' && (
                  <select value={newBlockTarget} onChange={(e) => setNewBlockTarget(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${theme.sub}`}>
                    {SUBTESTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                )}
                {newBlockAction === 'book' && (
                  <select value={newBlockTarget} onChange={(e) => setNewBlockTarget(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${theme.sub}`}>
                    {TEXTBOOK_VOLUMES.map((v) => <option key={v.id} value={v.id}>{v.title}</option>)}
                  </select>
                )}
                {newBlockAction === 'sim' && (
                  <select value={newBlockTarget} onChange={(e) => setNewBlockTarget(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${theme.sub}`}>
                    <option value="sim-short">Kurz-Simulation</option>
                    <option value="sim-medium">Mittel-Simulation (149 Min.)</option>
                    <option value="sim-full">Lang-Simulation (298 Min.)</option>
                  </select>
                )}
                <input type="number" min="5" max="360" value={newBlockMinutes} onChange={(e) => setNewBlockMinutes(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${theme.sub}`} />
                <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1"><Plus className="w-4 h-4" /> Hinzufügen</button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'duel' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className={`rounded-2xl border p-5 space-y-4 ${theme.card}`}>
              <h2 className="font-extrabold text-base flex items-center gap-2"><Users className="w-4 h-4 text-blue-700" /> Freunde-Liste</h2>
              <form onSubmit={(e) => {
                e.preventDefault();
                const name = friendNameInput.trim();
                if (!name) return;
                setFriends((f) => [...f, { id: `fr-${Date.now()}`, name }]);
                setFriendNameInput('');
                SoundEngine.ok();
              }} className="flex gap-2">
                <input value={friendNameInput} onChange={(e) => setFriendNameInput(e.target.value)} placeholder="Name oder Einladecode..." className={`flex-1 px-3 py-2 rounded-xl border text-xs ${theme.sub}`} />
                <button type="submit" className="px-3 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold">Adden</button>
              </form>
              <div className="space-y-2 text-xs">
                {friends.length === 0 ? <p className={theme.muted}>Noch keine Freunde hinzugefügt. Wettkämpfe sind nur mit Freunden aus deiner Liste möglich.</p> : friends.map((fr) => (
                  <div key={fr.id} className={`p-3 rounded-xl border flex items-center justify-between ${theme.sub}`}>
                    <span className="font-bold">{fr.name}</span>
                    <button type="button" onClick={() => setDuelOpponent(fr.name)} className="px-2.5 py-1 rounded-lg bg-red-800 text-white font-bold">Wählen</button>
                  </div>
                ))}
              </div>
            </div>

            <div className={`lg:col-span-2 rounded-2xl border p-5 space-y-4 ${theme.card}`}>
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h2 className="font-extrabold text-base flex items-center gap-2"><Swords className="w-4 h-4 text-red-700" /> Freunde-Wettkampf</h2>
                <div className="flex gap-1.5 text-xs font-bold">
                  <button type="button" onClick={() => setDuelMode('pass')} className={`px-3 py-1.5 rounded-xl border ${duelMode === 'pass' ? 'bg-red-800 text-white border-red-800' : ''}`}>Gleicher Bildschirm</button>
                  <button type="button" onClick={() => setDuelMode('online')} className={`px-3 py-1.5 rounded-xl border ${duelMode === 'online' ? 'bg-blue-700 text-white border-blue-700' : ''}`}>Online-Raum</button>
                </div>
              </div>
              <div className="text-xs font-bold">Gewählter Freund: <span className="text-blue-700 dark:text-blue-400">{duelOpponent || 'Keiner gewählt'}</span></div>
              {duelMode === 'pass' ? (
                <div className="space-y-3 text-xs">
                  <p className={theme.muted}>Runde 1: Du absolvierst die Kurz-Simulation. Danach übergibst du das Gerät an deinen Freund für Runde 2 – am Ende steht der direkte Vergleich.</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className={`p-3.5 rounded-xl border ${theme.sub}`}><strong>Du (Runde 1):</strong> {passScores.p1 ?? 'Noch offen'} %</div>
                    <div className={`p-3.5 rounded-xl border ${theme.sub}`}><strong>{duelOpponent || 'Freund'} (Runde 2):</strong> {passScores.p2 ?? 'Noch offen'} %</div>
                  </div>
                  <button type="button" disabled={!duelOpponent} onClick={() => { setActiveTab('practice'); startSubtest('sim-short', 'exam', { type: 'pass', opponent: duelOpponent, turn: passScores.p1 === null ? 1 : 2 }); }} className="px-4 py-2.5 rounded-xl bg-red-800 disabled:opacity-40 text-white font-bold">
                    {passScores.p1 === null ? 'Runde 1 starten (Du)' : 'Runde 2 starten (Freund)'}
                  </button>
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  <p className={theme.muted}>Gemeinsamer Raum-Code für gleichzeitige Simulationen mit demselben Aufgaben-Set.</p>
                  <div className="flex gap-2">
                    <input value={duelRoomCode} onChange={(e) => setDuelRoomCode(e.target.value)} className={`px-3 py-2 rounded-xl border font-mono ${theme.sub}`} />
                    <button type="button" disabled={!duelOpponent} onClick={() => { setActiveTab('practice'); startSubtest('sim-short', 'exam', { type: 'online', opponent: duelOpponent, room: duelRoomCode }); }} className="px-4 py-2 rounded-xl bg-blue-700 disabled:opacity-40 text-white font-bold">Raum starten</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'lehrbuch' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {TEXTBOOK_VOLUMES.map((vol) => (
                <button key={vol.id} type="button" onClick={() => { SoundEngine.click(); setSelectedVolId(vol.id); setSelectedChapId(vol.chapters[0].id); }} className={`p-3.5 rounded-2xl border text-left ${selectedVolId === vol.id ? 'bg-red-800 text-white border-red-800' : theme.card}`}>
                  <div className="font-extrabold text-xs">{vol.title}</div>
                  <div className={`text-[11px] mt-0.5 ${selectedVolId === vol.id ? 'text-red-100' : theme.muted}`}>{vol.chapters.length} Kapitel</div>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
              <aside className={`rounded-2xl border p-4 space-y-2 h-fit ${theme.card}`}>
                <div className="flex items-center justify-between text-[11px] font-extrabold pb-2 border-b border-slate-200 dark:border-slate-800">
                  <span>Kapitel-Checkliste</span>
                  <span className="text-emerald-600">{volCompletedCount}/{currentVolume.chapters.length} ✓</span>
                </div>
                {currentVolume.chapters.map((ch) => (
                  <button key={ch.id} type="button" onClick={() => { SoundEngine.click(); setSelectedChapId(ch.id); }} className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 ${ch.id === currentChapter.id ? 'bg-blue-700 text-white' : theme.sub}`}>
                    <span className="truncate">{ch.title}</span>
                    {completedChapters.includes(ch.id) && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                ))}
              </aside>
              <article className={`lg:col-span-3 rounded-2xl border p-6 space-y-5 ${theme.card}`}>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4 border-slate-200 dark:border-slate-800">
                  <div><div className="text-xs font-bold text-blue-700">{currentVolume.subtitle}</div><h1 className="text-xl font-extrabold mt-1">{currentChapter.title}</h1></div>
                  <button type="button" onClick={() => { if (!completedChapters.includes(currentChapter.id)) { setCompletedChapters((p) => [...p, currentChapter.id]); addXpAndCoins(15, 30); SoundEngine.win(); showToast('+30 XP!'); } }} className="px-4 py-2 rounded-xl bg-red-800 text-white text-xs font-bold">
                    {completedChapters.includes(currentChapter.id) ? 'Abgeschlossen ✓' : 'Als gelernt markieren (+30 XP)'}
                  </button>
                </div>
                <p className={theme.muted}>{currentChapter.summary}</p>
                <TextbookDiagram diagramId={currentChapter.diagramId} darkMode={isDark} />
                <div className="p-4 rounded-xl border-l-4 border-l-red-800 bg-red-500/10 text-xs font-semibold">{currentChapter.classicBox}</div>
                <ul className="list-disc pl-5 space-y-1.5 text-sm">{currentChapter.keyPoints.map((pt, i) => <li key={i}>{pt}</li>)}</ul>
                <div className="p-4 rounded-xl border border-blue-700/30 bg-blue-500/10 text-xs"><strong>Eselsbrücke:</strong> {currentChapter.mnemonic}</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {currentChapter.flashcards.map((fc, idx) => (
                    <div key={idx} className={`p-4 rounded-xl border text-xs space-y-1.5 ${theme.sub}`}>
                      <div className="font-extrabold">{fc.q}</div>
                      <div className="text-emerald-700 dark:text-emerald-400 font-semibold">{fc.a}</div>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          </div>
        )}

        {activeTab === 'practice' && (
          <div className="space-y-5">
            {!session && !faktenMem && (
              <>
                <div className={`rounded-2xl border p-5 space-y-3 ${theme.card}`}>
                  <h2 className="font-extrabold text-base flex items-center gap-2"><Clock className="w-4 h-4 text-red-700" /> 3-Stufen-Simulationen</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    {[
                      { tier: 'short', title: 'Kurz-Simulation', desc: '12 Aufgaben · ~15 Min.' },
                      { tier: 'medium', title: 'Mittel-Simulation', desc: 'Halbe TMS-Länge · 149 Min.' },
                      { tier: 'full', title: 'Lang-Simulation (1:1 TMS)', desc: 'Volle TMS-Prüfungszeit · 298 Min.' }
                    ].map((s) => <button key={s.tier} type="button" onClick={() => startSimulation(s.tier)} className={`p-4 rounded-xl border text-left ${theme.sub}`}><div className="font-extrabold text-sm">{s.title}</div><div className={theme.muted}>{s.desc}</div></button>)}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {SUBTESTS.map((st) => (
                    <div key={st.id} className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${theme.card}`}>
                      <div><h3 className="font-extrabold text-sm">{st.name}</h3><p className={`text-xs mt-1 ${theme.muted}`}>{st.short}</p></div>
                      <div className="grid grid-cols-2 gap-1.5 text-xs font-bold">
                        <button type="button" onClick={() => startSubtest(st.id, 'learn')} className="py-2 rounded-xl bg-red-800 text-white">Lernen</button>
                        <button type="button" onClick={() => startSubtest(st.id, 'exam')} className="py-2 rounded-xl bg-blue-700 text-white">Zeitdruck</button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {faktenMem && (
              <div className={`rounded-2xl border p-6 space-y-4 ${theme.card}`}>
                <div className="flex justify-between items-center gap-2">
                  <h2 className="font-extrabold text-base">Fakten lernen – Einprägephase (15 Patienten · 6 Min.)</h2>
                  <button type="button" onClick={() => { const qs = generateFaktenQuestions(faktenMem); setFaktenMem(null); setSession({ subtest: 'fakten', mode: 'exam', questions: qs, idx: 0, answers: {}, confirmed: {}, struck: {}, finished: false, startedAt: Date.now(), timeLeft: 7 * 60 }); }} className="px-4 py-2.5 rounded-xl bg-red-800 text-white text-xs font-bold">Reproduktionsphase (7 Min.)</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {faktenMem.map((p) => <div key={p.id} className={`p-3.5 rounded-xl border text-xs ${theme.sub}`}><div className="font-extrabold">{p.name} ({p.age} J.)</div><div>{p.job} · {p.trait}</div><div className="font-bold text-red-800">{p.diag}</div></div>)}
                </div>
              </div>
            )}

            {session && !session.finished && (() => {
              const q = session.questions[session.idx];
              const sel = session.answers[q.id];
              const isConf = session.mode === 'learn' && Boolean(session.confirmed[q.id]);
              const struck = session.struck[q.id] || [];
              const hidden = hiddenOptions[q.id] || [];
              return (
                <div className="max-w-3xl mx-auto space-y-4">
                  <div className={`rounded-2xl border p-4 flex justify-between items-center ${theme.card}`}>
                    <div className="flex items-center gap-2"><button type="button" onClick={() => setSession(null)} className="text-xs font-bold underline">Beenden</button><span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-900">{session.idx + 1} / {session.questions.length}</span></div>
                    <div className="flex items-center gap-2">
                      {session.mode === 'learn' && <button type="button" onClick={() => { if (jokers <= 0 || hidden.length > 0) return; const wrong = q.options.map((_, i) => i).filter((i) => i !== q.correctIndex).slice(0, 2); setHiddenOptions((p) => ({ ...p, [q.id]: wrong })); const nj = jokers - 1; setJokers(nj); syncProfile({ jokers: nj }); }} className="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> 50/50 ({jokers})</button>}
                      {session.mode === 'exam' && <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-red-800 text-white">{formatTime(session.timeLeft)}</span>}
                    </div>
                  </div>
                  <div className={`rounded-2xl border p-5 space-y-4 ${theme.card}`}>
                    {q.passage && <div className={`p-3.5 rounded-xl border text-xs ${theme.sub}`}>{q.passage.map((s, si) => <span key={si} onClick={() => setHlMap((m) => ({ ...m, [`${q.id}-${si}`]: !m[`${q.id}-${si}`] }))} className={`cursor-pointer mr-1 ${hlMap[`${q.id}-${si}`] ? 'bg-amber-300 text-slate-950' : ''}`}>{s}</span>)}</div>}
                    {q.chartMeta && <StudyChart meta={q.chartMeta} darkMode={isDark} />}
                    <h2 className="font-bold text-base whitespace-pre-line">{q.stem}</h2>
                    <div className="space-y-2">
                      {q.options.map((opt, idx) => hidden.includes(idx) ? null : (
                        <div key={idx} className="flex gap-1.5">
                          <button type="button" disabled={isConf} onClick={() => { SoundEngine.click(); setSession((p) => ({ ...p, answers: { ...p.answers, [q.id]: idx } })); }} className={`flex-1 text-left p-3 rounded-xl border-2 flex items-start gap-3 ${isConf ? idx === q.correctIndex ? 'border-emerald-600 bg-emerald-500/15' : idx === sel ? 'border-red-600 bg-red-500/15' : 'border-slate-300/40' : idx === sel ? 'border-red-800 bg-red-500/10' : 'border-slate-300/50'}`}>
                            <span className={`w-6 h-6 rounded text-xs font-bold flex items-center justify-center ${theme.sub}`}>{letters[idx]}</span>
                            <span className={struck.includes(idx) ? 'line-through opacity-40' : ''}>{opt}</span>
                          </button>
                          <button type="button" onClick={() => setSession((p) => ({ ...p, struck: { ...p.struck, [q.id]: struck.includes(idx) ? struck.filter((x) => x !== idx) : [...struck, idx] } }))} className={`px-2.5 rounded-xl border ${theme.sub}`}><Strikethrough className="w-4 h-4" /></button>
                        </div>
                      ))}
                    </div>
                    {isConf && <div className={`p-3.5 rounded-xl text-xs ${theme.sub}`}><strong>Lösungsweg:</strong> {q.solutionSteps}</div>}
                    <div className="flex justify-end">
                      <button type="button" disabled={session.mode === 'learn' && !isConf && sel === undefined} onClick={() => {
                        if (session.mode === 'learn' && !isConf) {
                          if (sel === q.correctIndex) SoundEngine.ok(); else { SoundEngine.err(); recordError(q, sel); if (!isStaff) setHearts((h) => Math.max(0, h - 1)); }
                          markQuestionSeen(q.id); setSession((p) => ({ ...p, confirmed: { ...p.confirmed, [q.id]: true } }));
                        } else if (session.idx < session.questions.length - 1) setSession((p) => ({ ...p, idx: p.idx + 1 }));
                        else {
                          SoundEngine.win(); addXpAndCoins(35, 65);
                          const correct = session.questions.filter((item) => session.answers[item.id] === item.correctIndex).length;
                          const pct = Math.round((correct / session.questions.length) * 100);
                          if (session.duelMeta?.type === 'pass') setPassScores((ps) => session.duelMeta.turn === 1 ? { ...ps, p1: pct } : { ...ps, p2: pct });
                          setSession((p) => ({ ...p, finished: true, endedAt: Date.now() }));
                        }
                      }} className="px-5 py-2.5 rounded-xl bg-red-800 disabled:opacity-40 text-white font-bold text-xs">{session.mode === 'learn' && !isConf ? 'Prüfen' : 'Weiter'}</button>
                    </div>
                  </div>
                </div>
              );
            })()}

            {session && session.finished && (() => {
              const correct = session.questions.filter((q) => session.answers[q.id] === q.correctIndex).length;
              const pct = Math.round((correct / session.questions.length) * 100);
              const estSw = Math.min(130, Math.max(70, Math.round(70 + (pct / 100) * 60)));
              return (
                <div className={`max-w-lg mx-auto rounded-2xl border p-7 text-center space-y-4 ${theme.card}`}>
                  <h2 className="text-xl font-extrabold">Auswertung</h2>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className={`p-3 rounded-xl ${theme.sub}`}><div className="text-lg font-extrabold text-red-800">{correct}/{session.questions.length}</div><div>{pct} %</div></div>
                    <div className={`p-3 rounded-xl ${theme.sub}`}><div className="text-lg font-extrabold text-blue-700">SW {estSw}</div><div>PR ~{swToPr(estSw)} %</div></div>
                  </div>
                  <button type="button" onClick={() => { setSession(null); if (session.duelMeta) setActiveTab('duel'); }} className="px-5 py-2.5 rounded-xl bg-red-800 text-white font-bold text-xs">Zurück</button>
                </div>
              );
            })()}
          </div>
        )}

        {activeTab === 'tools' && (
          <LearningTools darkMode={isDark} completedChapters={completedChapters} errorBook={errorBook} onHealError={(errId) => { setErrorBook((prev) => prev.map((e) => e.id === errId ? { ...e, stage: Math.min(3, (e.stage ?? 0) + 1) } : e)); addXpAndCoins(10, 20); }} onAddXpCoins={addXpAndCoins} onShowToast={showToast} />
        )}

        {activeTab === 'shop' && (
          <ShopAndSocial
            darkMode={isDark}
            supabase={supabase}
            authUser={authUser}
            isStaff={isStaff}
            coins={coins}
            xp={xp}
            weeklyXp={weeklyXp}
            weeklyWins={weeklyWins}
            jokers={jokers}
            streakShields={streakShields}
            unlockedItems={unlockedItems}
            avatarConfig={avatarConfig}
            onUpdateAvatar={(cfg) => { setAvatarConfig(cfg); syncProfile({ avatar_config: cfg }, true); }}
            onBuyItem={handleBuyItem}
            ranking={ranking}
            onRefreshRanking={fetchRanking}
            maintenanceMode={maintenanceMode}
            announcement={announcement}
            onSaveAppSettings={async (patch) => {
              const { error } = await supabase.from('app_settings').upsert({ id: 1, ...patch, updated_at: new Date().toISOString() });
              if (error) {
                SoundEngine.err();
                showToast(`Banner-Fehler: ${error.message}`);
                return;
              }
              setMaintenanceMode(Boolean(patch.maintenance_mode));
              setAnnouncement(patch.announcement || '');
              SoundEngine.win();
              showToast('Admin-Einstellungen & Banner gespeichert ✓');
            }}
            feedbackList={feedbackList}
            onSubmitFeedback={async ({ category, page, message }) => {
              const { error } = await supabase.from('feedback_reports').insert({ user_id: authUser?.id || null, user_email: authUser?.email || 'Gast', username: dbProfile?.username || 'Tester', category, page, message });
              if (error) {
                SoundEngine.err();
                showToast(`Feedback-Fehler: ${error.message}`);
                return;
              }
              SoundEngine.win();
              showToast('Feedback erfolgreich gesendet ✓');
              if (isStaff) fetchFeedback();
            }}
            onMarkFeedbackDone={async (id, status) => {
              const { error } = await supabase.from('feedback_reports').update({ status }).eq('id', id);
              if (error) { showToast(`Status-Fehler: ${error.message}`); return; }
              fetchFeedback();
            }}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'games' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-extrabold text-base flex items-center gap-2"><Gamepad2 className="w-5 h-5 text-red-700" /> Klinik-Mini-Games</h2>
                {gameMode && (
                  <button type="button" onClick={() => { SoundEngine.click(); setGameMode(null); }} className="px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 hover:bg-red-800 hover:text-white transition">
                    <ArrowLeft className="w-3.5 h-3.5" /> Zurück zur Auswahl
                  </button>
                )}
              </div>
              {gameMode === 'nachtschicht' && nightQ && (
                <div className={`rounded-2xl border p-5 space-y-3 ${theme.card}`}>
                  <div className="flex justify-between text-xs font-bold"><span>Nachtschicht · {nightHour}/12</span><button type="button" onClick={() => setGameMode(null)} className="underline">Beenden</button></div>
                  <p className="font-bold text-sm">{nightQ.stem}</p>
                  {nightQ.options.map((o, idx) => <button key={idx} type="button" onClick={() => { if (idx === nightQ.correctIndex) { SoundEngine.ok(); setNightHour((h) => h + 1); addXpAndCoins(8, 15); setNightQ(buildSubtestSession('quanti', 1)[0]); } else { SoundEngine.err(); recordError(nightQ, idx); } }} className={`w-full text-left p-2.5 rounded-xl border text-xs ${theme.sub}`}>{o}</button>)}
                </div>
              )}
              {gameMode === 'matrix' && (
                <div className={`rounded-2xl border p-5 space-y-3 text-center ${theme.card}`}>
                  <div className="flex flex-wrap justify-between items-center gap-2 text-xs font-bold">
                    <span>Synapsen-Matrix · Level {matrixLevel}</span>
                    <span className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-blue-500/15 text-blue-700 dark:text-blue-400">Score: {matrixScore}</span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center gap-1"><Trophy className="w-3 h-3" /> Best: {matrixHighscore}</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 max-w-[240px] mx-auto">
                    {Array.from({ length: 16 }, (_, i) => {
                      const active = (matrixShowing && matrixPattern.includes(i)) || matrixPicked.includes(i);
                      return <button key={i} type="button" disabled={matrixShowing} onClick={() => {
                        if (matrixPattern.includes(i)) {
                          SoundEngine.ok();
                          const next = [...new Set([...matrixPicked, i])];
                          setMatrixPicked(next);
                          if (next.length === matrixPattern.length) {
                            const nextScore = matrixScore + matrixLevel * 10;
                            setMatrixScore(nextScore);
                            if (nextScore > matrixHighscore) setMatrixHighscore(nextScore);
                            addXpAndCoins(12, 20);
                            const nl = matrixLevel + 1;
                            const s = new Set();
                            while (s.size < Math.min(8, 2 + nl)) s.add(Math.floor(Math.random() * 16));
                            setMatrixLevel(nl); setMatrixPattern(Array.from(s)); setMatrixPicked([]); setMatrixShowing(true);
                            setTimeout(() => setMatrixShowing(false), 1400);
                          }
                        } else {
                          SoundEngine.err();
                          showToast(`Synapsen-Matrix beendet! Score: ${matrixScore}`);
                          setGameMode(null);
                        }
                      }} className={`aspect-square rounded-xl border ${active ? 'bg-blue-700' : theme.sub}`} />;
                    })}
                  </div>
                </div>
              )}
              {gameMode === 'triage' && (
                <div className={`rounded-2xl border p-5 space-y-3 ${theme.card}`}>
                  <div className="flex justify-between text-xs font-extrabold"><span>Triage-Rush · {triageScore} Pkt.</span><span className="px-2 py-0.5 rounded bg-red-800 text-white font-mono">{triageTime}s</span></div>
                  <div className={`p-3.5 rounded-xl border text-xs font-bold ${theme.sub}`}>{triageCase.text}</div>
                  <div className="grid grid-cols-3 gap-2 text-xs font-extrabold">
                    {[{ id: 'rot', l: 'ROT', cls: 'bg-red-700 text-white' }, { id: 'gelb', l: 'GELB', cls: 'bg-amber-500 text-slate-950' }, { id: 'gruen', l: 'GRÜN', cls: 'bg-emerald-600 text-white' }].map((b) => <button key={b.id} type="button" onClick={() => { if (b.id === triageCase.level) { SoundEngine.ok(); setTriageScore((s) => s + 1); } else { SoundEngine.err(); showToast(triageCase.reason); } setTriageCase(TRIAGE_CASES[Math.floor(Math.random() * TRIAGE_CASES.length)]); }} className={`py-2.5 rounded-xl ${b.cls}`}>{b.l}</button>)}
                  </div>
                </div>
              )}
              {!gameMode && (
                <div className="space-y-3">
                  <button type="button" onClick={() => { setNightHour(0); setNightQ(buildSubtestSession('quanti', 1)[0]); setGameMode('nachtschicht'); }} className={`w-full p-4 rounded-2xl border text-left flex justify-between items-center ${theme.card}`}><div><div className="font-extrabold text-sm">Nachtschicht</div><div className={`text-xs ${theme.muted}`}>12 Stunden Klinik-Rechenfälle</div></div><span className="px-3 py-1.5 rounded-xl bg-red-800 text-white text-xs font-bold">Start</span></button>
                  <button type="button" onClick={() => { const s = new Set(); while (s.size < 3) s.add(Math.floor(Math.random() * 16)); setMatrixLevel(1); setMatrixScore(0); setMatrixPattern(Array.from(s)); setMatrixPicked([]); setMatrixShowing(true); setGameMode('matrix'); setTimeout(() => setMatrixShowing(false), 1400); }} className={`w-full p-4 rounded-2xl border text-left flex justify-between items-center ${theme.card}`}><div><div className="font-extrabold text-sm">Synapsen-Matrix (4×4)</div><div className={`text-xs ${theme.muted}`}>Visuelles Arbeitsgedächtnis · Highscore: {matrixHighscore}</div></div><span className="px-3 py-1.5 rounded-xl bg-blue-700 text-white text-xs font-bold">Start</span></button>
                  <button type="button" onClick={() => { setTriageTime(30); setTriageScore(0); setTriageCase(TRIAGE_CASES[0]); setGameMode('triage'); }} className={`w-full p-4 rounded-2xl border text-left flex justify-between items-center ${theme.card}`}><div><div className="font-extrabold text-sm">Triage-Rush (30s)</div><div className={`text-xs ${theme.muted}`}>Notaufnahme-Priorisierung</div></div><span className="px-3 py-1.5 rounded-xl bg-blue-700 text-white text-xs font-bold">Start</span></button>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <h2 className="font-extrabold text-base flex items-center gap-2"><MessageSquare className="w-5 h-5 text-blue-700" /> KI-Coach Puls</h2>
              {isExamRunning ? (
                <div className={`rounded-2xl border p-6 text-center text-xs ${theme.card}`}><Lock className="w-6 h-6 mx-auto text-red-800 mb-2" />Coach Puls pausiert während laufender Prüfungen.</div>
              ) : (
                <div className={`rounded-2xl border p-4 space-y-3 ${theme.card}`}>
                  <div className="h-60 overflow-y-auto space-y-2 text-xs">
                    {coachMessages.map((m, i) => <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[85%] px-3.5 py-2 rounded-2xl ${m.role === 'user' ? 'bg-red-800 text-white' : theme.sub}`}>{m.text}</div></div>)}
                  </div>
                  <form onSubmit={(e) => {
                    e.preventDefault(); const q = coachInput.trim(); if (!q) return; const low = q.toLowerCase();
                    let ans = 'Frag mich zu Osmose, Hagen-Poiseuille, pH-Wert oder deinem TMSnat-Lernplan.';
                    if (/osmose/.test(low)) ans = 'Osmose: Wasser wandert passiv zur höheren Teilchenkonzentration.';
                    else if (/hagen|radius/.test(low)) ans = 'Hagen-Poiseuille: R ~ 1/r⁴. Halber Radius = 16-facher Widerstand.';
                    else if (/ph|puffer/.test(low)) ans = 'Am Halbpufferpunkt gilt pH ≈ pKs.';
                    else if (/plan|phase/.test(low)) ans = 'Phase 1: mind. 25 Seiten/Tag + 15–50 Karten. Phase 2: Tag 1–6 + Langer Tag. Phase 3: 3–4× Simulation.';
                    setCoachMessages((p) => [...p, { role: 'user', text: q }, { role: 'assistant', text: ans }]);
                    setCoachInput('');
                  }} className="flex gap-2">
                    <input value={coachInput} onChange={(e) => setCoachInput(e.target.value)} placeholder="Frage an Puls stellen..." className={`flex-1 px-3 py-2 rounded-xl border text-xs ${theme.sub}`} />
                    <button type="submit" className="px-4 py-2 rounded-xl bg-red-800 text-white text-xs font-bold">Senden</button>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className={`border-t py-5 px-4 text-xs ${theme.card}`}>
        <div className="max-w-6xl mx-auto flex flex-wrap justify-between gap-2">
          <span><strong>PulsNat</strong> · Kostenlos & werbefrei</span>
          <span className={theme.muted}>Support: puls.nat.management@gmail.com</span>
        </div>
      </footer>

      {toastMsg && <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-lg border-l-4 border-l-blue-600">{toastMsg}</div>}
    </div>
  );
}
