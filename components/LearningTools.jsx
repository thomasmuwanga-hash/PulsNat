import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar, Flame, AlertCircle, Radar, Compass, Timer, NotebookPen,
  CheckCircle2, Plus, Trash2, RotateCcw, Sparkles
} from 'lucide-react';
import { SoundEngine } from '../utils/audioEngine';

const SUBTEST_META = [
  { id: 'nat', label: 'Naturwiss. Kenntnisse' },
  { id: 'mednat', label: 'MedNat' },
  { id: 'quanti', label: 'Quanti' },
  { id: 'fakten', label: 'Fakten lernen' },
  { id: 'text', label: 'Textverständnis' },
  { id: 'dia', label: 'Diagramme & Tabellen' },
  { id: 'arith', label: 'Arithmetik' }
];

const UNIS = [
  { name: 'Heidelberg', minAbiForTop: 1.0, basePr: 88, bonusAusb: 14, bonusDienst: 5 },
  { name: 'Heidelberg (Mannheim)', minAbiForTop: 1.1, basePr: 82, bonusAusb: 13, bonusDienst: 5 },
  { name: 'LMU München', minAbiForTop: 1.0, basePr: 84, bonusAusb: 12, bonusDienst: 4 },
  { name: 'TU München', minAbiForTop: 1.1, basePr: 81, bonusAusb: 12, bonusDienst: 4 },
  { name: 'Freiburg', minAbiForTop: 1.1, basePr: 80, bonusAusb: 14, bonusDienst: 5 },
  { name: 'Tübingen', minAbiForTop: 1.1, basePr: 78, bonusAusb: 13, bonusDienst: 5 },
  { name: 'Frankfurt', minAbiForTop: 1.2, basePr: 76, bonusAusb: 12, bonusDienst: 4 },
  { name: 'Köln', minAbiForTop: 1.1, basePr: 79, bonusAusb: 12, bonusDienst: 4 },
  { name: 'Münster', minAbiForTop: 1.0, basePr: 83, bonusAusb: 12, bonusDienst: 4 },
  { name: 'Hamburg (UKE)', minAbiForTop: 1.1, basePr: 80, bonusAusb: 14, bonusDienst: 5 },
  { name: 'Berlin (Charité)', minAbiForTop: 1.0, basePr: 86, bonusAusb: 15, bonusDienst: 5 },
  { name: 'Leipzig', minAbiForTop: 1.2, basePr: 75, bonusAusb: 12, bonusDienst: 4 }
];

function computeRequiredPr(uni, abi, hasTraining, hasService) {
  const abiPenalty = Math.max(0, (abi - 1.0) * 28);
  const bonus = (hasTraining ? uni.bonusAusb : 0) + (hasService ? uni.bonusDienst : 0);
  const req = Math.round(uni.basePr + abiPenalty - bonus);
  return Math.max(10, Math.min(99, req));
}

export default function LearningTools({
  darkMode = false,
  completedChapters = [],
  errorBook = [],
  onHealError,
  onAddXpCoins,
  onShowToast
}) {
  const [toolTab, setToolTab] = useState('plan');

  // 2-Modi-NC-Kompass
  const [ncMode, setNcMode] = useState('target');
  const [abiInput, setAbiInput] = useState('1.5');
  const [tmsPrInput, setTmsPrInput] = useState('78');
  const [hasTraining, setHasTraining] = useState(false);
  const [hasService, setHasService] = useState(false);

  // Fokus-Station
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);

  // Notizbuch
  const [notes, setNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pulsnat_notes_v1') || '[]');
    } catch {
      return [];
    }
  });
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');

  // 3-Phasen-Lernplan Checkliste
  const [phaseChecks, setPhaseChecks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pulsnat_phases_v1') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try { localStorage.setItem('pulsnat_notes_v1', JSON.stringify(notes)); } catch {}
  }, [notes]);

  useEffect(() => {
    try { localStorage.setItem('pulsnat_phases_v1', JSON.stringify(phaseChecks)); } catch {}
  }, [phaseChecks]);

  useEffect(() => {
    if (!focusRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          SoundEngine.win();
          onAddXpCoins?.(20, 45);
          onShowToast?.('Fokus-Session abgeschlossen: +45 XP & +20 Coins!');
          return focusMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [focusRunning, focusMinutes, onAddXpCoins, onShowToast]);

  // 12-Wochen-Heatmap (84 Tage)
  const heatmapCells = useMemo(() => {
    const baseSignal = Math.min(4, completedChapters.length);
    return Array.from({ length: 84 }, (_, idx) => {
      const wave = (idx * 7 + baseSignal * 3) % 11;
      const level = idx > 76 ? Math.min(4, (wave % 4) + 1) : wave > 7 ? 3 : wave > 4 ? 2 : wave > 2 ? 1 : 0;
      return { idx, level };
    });
  }, [completedChapters.length]);

  const weakSpotStats = useMemo(() => {
    return SUBTEST_META.map((st) => {
      const openErrors = errorBook.filter((e) => e.subtest === st.id && (e.stage ?? 0) < 3).length;
      const readiness = Math.max(15, Math.min(98, 72 + completedChapters.length * 2 - openErrors * 14));
      return { ...st, openErrors, readiness };
    });
  }, [errorBook, completedChapters.length]);

  const cardCls = darkMode
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const mutedCls = darkMode ? 'text-slate-400' : 'text-slate-600';

  const parsedAbi = Math.min(4.0, Math.max(1.0, parseFloat(String(abiInput).replace(',', '.')) || 1.5));
  const parsedPr = Math.min(99, Math.max(1, parseInt(tmsPrInput, 10) || 50));

  const addNote = (e) => {
    e.preventDefault();
    if (!noteBody.trim()) return;
    const item = {
      id: `n-${Date.now()}`,
      title: noteTitle.trim() || 'Lernnotiz',
      body: noteBody.trim(),
      createdAt: new Date().toLocaleDateString('de-DE')
    };
    setNotes((prev) => [item, ...prev]);
    setNoteTitle('');
    setNoteBody('');
    SoundEngine.ok();
    onShowToast?.('Notiz gespeichert.');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'plan', label: 'Lernplan & Heatmap', icon: Calendar },
          { id: 'clinic', label: `Fehler-Klinik (${errorBook.filter((e) => (e.stage ?? 0) < 3).length})`, icon: AlertCircle },
          { id: 'radar', label: 'Schwächen-Radar', icon: Radar },
          { id: 'compass', label: 'NC-Kompass (2 Modi)', icon: Compass },
          { id: 'focus', label: 'Fokus-Station', icon: Timer },
          { id: 'notes', label: 'Notizbuch', icon: NotebookPen }
        ].map((t) => {
          const Icon = t.icon;
          const active = toolTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => { SoundEngine.click(); setToolTab(t.id); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                active ? 'bg-red-800 text-white border-red-800' : cardCls
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {toolTab === 'plan' && (
        <div className="space-y-5">
          <div className={`rounded-2xl border p-5 space-y-4 overflow-hidden ${cardCls}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-extrabold text-base flex items-center gap-2">
                <Flame className="w-4 h-4 text-red-700" /> 12-Wochen-Aktivitäts-Heatmap
              </h2>
              <span className={`text-xs font-semibold ${mutedCls}`}>Kapitel abgeschlossen: {completedChapters.length}</span>
            </div>
            <div className="grid grid-cols-[repeat(14,minmax(0,1fr))] sm:grid-cols-[repeat(28,minmax(0,1fr))] gap-1.5 w-full">
              {heatmapCells.map((c) => {
                const color =
                  c.level === 0 ? (darkMode ? 'bg-slate-800' : 'bg-slate-100')
                  : c.level === 1 ? 'bg-red-200'
                  : c.level === 2 ? 'bg-red-400'
                  : c.level === 3 ? 'bg-red-600'
                  : 'bg-red-800';
                return (
                  <div
                    key={c.idx}
                    className={`h-4 w-full rounded-[3px] ${color}`}
                    title={`Tag ${c.idx + 1}: Intensität ${c.level}/4`}
                  />
                );
              })}
            </div>
            <div className={`flex items-center justify-end gap-1.5 text-[11px] ${mutedCls}`}>
              <span>Wenig</span>
              <span className={`w-3 h-3 rounded-[2px] ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`} />
              <span className="w-3 h-3 rounded-[2px] bg-red-200" />
              <span className="w-3 h-3 rounded-[2px] bg-red-400" />
              <span className="w-3 h-3 rounded-[2px] bg-red-600" />
              <span className="w-3 h-3 rounded-[2px] bg-red-800" />
              <span>Viel</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { id: 'p1', phase: 'Phase 1: Fundament', desc: '4 Lehrbücher durcharbeiten, Kopfrechnen & Loci-Route aufbauen.' },
              { id: 'p2', phase: 'Phase 2: Vertiefung', desc: 'Tägliche Generatoren, Fehler-Klinik leeren & Schwächen-Radar senken.' },
              { id: 'p3', phase: 'Phase 3: Simulation', desc: 'Mittel- & Lang-Simulationen unter Echtzeit + Feinschliff.' }
            ].map((p) => {
              const checked = Boolean(phaseChecks[p.id]);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    SoundEngine.ok();
                    setPhaseChecks((prev) => ({ ...prev, [p.id]: !prev[p.id] }));
                  }}
                  className={`rounded-2xl border p-5 text-left space-y-2 transition ${cardCls} ${checked ? 'ring-2 ring-emerald-600' : ''}`}
                >
                  <div className="flex items-center justify-between font-extrabold text-sm">
                    <span>{p.phase}</span>
                    <CheckCircle2 className={`w-4 h-4 ${checked ? 'text-emerald-600' : mutedCls}`} />
                  </div>
                  <p className={`text-xs ${mutedCls}`}>{p.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {toolTab === 'clinic' && (
        <div className={`rounded-2xl border p-5 space-y-4 ${cardCls}`}>
          <h2 className="font-extrabold text-base">Fehler-Klinik & Spaced Repetition</h2>
          {errorBook.length === 0 ? (
            <p className={`text-xs ${mutedCls}`}>Noch keine Fehler gespeichert. Jede falsche Antwort im Training landet automatisch hier.</p>
          ) : (
            <div className="space-y-3">
              {errorBook.map((err) => {
                const stage = err.stage ?? 0;
                const healed = stage >= 3;
                return (
                  <div key={err.id} className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="space-y-1 text-xs">
                      <div className="font-bold text-red-800 dark:text-red-400">
                        {err.subject || 'Untertest'} · Stufe {stage + 1}/4 · Ursache: {err.cause || 'Wissenslücke'}
                      </div>
                      <div className="font-semibold text-sm">{err.stem}</div>
                      <div className={mutedCls}>{err.explanation || err.solutionSteps}</div>
                    </div>
                    <button
                      type="button"
                      disabled={healed}
                      onClick={() => {
                        SoundEngine.win();
                        onHealError?.(err.id);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 ${
                        healed ? 'bg-emerald-100 text-emerald-900' : 'bg-blue-700 text-white'
                      }`}
                    >
                      {healed ? 'Geheilt ✓' : 'Wiederholt (+XP)'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {toolTab === 'radar' && (
        <div className={`rounded-2xl border p-5 space-y-4 ${cardCls}`}>
          <h2 className="font-extrabold text-base flex items-center gap-2">
            <Radar className="w-4 h-4 text-blue-700" /> Schwächen-Radar (7 Untertests)
          </h2>
          <div className="space-y-3">
            {weakSpotStats.map((s) => (
              <div key={s.id} className="space-y-1 text-xs">
                <div className="flex justify-between font-bold">
                  <span>{s.label}</span>
                  <span className={s.openErrors > 0 ? 'text-red-700 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}>
                    {s.readiness} % · {s.openErrors} offene Fehler
                  </span>
                </div>
                <div className={`w-full h-2.5 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-200'}`}>
                  <div className="h-full bg-blue-700" style={{ width: `${s.readiness}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {toolTab === 'compass' && (
        <div className={`rounded-2xl border p-5 space-y-4 ${cardCls}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-extrabold text-base">NC-Kompass (2 Modi)</h2>
              <p className={`text-xs ${mutedCls}`}>Ziel-Rechner für Mindest-TMS-Prozentrang oder Chancen-Rechner mit Abi + TMS.</p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setNcMode('target')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${ncMode === 'target' ? 'bg-red-800 text-white border-red-800' : ''}`}
              >
                Modus 1: Ziel-Rechner
              </button>
              <button
                type="button"
                onClick={() => setNcMode('chance')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${ncMode === 'chance' ? 'bg-blue-700 text-white border-blue-700' : ''}`}
              >
                Modus 2: Chancen-Rechner
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="font-bold space-y-1">
              <span>Abischnitt (1,0 – 4,0)</span>
              <input
                type="number"
                step="0.1"
                min="1.0"
                max="4.0"
                value={abiInput}
                onChange={(e) => setAbiInput(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
              />
            </label>
            {ncMode === 'chance' && (
              <label className="font-bold space-y-1">
                <span>Dein TMS-Prozentrang (1 – 99)</span>
                <input
                  type="number"
                  min="1"
                  max="99"
                  value={tmsPrInput}
                  onChange={(e) => setTmsPrInput(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                />
              </label>
            )}
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-semibold">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={hasTraining} onChange={(e) => setHasTraining(e.target.checked)} />
              Abgeschlossene medizinische Ausbildung (Bonus)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={hasService} onChange={(e) => setHasService(e.target.checked)} />
              Dienst (FSJ / BFD ≥ 11 Monate)
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {UNIS.map((u) => {
              const reqPr = computeRequiredPr(u, parsedAbi, hasTraining, hasService);
              const diff = parsedPr - reqPr;
              const chanceLabel = diff >= 8 ? 'Sehr hoch' : diff >= 0 ? 'Realistisch' : diff >= -8 ? 'Knapp' : 'Gering';
              const badgeCls =
                chanceLabel === 'Sehr hoch' ? 'bg-emerald-100 text-emerald-900'
                : chanceLabel === 'Realistisch' ? 'bg-blue-100 text-blue-900'
                : chanceLabel === 'Knapp' ? 'bg-amber-100 text-amber-900'
                : 'bg-red-100 text-red-900';

              return (
                <div key={u.name} className={`p-4 rounded-xl border space-y-1.5 ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="font-extrabold text-sm">{u.name}</div>
                  {ncMode === 'target' ? (
                    <div className="text-xs">
                      Benötigter TMS-PR: <strong className="text-red-700 dark:text-red-400 text-sm">≥ {reqPr} %</strong>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs">
                      <span>Ziel: ≥ {reqPr} %</span>
                      <span className={`px-2 py-0.5 rounded-full font-bold ${badgeCls}`}>{chanceLabel}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {toolTab === 'focus' && (
        <div className={`max-w-lg mx-auto rounded-2xl border p-6 text-center space-y-4 ${cardCls}`}>
          <div className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider">Fokus-Station</div>
          <div className="text-5xl font-extrabold font-mono">
            {String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:{String(secondsLeft % 60).padStart(2, '0')}
          </div>
          <div className="flex justify-center gap-2">
            {[25, 45, 60].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => { setFocusRunning(false); setFocusMinutes(m); setSecondsLeft(m * 60); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${focusMinutes === m ? 'bg-blue-700 text-white border-blue-700' : ''}`}
              >
                {m} Min.
              </button>
            ))}
          </div>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => { SoundEngine.click(); setFocusRunning((r) => !r); }}
              className="px-5 py-2.5 rounded-xl bg-red-800 text-white text-xs font-bold"
            >
              {focusRunning ? 'Pausieren' : 'Starten'}
            </button>
            <button
              type="button"
              onClick={() => { setFocusRunning(false); setSecondsLeft(focusMinutes * 60); }}
              className="px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
          <p className={`text-xs flex items-center justify-center gap-1 ${mutedCls}`}>
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Musik & Stille-Modus steuerst du oben rechts in den Einstellungen.
          </p>
        </div>
      )}

      {toolTab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <form onSubmit={addNote} className={`rounded-2xl border p-5 space-y-3 ${cardCls}`}>
            <h2 className="font-extrabold text-sm">Neue Lernnotiz</h2>
            <input
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Titel (z. B. Niere / Puffer)"
              className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
            />
            <textarea
              rows={5}
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              placeholder="Merksätze, Formeln oder Stolpersteine..."
              className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-red-800 text-white text-xs font-bold flex items-center justify-center gap-1.5">
              <Plus className="w-3.5 h-3.5" /> Notiz speichern
            </button>
          </form>
          <div className="lg:col-span-2 space-y-3">
            {notes.length === 0 ? (
              <div className={`rounded-2xl border p-8 text-center text-xs ${cardCls}`}>Noch keine Notizen angelegt.</div>
            ) : (
              notes.map((n) => (
                <div key={n.id} className={`rounded-2xl border p-4 space-y-1 ${cardCls}`}>
                  <div className="flex items-center justify-between">
                    <div className="font-extrabold text-sm">{n.title}</div>
                    <button
                      type="button"
                      onClick={() => setNotes((prev) => prev.filter((x) => x.id !== n.id))}
                      className="text-red-700 hover:opacity-80"
                      aria-label="Notiz löschen"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs whitespace-pre-wrap">{n.body}</p>
                  <div className={`text-[11px] ${mutedCls}`}>{n.createdAt}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
