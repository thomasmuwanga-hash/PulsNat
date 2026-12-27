import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  BookOpen, Clock, Sun, Moon, Settings, RotateCcw, Strikethrough, Search,
  ShieldCheck, X, Heart, Infinity as InfinityIcon, Coins, Volume2, VolumeX,
  Activity, Lock, Check, Layers, Gamepad2, MessageSquare, Trophy, User,
  LogIn, LogOut, Megaphone, Target, Zap, Sparkles, Compass, Music, HelpCircle
} from 'lucide-react';

import { SoundEngine } from './utils/audioEngine';
import {
  buildSubtestSession,
  buildSimulationQuestions,
  generateFaktenBatch,
  generateFaktenQuestions,
  markQuestionSeen
} from './utils/taskGenerators';
import { TEXTBOOK_VOLUMES } from './data/textbookData';
import LearningTools from './components/LearningTools';
import ShopAndSocial from './components/ShopAndSocial';

// ============================================================================
// 0. SUPABASE & KONSTANTEN
// ============================================================================
const SUPABASE_URL = 'https://osydegblwwhvufwxzdek.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9zeWRlZ2Jsd3dodnVmd3h6ZGVrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgxMTg4MjEsImV4cCI6MjExMzY5NDgyMX0.3U_bV-ETxZFY6lz1nv8ZvWu-ssRlhWH4rqRCOmebkVo';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const OWNER_ADMIN_EMAIL = 'thomasmuwanga@gmail.com';
const ADMIN_SECRET_PIN = '2027';
const ADMIN_UNLOCK_KEY = 'pulsnat_admin_unlocked_v2';
const STORAGE_KEY = 'pulsnat_mega_v1';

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

const THEMES = {
  light: {
    label: 'Klinikweiß',
    main: 'bg-slate-50 text-slate-900',
    card: 'bg-white border-slate-200 text-slate-900',
    sub: 'bg-slate-100 border-slate-200',
    muted: 'text-slate-600'
  },
  beige: {
    label: 'Medi-Beige',
    main: 'bg-[#F6F1E7] text-stone-900',
    card: 'bg-[#FCF9F2] border-stone-300 text-stone-900',
    sub: 'bg-[#EFE8D8] border-stone-300',
    muted: 'text-stone-600'
  },
  dark: {
    label: 'Nachtschicht',
    main: 'bg-slate-950 text-slate-100',
    card: 'bg-slate-900 border-slate-800 text-slate-100',
    sub: 'bg-slate-950 border-slate-800',
    muted: 'text-slate-400'
  },
  contrast: {
    label: 'Kontrast',
    main: 'bg-black text-white',
    card: 'bg-neutral-950 border-neutral-700 text-white',
    sub: 'bg-neutral-900 border-neutral-700',
    muted: 'text-neutral-300'
  }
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
  const cdf = z > 0 ? 1 - p : p;
  return Math.min(99, Math.max(1, Math.round(cdf * 100)));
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

const TRIAGE_CASES = [
  { text: '62 J., stärkster Brustschmerz mit Ausstrahlung in den linken Arm, Kaltschweißigkeit', level: 'rot', reason: 'V. a. Herzinfarkt → Rot' },
  { text: '28 J., verstauchter Knöchel, kann leicht auftreten, Kreislauf stabil', level: 'gruen', reason: 'Leichte Verletzung → Grün' },
  { text: '45 J., Fieber 39,6 °C, starke Flankenschmerzen, Kreislauf stabil', level: 'gelb', reason: 'Dringend → Gelb' },
  { text: '74 J., plötzliche halbseitige Lähmung & Sprachstörung seit 20 Min.', level: 'rot', reason: 'V. a. Schlaganfall → Rot' },
  { text: '19 J., leichter Schnupfen seit 3 Tagen, kein Fieber', level: 'gruen', reason: 'Unkompliziert → Grün' }
];

// ============================================================================
// HAUPTKOMPONENTE APP
// ============================================================================
export default function App() {
  const saved = useMemo(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
  }, []);

  // Admin-PIN & Live-Wartungsmodus
  const [adminUnlocked, setAdminUnlocked] = useState(() => {
    try { return sessionStorage.getItem(ADMIN_UNLOCK_KEY) === 'true'; } catch { return false; }
  });
  const [maintenanceMode, setMaintenanceMode] = useState(true);
  const [announcement, setAnnouncement] = useState('');
  const logoClicksRef = useRef([]);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Auth & Profil
  const [authUser, setAuthUser] = useState(null);
  const [dbProfile, setDbProfile] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Navigation & Design
  const [activeTab, setActiveTab] = useState('start'); // start | lehrbuch | practice | tools | shop | games
  const [themeKey, setThemeKey] = useState(() => saved.themeKey || 'light');
  const [fontSize, setFontSize] = useState(() => saved.fontSize || 'normal');
  const [timeFactor, setTimeFactor] = useState(() => Number(saved.timeFactor) || 1.0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  // Audio-State (WAV-Engine)
  const [masterMute, setMasterMute] = useState(() => Boolean(saved.masterMute));
  const [musicEnabled, setMusicEnabled] = useState(() => Boolean(saved.musicEnabled));
  const [sfxEnabled, setSfxEnabled] = useState(() => saved.sfxEnabled !== false);
  const [musicVolume, setMusicVolume] = useState(() => (typeof saved.musicVolume === 'number' ? saved.musicVolume : 45));
  const [sfxVolume, setSfxVolume] = useState(() => (typeof saved.sfxVolume === 'number' ? saved.sfxVolume : 75));
  const [currentTrack, setCurrentTrack] = useState(() => saved.currentTrack || 'calm');

  // Gamification & Inventar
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

  // Lern-State
  const [selectedVolId, setSelectedVolId] = useState('guide');
  const [selectedChapId, setSelectedChapId] = useState('g-1');
  const [completedChapters, setCompletedChapters] = useState(() => (Array.isArray(saved.completedChapters) ? saved.completedChapters : []));
  const [errorBook, setErrorBook] = useState(() => (Array.isArray(saved.errorBook) ? saved.errorBook : []));
  const [session, setSession] = useState(null);
  const [faktenMem, setFaktenMem] = useState(null);
  const [hlMap, setHlMap] = useState({});
  const [hiddenOptions, setHiddenOptions] = useState({}); // 50/50 Joker pro Frage

  // Ranking, Feedback & Games
  const [ranking, setRanking] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [gameMode, setGameMode] = useState(null);
  const [nightQ, setNightQ] = useState(null);
  const [nightHour, setNightHour] = useState(0);
  const [matrixLevel, setMatrixLevel] = useState(1);
  const [matrixPattern, setMatrixPattern] = useState([]);
  const [matrixShowing, setMatrixShowing] = useState(false);
  const [matrixPicked, setMatrixPicked] = useState([]);
  const [triageTime, setTriageTime] = useState(30);
  const [triageScore, setTriageScore] = useState(0);
  const [triageCase, setTriageCase] = useState(TRIAGE_CASES[0]);
  const [coachMessages, setCoachMessages] = useState([
    { role: 'assistant', text: 'Hallo! Ich bin Puls. Frag mich zu Bio, Chemie, Physik, pH, Loci-Methode oder deinen Schwächen.' }
  ]);
  const [coachInput, setCoachInput] = useState('');

  const isDark = themeKey === 'dark' || themeKey === 'contrast';
  const theme = THEMES[themeKey] || THEMES.light;
  const isOwner = authUser?.email?.toLowerCase() === OWNER_ADMIN_EMAIL;
  const isStaff = isOwner || dbProfile?.role === 'admin' || dbProfile?.role === 'moderator';
  const isExamRunning = Boolean(session && !session.finished && session.mode === 'exam');

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  }, []);

  // Audio-Engine synchronisieren
  useEffect(() => {
    SoundEngine.configure({ masterMute, musicEnabled, sfxEnabled, musicVolume, sfxVolume, currentTrack });
  }, [masterMute, musicEnabled, sfxEnabled, musicVolume, sfxVolume, currentTrack]);

  // Tastenkürzel Strg+Shift+A für Admin-PIN
  useEffect(() => {
    if (!maintenanceMode || adminUnlocked) return;
    const onKey = (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setPinModalOpen(true);
        setPinError('');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [maintenanceMode, adminUnlocked]);

  // Live app_settings + Ranking + Feedback laden
  const fetchAppSettings = useCallback(async () => {
    try {
      const { data } = await supabase.from('app_settings').select('*').eq('id', 1).maybeSingle();
      if (data) {
        setMaintenanceMode(Boolean(data.maintenance_mode));
        setAnnouncement(data.announcement || '');
      }
    } catch {}
  }, []);

  const fetchRanking = useCallback(async () => {
    try {
      const { data } = await supabase
        .from('profiles')
        .select('id, username, email, role, xp, weekly_xp, weekly_wins')
        .order('weekly_xp', { ascending: false, nullsFirst: false })
        .order('xp', { ascending: false, nullsFirst: false })
        .limit(30);
      if (Array.isArray(data)) setRanking(data);
    } catch {}
  }, []);

  const fetchFeedback = useCallback(async () => {
    try {
      const { data } = await supabase.from('feedback_reports').select('*').order('created_at', { ascending: false }).limit(50);
      if (Array.isArray(data)) setFeedbackList(data);
    } catch {}
  }, []);

  const loadUserProfile = useCallback(async (user) => {
    if (!user) { setDbProfile(null); return; }
    try {
      const curWeek = getCurrentWeekKey();
      let { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
      if (!prof) {
        const name = user.user_metadata?.username || user.email?.split('@')[0] || 'Lernende/r';
        const { data: inserted } = await supabase
          .from('profiles')
          .upsert({
            id: user.id,
            email: user.email,
            username: name,
            role: user.email?.toLowerCase() === OWNER_ADMIN_EMAIL ? 'admin' : 'user',
            xp, coins, hearts, weekly_xp: 0, week_key: curWeek
          })
          .select()
          .single();
        prof = inserted;
      }
      if (prof) {
        let activeW = prof.weekly_xp ?? 0;
        if (prof.week_key !== curWeek) {
          activeW = 0;
          await supabase.from('profiles').update({ weekly_xp: 0, week_key: curWeek }).eq('id', user.id);
        }
        setDbProfile(prof);
        if (typeof prof.xp === 'number') setXp(prof.xp);
        if (typeof prof.coins === 'number') setCoins(prof.coins);
        if (typeof prof.hearts === 'number') setHearts(prof.hearts);
        if (typeof prof.weekly_wins === 'number') setWeeklyWins(prof.weekly_wins);
        if (typeof prof.jokers === 'number') setJokers(prof.jokers);
        if (typeof prof.streak_shields === 'number') setStreakShields(prof.streak_shields);
        if (Array.isArray(prof.unlocked_items)) setUnlockedItems(prof.unlocked_items);
        if (prof.avatar_config) setAvatarConfig(prof.avatar_config);
        setWeeklyXp(activeW);
        setWeekKey(curWeek);
      }
    } catch {}
  }, [xp, coins, hearts]);

  useEffect(() => {
    fetchAppSettings();
    fetchRanking();
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      const u = s?.user ?? null;
      setAuthUser(u);
      loadUserProfile(u);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_ev, s) => {
      const u = s?.user ?? null;
      setAuthUser(u);
      loadUserProfile(u);
    });
    return () => subscription.unsubscribe();
  }, [fetchAppSettings, fetchRanking, loadUserProfile]);

  useEffect(() => {
    if (isStaff) fetchFeedback();
  }, [isStaff, fetchFeedback]);

  // Lokale Persistenz
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        themeKey, fontSize, timeFactor, masterMute, musicEnabled, sfxEnabled, musicVolume, sfxVolume, currentTrack,
        xp, coins, hearts, weeklyXp, weeklyWins, weekKey, jokers, streakShields, unlockedItems, avatarConfig,
        completedChapters, errorBook
      }));
    } catch {}
  }, [themeKey, fontSize, timeFactor, masterMute, musicEnabled, sfxEnabled, musicVolume, sfxVolume, currentTrack, xp, coins, hearts, weeklyXp, weeklyWins, weekKey, jokers, streakShields, unlockedItems, avatarConfig, completedChapters, errorBook]);

  const syncProfile = useCallback(async (patch) => {
    if (!authUser) return;
    try {
      await supabase.from('profiles').update(patch).eq('id', authUser.id);
    } catch {}
  }, [authUser]);

  const addXpAndCoins = useCallback((coinDelta, xpDelta) => {
    const curWeek = getCurrentWeekKey();
    const boostMult = unlockedItems.includes('boost_24h') ? 1.5 : 1.0;
    const finalXp = xpDelta > 0 ? Math.round(xpDelta * boostMult) : xpDelta;

    setCoins((prevC) => {
      const nextC = Math.max(0, prevC + coinDelta);
      setXp((prevX) => {
        const nextX = Math.max(0, prevX + finalXp);
        setWeeklyXp((prevW) => {
          const baseW = weekKey === curWeek ? prevW : 0;
          const nextW = Math.max(0, baseW + Math.max(0, finalXp));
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
    setErrorBook((prev) => {
      if (prev.some((e) => e.stem === q.stem)) return prev;
      return [{
        id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        subtest: q.subtest || 'nat',
        subject: q.subject || 'Untertest',
        topic: q.topic || 'Aufgabe',
        stem: q.stem,
        options: q.options,
        selectedWrong: sel,
        correctIndex: q.correctIndex,
        explanation: q.optionExplanations?.[q.correctIndex] || q.solutionSteps || '',
        cause: 'Wissenslücke',
        stage: 0
      }, ...prev];
    });
  }, []);

  // Session-Timer
  useEffect(() => {
    if (!session || session.finished || session.mode !== 'exam') return;
    const id = setInterval(() => {
      setSession((prev) => {
        if (!prev || prev.finished) return prev;
        if (prev.timeLeft <= 1) return { ...prev, timeLeft: 0, finished: true, endedAt: Date.now() };
        return { ...prev, timeLeft: prev.timeLeft - 1 };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [session?.finished, session?.mode]);

  // Tastatur-Pro-Modus (A-E / 1-5 & Enter) während aktiver Übung
  useEffect(() => {
    if (!session || session.finished || activeTab !== 'practice') return;
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      const q = session.questions[session.idx];
      if (!q) return;
      const isConf = session.mode === 'learn' && Boolean(session.confirmed[q.id]);
      const key = e.key.toUpperCase();
      const map = { A: 0, '1': 0, B: 1, '2': 1, C: 2, '3': 2, D: 3, '4': 3, E: 4, '5': 4 };
      if (!isConf && map[key] !== undefined && map[key] < q.options.length) {
        e.preventDefault();
        SoundEngine.click();
        setSession((p) => ({ ...p, answers: { ...p.answers, [q.id]: map[key] } }));
      } else if (e.key === 'Enter') {
        const sel = session.answers[q.id];
        if (session.mode === 'learn' && !isConf && sel === undefined) return;
        e.preventDefault();
        if (session.mode === 'learn' && !isConf) {
          if (sel === q.correctIndex) SoundEngine.ok();
          else { SoundEngine.err(); recordError(q, sel); if (!isStaff) setHearts((h) => Math.max(0, h - 1)); }
          markQuestionSeen(q.id);
          setSession((p) => ({ ...p, confirmed: { ...p.confirmed, [q.id]: true } }));
        } else if (session.idx < session.questions.length - 1) {
          setSession((p) => ({ ...p, idx: p.idx + 1 }));
        } else {
          SoundEngine.win();
          addXpAndCoins(35, 65);
          setSession((p) => ({ ...p, finished: true, endedAt: Date.now() }));
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [session, activeTab, isStaff, recordError, addXpAndCoins]);

  // Triage-Game Timer
  useEffect(() => {
    if (gameMode !== 'triage') return;
    if (triageTime <= 0) {
      SoundEngine.win();
      addXpAndCoins(triageScore * 5, triageScore * 12);
      showToast(`Triage-Rush beendet: ${triageScore} Punkte!`);
      setGameMode(null);
      return;
    }
    const id = setInterval(() => setTriageTime((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [gameMode, triageTime, triageScore, addXpAndCoins, showToast]);

  const startSubtest = (subId, mode = 'learn') => {
    if (!isStaff && hearts <= 0) { showToast('Keine Herzen mehr – im Shop auffüllen.'); return; }
    SoundEngine.click();
    if (subId === 'fakten') {
      setFaktenMem(generateFaktenBatch(15));
      setSession(null);
      return;
    }
    const qs = buildSubtestSession(subId, subId === 'hard' ? 10 : 8, subId === 'hard');
    setHiddenOptions({});
    setSession({
      subtest: subId,
      mode,
      questions: qs,
      idx: 0,
      answers: {},
      confirmed: {},
      struck: {},
      finished: false,
      startedAt: Date.now(),
      timeLeft: Math.round(qs.length * 75 * timeFactor)
    });
  };

  const startSimulation = (tier) => {
    SoundEngine.click();
    const qs = buildSimulationQuestions(tier);
    setFaktenMem(null);
    setHiddenOptions({});
    setSession({
      subtest: `sim-${tier}`,
      mode: 'exam',
      questions: qs,
      idx: 0,
      answers: {},
      confirmed: {},
      struck: {},
      finished: false,
      startedAt: Date.now(),
      timeLeft: Math.round(qs.length * 75 * timeFactor)
    });
  };

  const handleBuyItem = (item) => {
    if (coins < item.price) { showToast('Nicht genug Coins.'); return; }
    SoundEngine.coin();
    const nextCoins = coins - item.price;
    const nextUnlocked = unlockedItems.includes(item.id) ? unlockedItems : [...unlockedItems, item.id];
    let nextJokers = jokers;
    let nextShields = streakShields;
    if (item.id === 'joker_5050') nextJokers += 3;
    if (item.id === 'deal_week') { nextJokers += 2; nextShields += 1; }
    if (item.id === 'shield_pack') nextShields += 1;

    setCoins(nextCoins);
    setUnlockedItems(nextUnlocked);
    setJokers(nextJokers);
    setStreakShields(nextShields);
    syncProfile({ coins: nextCoins, unlocked_items: nextUnlocked, jokers: nextJokers, streak_shields: nextShields });
    showToast(`Gekauft: ${item.name}`);
  };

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
            role: authEmail.trim().toLowerCase() === OWNER_ADMIN_EMAIL ? 'admin' : 'user',
            xp, coins, hearts, weekly_xp: weeklyXp, week_key: getCurrentWeekKey()
          });
        }
        SoundEngine.win();
        showToast('Konto erstellt!');
        setAuthModalOpen(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: authEmail.trim(), password: authPassword });
        if (error) throw error;
        SoundEngine.ok();
        showToast('Willkommen zurück!');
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

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return null;
    const hits = [];
    TEXTBOOK_VOLUMES.forEach((v) => {
      v.chapters.forEach((c) => {
        if (c.title.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q)) {
          hits.push({ volId: v.id, chapId: c.id, title: c.title, volTitle: v.title });
        }
      });
    });
    return hits.slice(0, 6);
  }, [searchQuery]);

  // Geschlossene Beta / Wartungsmodus-Gate
  if (maintenanceMode && !adminUnlocked && !isStaff) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${theme.main}`}>
        <div className={`max-w-md w-full rounded-2xl border p-8 text-center space-y-5 border-t-4 border-t-red-800 shadow-sm ${theme.card}`}>
          <button
            type="button"
            onClick={() => {
              const now = Date.now();
              const recent = [...logoClicksRef.current.filter((t) => now - t <= 5000), now];
              logoClicksRef.current = recent;
              if (recent.length >= 5) { logoClicksRef.current = []; setPinModalOpen(true); setPinError(''); }
            }}
            className="mx-auto block focus:outline-none"
          >
            <PulsMascot mood="neutral" size={80} className="mx-auto" />
          </button>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900">
            <span className="w-2 h-2 rounded-full bg-red-800 animate-pulse" /> Geschlossene Beta · Wartungsmodus
          </div>
          <h1 className="text-2xl font-extrabold">PulsNat wird gerade vorbereitet</h1>
          <p className={`text-xs ${theme.muted}`}>Zugang aktuell nur für freigeschaltete Tester und das Team.</p>
          <button
            type="button"
            onClick={() => { setAuthMode('login'); setAuthModalOpen(true); }}
            className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold"
          >
            Team-Login
          </button>
        </div>

        {pinModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
            <div className={`max-w-sm w-full rounded-2xl border p-6 space-y-4 ${theme.card}`}>
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-sm flex items-center gap-1.5"><Lock className="w-4 h-4 text-blue-700" /> Admin-Zugang</h2>
                <button type="button" onClick={() => setPinModalOpen(false)}><X className="w-4 h-4" /></button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (pinInput.trim() === ADMIN_SECRET_PIN) {
                    try { sessionStorage.setItem(ADMIN_UNLOCK_KEY, 'true'); } catch {}
                    setAdminUnlocked(true);
                    setPinModalOpen(false);
                    setPinInput('');
                    SoundEngine.win();
                  } else {
                    SoundEngine.err();
                    setPinError('Falscher PIN.');
                  }
                }}
                className="space-y-3"
              >
                <input
                  type="password"
                  autoFocus
                  value={pinInput}
                  onChange={(e) => { setPinInput(e.target.value); setPinError(''); }}
                  placeholder="Admin-PIN..."
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono ${theme.sub}`}
                />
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

  return (
    <div className={`min-h-screen flex flex-col font-sans ${theme.main} ${textSizeCls}`}>
      {maintenanceMode && adminUnlocked && (
        <div className="bg-blue-900 text-white text-xs font-bold py-1.5 px-4 flex items-center justify-between">
          <span>Admin-Ansicht aktiv (Wartungsmodus für Besucher eingeschaltet)</span>
          <button
            type="button"
            onClick={() => {
              try { sessionStorage.removeItem(ADMIN_UNLOCK_KEY); } catch {}
              setAdminUnlocked(false);
            }}
            className="px-2.5 py-0.5 rounded bg-white/15 hover:bg-white/25 text-[11px]"
          >
            Sperren
          </button>
        </div>
      )}

      {announcement && (
        <div className="bg-amber-500 text-slate-950 text-xs font-extrabold py-2 px-4 text-center flex items-center justify-center gap-2">
          <Megaphone className="w-4 h-4 shrink-0" />
          <span>{announcement}</span>
        </div>
      )}

      {/* HEADER */}
      <header className={`sticky top-0 z-30 border-b backdrop-blur ${theme.card}`}>
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={() => setActiveTab('start')} className="flex items-center gap-2 text-left">
            <PulsMascot mood="neutral" size={34} />
            <div className="leading-none">
              <div className="font-extrabold text-base">Puls<span className="text-red-800 dark:text-red-500">Nat</span></div>
              <div className={`text-[10px] font-semibold ${theme.muted}`}>TMSnat Trainingsportal</div>
            </div>
          </button>

          <div className="relative flex-1 max-w-xs min-w-[140px]">
            <Search className={`w-3.5 h-3.5 absolute left-3 top-2.5 ${theme.muted}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Lehrbuch durchsuchen..."
              className={`w-full pl-8 pr-7 py-1.5 rounded-lg border text-xs ${theme.sub}`}
            />
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery('')} className="absolute right-2 top-2">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            {searchResults && (
              <div className={`absolute left-0 right-0 top-10 rounded-xl border p-2.5 shadow-xl z-50 space-y-1 text-xs ${theme.card}`}>
                {searchResults.length === 0 ? (
                  <div className={`p-2 ${theme.muted}`}>Keine Treffer.</div>
                ) : (
                  searchResults.map((h) => (
                    <button
                      key={h.chapId}
                      type="button"
                      onClick={() => {
                        setSelectedVolId(h.volId);
                        setSelectedChapId(h.chapId);
                        setActiveTab('lehrbuch');
                        setSearchQuery('');
                      }}
                      className="w-full text-left p-2 rounded-lg hover:bg-blue-500/10 font-semibold block"
                    >
                      <div className="text-[10px] text-blue-700 font-bold">{h.volTitle}</div>
                      <div>{h.title}</div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 relative">
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-bold ${theme.sub}`}>
              <Heart className="w-3.5 h-3.5 text-red-700 fill-red-700" />
              {isStaff ? <InfinityIcon className="w-3.5 h-3.5" /> : <span>{hearts}/5</span>}
            </div>
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-bold ${theme.sub}`}>
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              <span>{coins}</span>
            </div>
            {authUser ? (
              <button
                type="button"
                onClick={async () => { await supabase.auth.signOut(); setAuthUser(null); setDbProfile(null); showToast('Abgemeldet.'); }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-bold"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline max-w-[90px] truncate">{dbProfile?.username || 'Konto'}</span>
                <LogOut className="w-3 h-3 opacity-80" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => { setAuthMode('login'); setAuthError(''); setAuthModalOpen(true); }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-bold"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setSettingsOpen((o) => !o)}
              className={`p-2 rounded-lg border ${settingsOpen ? 'bg-red-800 text-white border-red-800' : theme.sub}`}
              aria-label="Einstellungen"
            >
              <Settings className="w-4 h-4" />
            </button>

            {settingsOpen && (
              <div className={`absolute right-0 top-11 w-80 rounded-2xl border p-4 shadow-2xl z-50 space-y-3 text-xs ${theme.card}`}>
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm">Design & Audio</span>
                  <button type="button" onClick={() => setSettingsOpen(false)}><X className="w-4 h-4" /></button>
                </div>

                <div>
                  <div className="font-bold mb-1">Farb-Theme (4 Modi)</div>
                  <div className="grid grid-cols-2 gap-1">
                    {Object.entries(THEMES).map(([k, val]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setThemeKey(k)}
                        className={`py-1.5 px-2 rounded-lg font-bold border text-left ${themeKey === k ? 'bg-red-800 text-white border-red-800' : ''}`}
                      >
                        {val.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`p-3 rounded-xl border space-y-2 ${theme.sub}`}>
                  <div className="flex items-center justify-between font-bold">
                    <span className="flex items-center gap-1.5"><Music className="w-3.5 h-3.5 text-blue-700" /> WAV-Audio-Engine</span>
                    <button
                      type="button"
                      onClick={() => setMasterMute((m) => !m)}
                      className={`px-2.5 py-0.5 rounded-lg font-bold ${masterMute ? 'bg-red-800 text-white' : 'bg-emerald-600 text-white'}`}
                    >
                      {masterMute ? 'Stille aktiv' : 'Ton an'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <span>Hintergrundmusik</span>
                    <button
                      type="button"
                      onClick={() => setMusicEnabled((m) => !m)}
                      className={`px-2.5 py-0.5 rounded border font-bold ${musicEnabled ? 'bg-blue-700 text-white border-blue-700' : ''}`}
                    >
                      {musicEnabled ? 'Läuft' : 'Aus'}
                    </button>
                  </div>

                  {musicEnabled && (
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { id: 'calm', l: 'Melodie' },
                        { id: 'deep', l: 'Fokus' },
                        { id: 'rain', l: 'Regen' }
                      ].map((tr) => (
                        <button
                          key={tr.id}
                          type="button"
                          onClick={() => setCurrentTrack(tr.id)}
                          className={`py-1 rounded font-bold border ${currentTrack === tr.id ? 'bg-blue-700 text-white border-blue-700' : ''}`}
                        >
                          {tr.l}
                        </button>
                      ))}
                    </div>
                  )}

                  <div>
                    <div className="flex justify-between"><span>Musik-Lautstärke</span><span>{musicVolume}%</span></div>
                    <input type="range" min="0" max="100" value={musicVolume} onChange={(e) => setMusicVolume(Number(e.target.value))} className="w-full accent-blue-700" />
                  </div>

                  <div className="flex items-center justify-between">
                    <span>Button-Sounds</span>
                    <button
                      type="button"
                      onClick={() => setSfxEnabled((s) => !s)}
                      className={`px-2.5 py-0.5 rounded border font-bold ${sfxEnabled ? 'bg-blue-700 text-white border-blue-700' : ''}`}
                    >
                      {sfxEnabled ? 'An' : 'Aus'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1">
                  {[{ id: 'normal', l: 'Normal' }, { id: 'large', l: 'Groß' }, { id: 'xlarge', l: 'Sehr Groß' }].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFontSize(f.id)}
                      className={`py-1 rounded font-bold border ${fontSize === f.id ? 'bg-red-800 text-white border-red-800' : ''}`}
                    >
                      {f.l}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* HAUPTNAVIGATION */}
        <div className="max-w-6xl mx-auto px-4 pb-2">
          <nav className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {[
              { id: 'start', label: 'Start' },
              { id: 'lehrbuch', label: '4 Lehrbücher' },
              { id: 'practice', label: 'Üben & Sim' },
              { id: 'tools', label: 'Lern-Tools' },
              { id: 'shop', label: 'Shop & Ranking' },
              { id: 'games', label: 'Games & Coach' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => { SoundEngine.click(); setActiveTab(t.id); }}
                className={`py-2 px-2 rounded-lg text-xs font-bold text-center ${
                  activeTab === t.id ? 'bg-red-800 text-white' : theme.sub
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* LOGIN MODAL */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className={`max-w-md w-full rounded-2xl border p-6 space-y-4 border-t-4 border-t-red-800 ${theme.card}`}>
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-base">{authMode === 'login' ? 'Anmelden' : 'Konto erstellen'}</h2>
              <button type="button" onClick={() => setAuthModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" onClick={() => setAuthMode('login')} className={`py-2 rounded-xl text-xs font-bold border ${authMode === 'login' ? 'bg-red-800 text-white border-red-800' : ''}`}>Anmelden</button>
              <button type="button" onClick={() => setAuthMode('register')} className={`py-2 rounded-xl text-xs font-bold border ${authMode === 'register' ? 'bg-blue-700 text-white border-blue-700' : ''}`}>Registrieren</button>
            </div>
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'register' && (
                <input type="text" required value={authUsername} onChange={(e) => setAuthUsername(e.target.value)} placeholder="Anzeigename..." className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${theme.sub}`} />
              )}
              <input type="email" required value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="E-Mail..." className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${theme.sub}`} />
              <input type="password" required minLength={6} value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} placeholder="Passwort (mind. 6 Zeichen)..." className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${theme.sub}`} />
              {authError && <p className="text-xs font-bold text-red-700">{authError}</p>}
              <button type="submit" disabled={authLoading} className="w-full py-2.5 rounded-xl bg-red-800 text-white text-xs font-bold">
                {authLoading ? 'Bitte warten...' : authMode === 'login' ? 'Einloggen' : 'Registrieren'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {/* TAB 1: START / SMART DASHBOARD */}
        {activeTab === 'start' && (
          <div className="space-y-6">
            <section className={`rounded-2xl border p-6 border-l-4 border-l-red-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${theme.card}`}>
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900">
                  <ShieldCheck className="w-3.5 h-3.5" /> 100 % kostenlos & werbefrei · Hybrid-Aufgaben-Engine
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold">Willkommen bei PulsNat.</h1>
                <p className={`max-w-2xl ${theme.muted}`}>
                  4 strukturierte Lehrbücher (Anleitung & Mathe, Biologie, Chemie, Physik), unendliche Rechen- & Diagramm-Generatoren mit Anti-Repeat, 3-Stufen-Simulationen und Klinik-Shop.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setActiveTab('lehrbuch')} className="px-4 py-2.5 rounded-xl bg-red-800 text-white font-bold text-xs flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4" /> 4 Lehrbücher öffnen
                  </button>
                  <button type="button" onClick={() => setActiveTab('practice')} className="px-4 py-2.5 rounded-xl bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5">
                    <Zap className="w-4 h-4" /> Aufgaben & Simulationen
                  </button>
                  <button type="button" onClick={() => setActiveTab('tools')} className="px-4 py-2.5 rounded-xl border font-bold text-xs flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-blue-700" /> NC-Kompass & Lernplan
                  </button>
                </div>
              </div>
              <PulsMascot mood="happy" size={84} className="self-center" />
            </section>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className={`rounded-2xl border p-4 ${theme.card}`}>
                <div className={`text-xs font-bold ${theme.muted}`}>Gesamt-XP</div>
                <div className="text-2xl font-extrabold text-red-800 dark:text-red-400 mt-1">{xp} XP</div>
              </div>
              <div className={`rounded-2xl border p-4 ${theme.card}`}>
                <div className={`text-xs font-bold ${theme.muted}`}>Wochen-XP ({weekKey})</div>
                <div className="text-2xl font-extrabold text-blue-700 dark:text-blue-400 mt-1">{weeklyXp} XP</div>
              </div>
              <div className={`rounded-2xl border p-4 ${theme.card}`}>
                <div className={`text-xs font-bold ${theme.muted}`}>Lehrbuch-Kapitel</div>
                <div className="text-2xl font-extrabold mt-1">
                  {completedChapters.length} / {TEXTBOOK_VOLUMES.reduce((acc, v) => acc + v.chapters.length, 0)}
                </div>
              </div>
              <div className={`rounded-2xl border p-4 ${theme.card}`}>
                <div className={`text-xs font-bold ${theme.muted}`}>50/50-Joker & Eis-Packs</div>
                <div className="text-2xl font-extrabold text-amber-600 mt-1">{jokers} · {streakShields}</div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: 4 LEHRBÜCHER */}
        {activeTab === 'lehrbuch' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {TEXTBOOK_VOLUMES.map((vol) => (
                <button
                  key={vol.id}
                  type="button"
                  onClick={() => {
                    SoundEngine.click();
                    setSelectedVolId(vol.id);
                    setSelectedChapId(vol.chapters[0].id);
                  }}
                  className={`p-3.5 rounded-2xl border text-left transition ${
                    selectedVolId === vol.id ? 'bg-red-800 text-white border-red-800' : theme.card
                  }`}
                >
                  <div className="font-extrabold text-xs">{vol.title}</div>
                  <div className={`text-[11px] mt-0.5 line-clamp-1 ${selectedVolId === vol.id ? 'text-red-100' : theme.muted}`}>
                    {vol.chapters.length} Kapitel
                  </div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
              <aside className={`rounded-2xl border p-4 space-y-1.5 h-fit ${theme.card}`}>
                <div className="font-extrabold text-xs uppercase tracking-wider text-blue-700 mb-2">{currentVolume.title}</div>
                {currentVolume.chapters.map((ch) => {
                  const done = completedChapters.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => { SoundEngine.click(); setSelectedChapId(ch.id); }}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 ${
                        ch.id === currentChapter.id ? 'bg-blue-700 text-white' : theme.sub
                      }`}
                    >
                      <span className="truncate">{ch.title}</span>
                      {done && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </aside>

              <article className={`lg:col-span-3 rounded-2xl border p-6 space-y-5 ${theme.card}`}>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4 border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="text-xs font-bold text-blue-700">{currentVolume.subtitle}</div>
                    <h1 className="text-xl font-extrabold mt-1">{currentChapter.title}</h1>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!completedChapters.includes(currentChapter.id)) {
                        setCompletedChapters((p) => [...p, currentChapter.id]);
                        addXpAndCoins(15, 30);
                        SoundEngine.win();
                        showToast(`Kapitel abgeschlossen: +30 XP!`);
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-red-800 text-white text-xs font-bold"
                  >
                    {completedChapters.includes(currentChapter.id) ? 'Abgeschlossen ✓' : 'Als gelernt markieren (+30 XP)'}
                  </button>
                </div>

                <p className={`text-sm ${theme.muted}`}>{currentChapter.summary}</p>

                <div className="p-4 rounded-xl border-l-4 border-l-red-800 bg-red-500/10 text-xs font-semibold">
                  {currentChapter.classicBox}
                </div>

                <div className="space-y-2">
                  <h2 className="font-extrabold text-sm">Kernwissen & Prüfungslogik</h2>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm">
                    {currentChapter.keyPoints.map((pt, i) => <li key={i}>{pt}</li>)}
                  </ul>
                </div>

                <div className="p-4 rounded-xl border border-blue-700/30 bg-blue-500/10 text-xs">
                  <strong>Eselsbrücke:</strong> {currentChapter.mnemonic}
                </div>

                <div className="space-y-2">
                  <h2 className="font-extrabold text-sm flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-blue-700" /> Kontrollkarten ({currentChapter.flashcards.length})
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {currentChapter.flashcards.map((fc, idx) => (
                      <div key={idx} className={`p-4 rounded-xl border text-xs space-y-1.5 ${theme.sub}`}>
                        <div className="font-extrabold">{fc.q}</div>
                        <div className="text-emerald-700 dark:text-emerald-400 font-semibold">{fc.a}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            </div>
          </div>
        )}

        {/* TAB 3: ÜBEN & 3-STUFEN-SIMULATIONEN */}
        {activeTab === 'practice' && (
          <div className="space-y-5">
            {!session && !faktenMem && (
              <>
                <div className={`rounded-2xl border p-5 space-y-3 ${theme.card}`}>
                  <h2 className="font-extrabold text-base flex items-center gap-2">
                    <Clock className="w-4 h-4 text-red-700" /> 3-Stufen-Simulationen (Echtzeit-Modus)
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    {[
                      { tier: 'short', title: 'Kurz-Simulation', desc: '12 Aufgaben · 15 Min. · Schneller Form-Check' },
                      { tier: 'medium', title: 'Mittel-Simulation', desc: '24 Aufgaben · 30 Min. · Gemischter Untertest-Block' },
                      { tier: 'full', title: 'Lang-Simulation (1:1)', desc: '40 Aufgaben · 50 Min. · Volle Ausdauerprüfung' }
                    ].map((s) => (
                      <button
                        key={s.tier}
                        type="button"
                        onClick={() => startSimulation(s.tier)}
                        className={`p-4 rounded-xl border text-left space-y-1 hover:border-red-800 ${theme.sub}`}
                      >
                        <div className="font-extrabold text-sm">{s.title}</div>
                        <div className={theme.muted}>{s.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {SUBTESTS.map((st) => (
                    <div key={st.id} className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${theme.card}`}>
                      <div>
                        <h3 className="font-extrabold text-sm">{st.name}</h3>
                        <p className={`text-xs mt-1 ${theme.muted}`}>{st.short}</p>
                      </div>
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
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <h2 className="font-extrabold text-base">Fakten lernen – Einprägephase (15 Patienten in 5 Clustern)</h2>
                    <p className={`text-xs ${theme.muted}`}>Nutze deine 5-Räume-Loci-Route, starte danach direkt die Abfrage.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const qs = generateFaktenQuestions(faktenMem);
                      setFaktenMem(null);
                      setSession({
                        subtest: 'fakten',
                        mode: 'learn',
                        questions: qs,
                        idx: 0,
                        answers: {},
                        confirmed: {},
                        struck: {},
                        finished: false,
                        startedAt: Date.now(),
                        timeLeft: 0
                      });
                    }}
                    className="px-4 py-2.5 rounded-xl bg-red-800 text-white text-xs font-bold"
                  >
                    Jetzt abfragen ({faktenMem.length} Fragen)
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {faktenMem.map((p) => (
                    <div key={p.id} className={`p-3.5 rounded-xl border text-xs space-y-0.5 ${theme.sub}`}>
                      <div className="text-[10px] font-bold uppercase text-blue-700">{p.group}</div>
                      <div className="font-extrabold text-sm">{p.name} ({p.age} J.)</div>
                      <div>{p.job} · {p.trait}</div>
                      <div className="font-bold text-red-800 dark:text-red-400 pt-1">{p.diag}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {session && !session.finished && (() => {
              const q = session.questions[session.idx];
              const sel = session.answers[q.id];
              const isConf = session.mode === 'learn' && Boolean(session.confirmed[q.id]);
              const struck = session.struck[q.id] || [];
              const hidden = hiddenOptions[q.id] || [];

              const use5050Joker = () => {
                if (session.mode === 'exam') { showToast('Im Prüfungsmodus sind Joker gesperrt.'); return; }
                if (jokers <= 0) { showToast('Keine 50/50-Joker mehr übrig.'); return; }
                if (hidden.length > 0) return;
                const wrongIndices = q.options.map((_, i) => i).filter((i) => i !== q.correctIndex);
                const toHide = wrongIndices.slice(0, 2);
                setHiddenOptions((prev) => ({ ...prev, [q.id]: toHide }));
                const nextJ = jokers - 1;
                setJokers(nextJ);
                syncProfile({ jokers: nextJ });
                SoundEngine.coin();
              };

              const handleNext = () => {
                if (session.mode === 'learn' && !isConf) {
                  if (sel === undefined) return;
                  if (sel === q.correctIndex) SoundEngine.ok();
                  else {
                    SoundEngine.err();
                    recordError(q, sel);
                    if (!isStaff) setHearts((h) => Math.max(0, h - 1));
                  }
                  markQuestionSeen(q.id);
                  setSession((p) => ({ ...p, confirmed: { ...p.confirmed, [q.id]: true } }));
                  return;
                }
                if (session.idx < session.questions.length - 1) {
                  setSession((p) => ({ ...p, idx: p.idx + 1 }));
                  return;
                }
                SoundEngine.win();
                addXpAndCoins(35, 65);
                setSession((p) => ({ ...p, finished: true, endedAt: Date.now() }));
              };

              return (
                <div className="max-w-3xl mx-auto space-y-4">
                  <div className={`rounded-2xl border p-4 flex flex-wrap justify-between items-center gap-2 ${theme.card}`}>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => setSession(null)} className="text-xs font-bold underline">Beenden</button>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-900">
                        Aufgabe {session.idx + 1} / {session.questions.length}
                      </span>
                      <span className={`text-[11px] hidden sm:inline ${theme.muted}`}>Tasten: A–E & Enter</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {session.mode === 'learn' && (
                        <button
                          type="button"
                          onClick={use5050Joker}
                          className="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center gap-1"
                        >
                          <Sparkles className="w-3.5 h-3.5" /> 50/50 ({jokers})
                        </button>
                      )}
                      {session.mode === 'exam' && (
                        <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-red-800 text-white">
                          {formatTime(session.timeLeft)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className={`rounded-2xl border p-5 space-y-4 ${theme.card}`}>
                    {q.passage && (
                      <div className={`p-3.5 rounded-xl border text-xs leading-relaxed ${theme.sub}`}>
                        {q.passage.map((s, si) => (
                          <span
                            key={si}
                            onClick={() => setHlMap((m) => ({ ...m, [`${q.id}-${si}`]: !m[`${q.id}-${si}`] }))}
                            className={`cursor-pointer mr-1 rounded px-0.5 ${hlMap[`${q.id}-${si}`] ? 'bg-amber-300 text-slate-950' : ''}`}
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}

                    {q.chartMeta && <StudyChart meta={q.chartMeta} darkMode={isDark} />}

                    <h2 className="font-bold text-base whitespace-pre-line">{q.stem}</h2>

                    <div className="space-y-2">
                      {q.options.map((opt, idx) => {
                        if (hidden.includes(idx)) return null;
                        return (
                          <div key={idx} className="flex gap-1.5">
                            <button
                              type="button"
                              disabled={isConf}
                              onClick={() => {
                                SoundEngine.click();
                                setSession((p) => ({ ...p, answers: { ...p.answers, [q.id]: idx } }));
                              }}
                              className={`flex-1 text-left p-3 rounded-xl border-2 flex items-start gap-3 ${
                                isConf
                                  ? idx === q.correctIndex
                                    ? 'border-emerald-600 bg-emerald-500/15'
                                    : idx === sel
                                      ? 'border-red-600 bg-red-500/15'
                                      : 'border-slate-300/40'
                                  : idx === sel
                                    ? 'border-red-800 bg-red-500/10'
                                    : 'border-slate-300/50'
                              }`}
                            >
                              <span className={`w-6 h-6 rounded text-xs font-bold flex items-center justify-center shrink-0 ${theme.sub}`}>
                                {letters[idx]}
                              </span>
                              <span className={struck.includes(idx) ? 'line-through opacity-40' : ''}>{opt}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setSession((p) => ({
                                  ...p,
                                  struck: {
                                    ...p.struck,
                                    [q.id]: struck.includes(idx) ? struck.filter((x) => x !== idx) : [...struck, idx]
                                  }
                                }))
                              }
                              className={`px-2.5 rounded-xl border ${theme.sub}`}
                              aria-label="Option durchstreichen"
                            >
                              <Strikethrough className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {isConf && (
                      <div className={`p-3.5 rounded-xl text-xs space-y-1 ${theme.sub}`}>
                        <div><strong>Lösungsweg:</strong> {q.solutionSteps}</div>
                        {q.optionExplanations?.[sel] && <div><strong>Deine Wahl:</strong> {q.optionExplanations[sel]}</div>}
                      </div>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleNext}
                        disabled={session.mode === 'learn' && !isConf && sel === undefined}
                        className="px-5 py-2.5 rounded-xl bg-red-800 disabled:opacity-40 text-white font-bold text-xs"
                      >
                        {session.mode === 'learn' && !isConf ? 'Prüfen' : 'Weiter'}
                      </button>
                    </div>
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
                <div className={`max-w-lg mx-auto rounded-2xl border p-7 text-center space-y-4 ${theme.card}`}>
                  <h2 className="text-xl font-extrabold">Auswertung</h2>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className={`p-3 rounded-xl ${theme.sub}`}>
                      <div className="text-lg font-extrabold text-red-800">{correct}/{session.questions.length}</div>
                      <div>{pct} %</div>
                    </div>
                    <div className={`p-3 rounded-xl ${theme.sub}`}>
                      <div className="text-lg font-extrabold text-blue-700">SW {estSw}</div>
                      <div>PR ~{swToPr(estSw)} %</div>
                    </div>
                    <div className={`p-3 rounded-xl ${theme.sub}`}>
                      <div className="text-lg font-extrabold">{secPerQ} s</div>
                      <div>pro Aufgabe</div>
                    </div>
                  </div>
                  <button type="button" onClick={() => setSession(null)} className="px-5 py-2.5 rounded-xl bg-red-800 text-white font-bold text-xs">
                    Zurück zur Übersicht
                  </button>
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 4: LERN-TOOLS (Paket 3) */}
        {activeTab === 'tools' && (
          <LearningTools
            darkMode={isDark}
            completedChapters={completedChapters}
            errorBook={errorBook}
            onHealError={(errId) => {
              setErrorBook((prev) => prev.map((e) => (e.id === errId ? { ...e, stage: Math.min(3, (e.stage ?? 0) + 1) } : e)));
              addXpAndCoins(10, 20);
              showToast('Fehlerstufe erhöht (+20 XP)!');
            }}
            onAddXpCoins={addXpAndCoins}
            onShowToast={showToast}
          />
        )}

        {/* TAB 5: SHOP, RANKING, CHARAKTER, FEEDBACK & LIVE-ADMIN (Paket 4) */}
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
            onUpdateAvatar={(cfg) => {
              setAvatarConfig(cfg);
              syncProfile({ avatar_config: cfg });
            }}
            onBuyItem={handleBuyItem}
            ranking={ranking}
            onRefreshRanking={fetchRanking}
            maintenanceMode={maintenanceMode}
            announcement={announcement}
            onSaveAppSettings={async (patch) => {
              await supabase.from('app_settings').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', 1);
              setMaintenanceMode(Boolean(patch.maintenance_mode));
              setAnnouncement(patch.announcement || '');
            }}
            feedbackList={feedbackList}
            onSubmitFeedback={async ({ category, page, message }) => {
              await supabase.from('feedback_reports').insert({
                user_id: authUser?.id || null,
                user_email: authUser?.email || 'Gast',
                username: dbProfile?.username || 'Tester',
                category,
                page,
                message
              });
              SoundEngine.win();
              showToast('Feedback gespeichert – danke!');
              if (isStaff) fetchFeedback();
            }}
            onMarkFeedbackDone={async (id, status) => {
              await supabase.from('feedback_reports').update({ status }).eq('id', id);
              fetchFeedback();
            }}
            onShowToast={showToast}
          />
        )}

        {/* TAB 6: MINI-GAMES & KI-COACH PULS */}
        {activeTab === 'games' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h2 className="font-extrabold text-base flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-red-700" /> Klinik-Mini-Games
              </h2>

              {gameMode === 'nachtschicht' && nightQ && (
                <div className={`rounded-2xl border p-5 space-y-3 ${theme.card}`}>
                  <div className="flex justify-between text-xs font-bold">
                    <span>Nachtschicht · Stunde {nightHour}/12</span>
                    <button type="button" onClick={() => setGameMode(null)} className="underline">Beenden</button>
                  </div>
                  <p className="font-bold text-sm">{nightQ.stem}</p>
                  <div className="space-y-1.5 text-xs">
                    {nightQ.options.map((o, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          if (idx === nightQ.correctIndex) {
                            SoundEngine.ok();
                            setNightHour((h) => h + 1);
                            addXpAndCoins(8, 15);
                            setNightQ(buildSubtestSession('quanti', 1)[0]);
                          } else {
                            SoundEngine.err();
                            recordError(nightQ, idx);
                            showToast('Falsch – in der Fehler-Klinik gespeichert.');
                          }
                        }}
                        className={`w-full text-left p-2.5 rounded-xl border font-semibold hover:border-red-800 ${theme.sub}`}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {gameMode === 'matrix' && (
                <div className={`rounded-2xl border p-5 space-y-3 text-center ${theme.card}`}>
                  <div className="flex justify-between text-xs font-bold">
                    <span>Synapsen-Matrix · Level {matrixLevel}</span>
                    <button type="button" onClick={() => setGameMode(null)} className="underline">Beenden</button>
                  </div>
                  <div className="grid grid-cols-4 gap-2 max-w-[240px] mx-auto">
                    {Array.from({ length: 16 }, (_, i) => {
                      const active = (matrixShowing && matrixPattern.includes(i)) || matrixPicked.includes(i);
                      return (
                        <button
                          key={i}
                          type="button"
                          disabled={matrixShowing}
                          onClick={() => {
                            if (matrixPattern.includes(i)) {
                              SoundEngine.ok();
                              const next = [...new Set([...matrixPicked, i])];
                              setMatrixPicked(next);
                              if (next.length === matrixPattern.length) {
                                addXpAndCoins(12, 20);
                                const nextLvl = matrixLevel + 1;
                                const s = new Set();
                                while (s.size < Math.min(8, 2 + nextLvl)) s.add(Math.floor(Math.random() * 16));
                                setMatrixLevel(nextLvl);
                                setMatrixPattern(Array.from(s));
                                setMatrixPicked([]);
                                setMatrixShowing(true);
                                setTimeout(() => setMatrixShowing(false), 1400);
                              }
                            } else {
                              SoundEngine.err();
                              showToast(`Matrix vorbei bei Level ${matrixLevel}`);
                              setGameMode(null);
                            }
                          }}
                          className={`aspect-square rounded-xl border ${active ? 'bg-blue-700 border-blue-800' : theme.sub}`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {gameMode === 'triage' && (
                <div className={`rounded-2xl border p-5 space-y-3 ${theme.card}`}>
                  <div className="flex justify-between text-xs font-extrabold">
                    <span>Triage-Rush · {triageScore} Pkt.</span>
                    <span className="px-2 py-0.5 rounded bg-red-800 text-white font-mono">{triageTime}s</span>
                  </div>
                  <div className={`p-3.5 rounded-xl border text-xs font-bold ${theme.sub}`}>{triageCase.text}</div>
                  <div className="grid grid-cols-3 gap-2 text-xs font-extrabold">
                    {[
                      { id: 'rot', l: 'ROT', cls: 'bg-red-700 text-white' },
                      { id: 'gelb', l: 'GELB', cls: 'bg-amber-500 text-slate-950' },
                      { id: 'gruen', l: 'GRÜN', cls: 'bg-emerald-600 text-white' }
                    ].map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          if (b.id === triageCase.level) { SoundEngine.ok(); setTriageScore((s) => s + 1); }
                          else { SoundEngine.err(); showToast(triageCase.reason); }
                          setTriageCase(TRIAGE_CASES[Math.floor(Math.random() * TRIAGE_CASES.length)]);
                        }}
                        className={`py-2.5 rounded-xl ${b.cls}`}
                      >
                        {b.l}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!gameMode && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => { setNightHour(0); setNightQ(buildSubtestSession('quanti', 1)[0]); setGameMode('nachtschicht'); }}
                    className={`w-full p-4 rounded-2xl border text-left flex justify-between items-center ${theme.card}`}
                  >
                    <div><div className="font-extrabold text-sm">Nachtschicht</div><div className={`text-xs ${theme.muted}`}>12 Stunden Klinik-Rechenfälle</div></div>
                    <span className="px-3 py-1.5 rounded-xl bg-red-800 text-white text-xs font-bold">Start</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const s = new Set();
                      while (s.size < 3) s.add(Math.floor(Math.random() * 16));
                      setMatrixLevel(1);
                      setMatrixPattern(Array.from(s));
                      setMatrixPicked([]);
                      setMatrixShowing(true);
                      setGameMode('matrix');
                      setTimeout(() => setMatrixShowing(false), 1400);
                    }}
                    className={`w-full p-4 rounded-2xl border text-left flex justify-between items-center ${theme.card}`}
                  >
                    <div><div className="font-extrabold text-sm">Synapsen-Matrix (4×4)</div><div className={`text-xs ${theme.muted}`}>Visuelles Arbeitsgedächtnis</div></div>
                    <span className="px-3 py-1.5 rounded-xl bg-blue-700 text-white text-xs font-bold">Start</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setTriageTime(30); setTriageScore(0); setTriageCase(TRIAGE_CASES[0]); setGameMode('triage'); }}
                    className={`w-full p-4 rounded-2xl border text-left flex justify-between items-center ${theme.card}`}
                  >
                    <div><div className="font-extrabold text-sm">Triage-Rush (30s)</div><div className={`text-xs ${theme.muted}`}>Notaufnahme-Priorisierung unter Zeitdruck</div></div>
                    <span className="px-3 py-1.5 rounded-xl bg-blue-700 text-white text-xs font-bold">Start</span>
                  </button>
                </div>
              )}
            </div>

            {/* KI-COACH PULS */}
            <div className="space-y-3">
              <h2 className="font-extrabold text-base flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-blue-700" /> KI-Coach Puls
              </h2>
              {isExamRunning ? (
                <div className={`rounded-2xl border p-6 text-center text-xs ${theme.card}`}>
                  <Lock className="w-6 h-6 mx-auto text-red-800 mb-2" />
                  Coach Puls pausiert während laufender Prüfungen.
                </div>
              ) : (
                <div className={`rounded-2xl border p-4 space-y-3 ${theme.card}`}>
                  <div className="h-60 overflow-y-auto space-y-2 text-xs">
                    {coachMessages.map((m, i) => (
                      <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] px-3.5 py-2 rounded-2xl ${m.role === 'user' ? 'bg-red-800 text-white' : theme.sub}`}>
                          {m.text}
                        </div>
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const q = coachInput.trim();
                      if (!q) return;
                      const low = q.toLowerCase();
                      let ans = 'Frag mich konkret nach Osmose, Hagen-Poiseuille, pH-Wert, Loci-Methode oder deinen Schwächen!';
                      if (/osmose/.test(low)) ans = 'Osmose: Wasser wandert passiv zur höheren Teilchenkonzentration (hypoton → Hämolyse).';
                      else if (/hagen|radius/.test(low)) ans = 'Hagen-Poiseuille: R ~ 1/r⁴. Halber Radius bedeutet 16-fachen Strömungswiderstand.';
                      else if (/ph|puffer/.test(low)) ans = 'pH = -log10([H+]). Im Puffer-Maximum gilt pH = pKs (wenn [A-] = [HA]).';
                      else if (/schwäch|fehler/.test(low)) ans = `Du hast aktuell ${errorBook.filter((x) => (x.stage ?? 0) < 3).length} offene Fehler in der Fehler-Klinik.`;
                      setCoachMessages((p) => [...p, { role: 'user', text: q }, { role: 'assistant', text: ans }]);
                      setCoachInput('');
                    }}
                    className="flex gap-2"
                  >
                    <input
                      value={coachInput}
                      onChange={(e) => setCoachInput(e.target.value)}
                      placeholder="Frage an Puls stellen..."
                      className={`flex-1 px-3 py-2 rounded-xl border text-xs ${theme.sub}`}
                    />
                    <button type="submit" className="px-4 py-2 rounded-xl bg-red-800 text-white text-xs font-bold">Senden</button>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className={`border-t py-5 px-4 text-xs ${theme.card}`}>
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span><strong>PulsNat</strong> · Kostenloses & werbefreies TMSnat-Trainingsportal</span>
          <span className={theme.muted}>Geschlossene Beta · Support: puls.nat.management@gmail.com</span>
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
