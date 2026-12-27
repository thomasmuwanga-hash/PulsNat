import React, { useState, useMemo } from 'react';
import {
  ShoppingBag, Trophy, UserCheck, Award, MessageCircle, Shield, Send,
  Sparkles, Crown, Zap, RefreshCw, Check, Lock, Swords
} from 'lucide-react';
import { SoundEngine } from '../utils/audioEngine';

const SHOP_ITEMS = [
  // 1. Charakter-Gear
  { id: 'coat_gold', cat: 'gear', name: 'Goldener Kittel', desc: 'Edler Klinik-Kittel für deinen SVG-Charakter.', price: 140, requiresChampion: false },
  { id: 'acc_stetho_pro', cat: 'gear', name: 'Kardiologie-Stethoskop', desc: 'Doppelkopf-Stethoskop um den Hals.', price: 90, requiresChampion: false },
  // 2. Profil-Style
  { id: 'frame_neon', cat: 'style', name: 'Neon-Klinik-Rahmen', desc: 'Leuchtender Rahmen für Ausweis & Ranking.', price: 110, requiresChampion: false },
  { id: 'title_synapse', cat: 'style', name: 'Titel: Synapsen-Jäger', desc: 'Schaltet den Titel im Charakter-Editor frei.', price: 75, requiresChampion: false },
  // 3. Power-Ups
  { id: 'shield_pack', cat: 'power', name: 'Streak-Schutz (Eis-Pack)', desc: 'Sichert deine Serie bei einem Pausentag.', price: 65, requiresChampion: false },
  { id: 'xp_2x', cat: 'power', name: '2× XP-Boost (Session)', desc: 'Verdoppelt die XP deiner nächsten Übung.', price: 85, requiresChampion: false },
  // 4. Deal der Woche & Champion-Regal
  { id: 'deal_week', cat: 'champion', name: 'Deal der Woche: Starter-Bundle', desc: '30 % Rabatt: +2 Joker & +1 Eis-Pack.', price: 70, badge: '-30 %', requiresChampion: false },
  { id: 'champ_crown', cat: 'champion', name: 'Chefarzt-Krone (Champion-Regal)', desc: 'Exklusiv für Top-3- oder Wochensieger.', price: 220, requiresChampion: true },
  // 5. Lern-Booster
  { id: 'joker_5050', cat: 'learn', name: '3× 50/50-Ausschluss-Joker', desc: 'Streicht im Training 2 falsche Optionen.', price: 55, requiresChampion: false },
  { id: 'pack_formulas', cat: 'learn', name: 'High-Yield-Merksatz-Pack', desc: 'Schaltet Formeln & Regelkreise im Feed frei.', price: 95, requiresChampion: false },
  { id: 'boost_24h', cat: 'learn', name: 'Lern-Multiplikator (24h)', desc: '+50 % Extra-XP auf Kapitel & Fehler-Klinik.', price: 120, requiresChampion: false }
];

function CharacterSvg({ avatar, isChampion }) {
  const coatFill =
    avatar.coat === 'gold' ? '#F59E0B'
    : avatar.coat === 'blue' ? '#1D4ED8'
    : '#F8FAFC';
  const ringStroke = isChampion ? '#F59E0B' : avatar.frame === 'neon' ? '#2563EB' : '#94A3B8';

  return (
    <svg viewBox="0 0 120 120" className="w-28 h-28 mx-auto" role="img" aria-label="SVG Charakter">
      <circle cx="60" cy="60" r="54" fill="#0F172A" stroke={ringStroke} strokeWidth={isChampion ? 5 : 3} />
      {isChampion && <polygon points="44,24 52,12 60,22 68,12 76,24" fill="#FBBF24" stroke="#B45309" strokeWidth="1.5" />}
      {/* Schultern / Kittel */}
      <path d="M24 106 C28 80, 42 74, 60 74 C78 74, 92 80, 96 106 Z" fill={coatFill} stroke="#334155" strokeWidth="2" />
      {/* Kopf */}
      <circle cx="60" cy="54" r="21" fill={avatar.skin || '#F1C27D'} stroke="#334155" strokeWidth="2" />
      {/* Haare */}
      {avatar.hairStyle === 'bun' ? (
        <circle cx="60" cy="30" r="9" fill={avatar.hair || '#1E293B'} />
      ) : (
        <path d="M39 50 C40 31, 80 31, 81 50 C75 41, 45 41, 39 50 Z" fill={avatar.hair || '#1E293B'} />
      )}
      {/* Augen & Mund */}
      <circle cx="52" cy="55" r="2.5" fill="#0F172A" />
      <circle cx="68" cy="55" r="2.5" fill="#0F172A" />
      <path d="M53 65 Q60 70 67 65" stroke="#0F172A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      {/* Stethoskop */}
      {avatar.accessory === 'stetho' && (
        <path d="M44 76 Q60 98 76 76" stroke="#991B1B" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
}

export default function ShopAndSocial({
  darkMode = false,
  supabase,
  authUser,
  isStaff = false,
  coins = 0,
  xp = 0,
  weeklyXp = 0,
  weeklyWins = 0,
  jokers = 3,
  streakShields = 1,
  unlockedItems = [],
  avatarConfig,
  onUpdateAvatar,
  onBuyItem,
  ranking = [],
  onRefreshRanking,
  maintenanceMode = true,
  announcement = '',
  onSaveAppSettings,
  feedbackList = [],
  onSubmitFeedback,
  onMarkFeedbackDone,
  onShowToast
}) {
  const [section, setSection] = useState('shop'); // 'shop' | 'ranking' | 'avatar' | 'social' | 'feedback' | 'admin'
  const [shopCat, setShopCat] = useState('all');
  const [duelScore, setDuelScore] = useState({ you: 0, rival: 0, round: 0 });
  const [chatMsgs, setChatMsgs] = useState([
    { id: 'm1', author: 'Dr. Puls', text: 'Willkommen auf der Station! Wer macht heute den Ernstfall-Check?' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [fbCategory, setFbCategory] = useState('bug');
  const [fbPage, setFbPage] = useState('practice');
  const [fbMessage, setFbMessage] = useState('');
  const [bannerDraft, setBannerDraft] = useState(announcement);
  const [maintDraft, setMaintDraft] = useState(maintenanceMode);

  const cardCls = darkMode
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const mutedCls = darkMode ? 'text-slate-400' : 'text-slate-600';

  const avatar = useMemo(() => ({
    skin: '#F1C27D',
    hair: '#1E293B',
    hairStyle: 'short',
    coat: 'white',
    accessory: 'stetho',
    frame: 'none',
    title: 'Ersthelfer',
    ...(avatarConfig || {})
  }), [avatarConfig]);

  const isChampionEligible = weeklyWins > 0 || (ranking[0] && authUser && ranking[0].id === authUser.id);

  const filteredItems = useMemo(
    () => (shopCat === 'all' ? SHOP_ITEMS : SHOP_ITEMS.filter((i) => i.cat === shopCat)),
    [shopCat]
  );

  const handleDuelAnswer = (choice) => {
    const correct = 1; // Beispiel-Runde: 3 Na+ raus, 2 K+ rein
    const rivalHit = Math.random() > 0.45;
    const youHit = choice === correct;
    if (youHit) SoundEngine.ok(); else SoundEngine.err();
    setDuelScore((prev) => ({
      you: prev.you + (youHit ? 1 : 0),
      rival: prev.rival + (rivalHit ? 1 : 0),
      round: prev.round + 1
    }));
  };

  const sendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    SoundEngine.click();
    setChatMsgs((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, author: authUser?.email?.split('@')[0] || 'Du', text: chatInput.trim() }
    ]);
    setChatInput('');
  };

  const sendFeedback = async (e) => {
    e.preventDefault();
    if (!fbMessage.trim()) return;
    await onSubmitFeedback?.({ category: fbCategory, page: fbPage, message: fbMessage.trim() });
    setFbMessage('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'shop', label: 'Klinik-Shop', icon: ShoppingBag },
          { id: 'ranking', label: 'Wochenranking', icon: Trophy },
          { id: 'avatar', label: 'Charakter-Editor', icon: UserCheck },
          { id: 'social', label: 'Duelle & Chat', icon: MessageCircle },
          { id: 'feedback', label: 'Feedback melden', icon: Send },
          ...(isStaff ? [{ id: 'admin', label: 'Live-Admin', icon: Shield }] : [])
        ].map((t) => {
          const Icon = t.icon;
          const active = section === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => { SoundEngine.click(); setSection(t.id); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                active ? 'bg-blue-700 text-white border-blue-700' : cardCls
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {section === 'shop' && (
        <div className="space-y-4">
          <div className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${cardCls}`}>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {[
                { id: 'all', l: 'Alle' },
                { id: 'gear', l: '1. Charakter-Gear' },
                { id: 'style', l: '2. Profil-Style' },
                { id: 'power', l: '3. Power-Ups' },
                { id: 'champion', l: '4. Deal & Champion' },
                { id: 'learn', l: '5. Lern-Booster' }
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setShopCat(c.id)}
                  className={`px-3 py-1.5 rounded-lg font-bold border ${shopCat === c.id ? 'bg-red-800 text-white border-red-800' : ''}`}
                >
                  {c.l}
                </button>
              ))}
            </div>
            <div className="text-xs font-extrabold flex items-center gap-3">
              <span>Coins: {coins}</span>
              <span>50/50-Joker: {jokers}</span>
              <span>Eis-Packs: {streakShields}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map((item) => {
              const owned = unlockedItems.includes(item.id);
              const locked = item.requiresChampion && !isChampionEligible;
              return (
                <div key={item.id} className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${cardCls}`}>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-extrabold text-sm">{item.name}</h3>
                      {item.badge && <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold">{item.badge}</span>}
                    </div>
                    <p className={`text-xs ${mutedCls}`}>{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    disabled={owned || locked || coins < item.price}
                    onClick={() => onBuyItem?.(item)}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
                      owned ? 'bg-emerald-100 text-emerald-900'
                      : locked ? 'bg-slate-200 text-slate-600 cursor-not-allowed'
                      : coins >= item.price ? 'bg-red-800 text-white hover:bg-red-900'
                      : 'bg-slate-300 text-slate-600 cursor-not-allowed'
                    }`}
                  >
                    {owned ? <><Check className="w-3.5 h-3.5" /> Besitzt du</>
                      : locked ? <><Lock className="w-3.5 h-3.5" /> Champion-Regal</>
                      : <><Sparkles className="w-3.5 h-3.5" /> Kaufen ({item.price} Coins)</>}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {section === 'ranking' && (
        <div className={`rounded-2xl border p-5 space-y-4 ${cardCls}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-extrabold text-base flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-500" /> Wochenranking & Chefarzt der Woche
              </h2>
              <p className={`text-xs ${mutedCls}`}>
                Platz 1 erhält den Gold-Rahmen, 1× Gratis-Item / Champion-Regal & Top-3 bekommen +15 % Fokus-Boost. Deine Woche: {weeklyXp} XP · Siege: {weeklyWins}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onRefreshRanking?.()}
              className="px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Aktualisieren
            </button>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {ranking.length === 0 ? (
              <p className={`py-6 text-center text-xs ${mutedCls}`}>Noch keine Einträge geladen.</p>
            ) : (
              ranking.map((row, i) => (
                <div key={row.id || i} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center font-extrabold ${
                      i === 0 ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-500'
                      : i < 3 ? 'bg-blue-700 text-white'
                      : 'bg-slate-200 text-slate-800'
                    }`}>
                      {i + 1}
                    </span>
                    <div>
                      <div className="font-extrabold flex items-center gap-1.5">
                        <span>{row.username || row.email?.split('@')[0] || 'Lernende/r'}</span>
                        {i === 0 && <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px]">Chefarzt der Woche</span>}
                      </div>
                      <div className={mutedCls}>Gesamt: {row.xp ?? 0} XP · Siege: {row.weekly_wins ?? 0}</div>
                    </div>
                  </div>
                  <div className="font-extrabold text-red-800 dark:text-red-400">{row.weekly_xp ?? 0} XP</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {section === 'avatar' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className={`rounded-2xl border p-6 text-center space-y-3 ${cardCls}`}>
            <CharacterSvg avatar={avatar} isChampion={isChampionEligible} />
            <div className="font-extrabold text-base">{avatar.title}</div>
            <div className={`text-xs ${mutedCls}`}>{xp} XP · {weeklyWins} Wochensiege</div>
          </div>
          <div className={`rounded-2xl border p-5 space-y-3 text-xs ${cardCls}`}>
            <h2 className="font-extrabold text-sm">SVG-Charakter anpassen</h2>
            <label className="block font-bold space-y-1">
              <span>Kittel</span>
              <select
                value={avatar.coat}
                onChange={(e) => onUpdateAvatar?.({ ...avatar, coat: e.target.value })}
                className={`w-full p-2 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`}
              >
                <option value="white">Weißer Arztkittel</option>
                <option value="blue">Klinikblau</option>
                {unlockedItems.includes('coat_gold') && <option value="gold">Goldener Kittel</option>}
              </select>
            </label>
            <label className="block font-bold space-y-1">
              <span>Frisur</span>
              <select
                value={avatar.hairStyle}
                onChange={(e) => onUpdateAvatar?.({ ...avatar, hairStyle: e.target.value })}
                className={`w-full p-2 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`}
              >
                <option value="short">Kurz</option>
                <option value="bun">Dutt</option>
              </select>
            </label>
            <label className="block font-bold space-y-1">
              <span>Titel</span>
              <select
                value={avatar.title}
                onChange={(e) => onUpdateAvatar?.({ ...avatar, title: e.target.value })}
                className={`w-full p-2 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`}
              >
                <option value="Ersthelfer">Ersthelfer</option>
                <option value="Famulant">Famulant</option>
                {unlockedItems.includes('title_synapse') && <option value="Synapsen-Jäger">Synapsen-Jäger</option>}
              </select>
            </label>
          </div>
        </div>
      )}

      {section === 'social' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className={`rounded-2xl border p-5 space-y-3 ${cardCls}`}>
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-sm flex items-center gap-1.5"><Swords className="w-4 h-4 text-red-700" /> Blitz-Duell</h2>
              <span className="text-xs font-extrabold">Du {duelScore.you} : {duelScore.rival} Rivale</span>
            </div>
            <p className="text-xs font-semibold">Stöchiometrie der Na+/K+-ATPase pro 1 ATP?</p>
            <div className="grid grid-cols-1 gap-2 text-xs">
              {['2 Na+ raus, 3 K+ rein', '3 Na+ raus, 2 K+ rein', '1 Na+ raus, 1 K+ rein'].map((opt, i) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleDuelAnswer(i)}
                  className="p-2.5 rounded-xl border text-left font-bold hover:border-blue-700"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className={`rounded-2xl border p-5 space-y-3 ${cardCls}`}>
            <h2 className="font-extrabold text-sm flex items-center gap-1.5"><Zap className="w-4 h-4 text-blue-700" /> Stations-Chat</h2>
            <div className="h-44 overflow-y-auto space-y-2 text-xs">
              {chatMsgs.map((m) => (
                <div key={m.id} className={`p-2.5 rounded-xl ${darkMode ? 'bg-slate-950' : 'bg-slate-50'}`}>
                  <strong>{m.author}:</strong> {m.text}
                </div>
              ))}
            </div>
            <form onSubmit={sendChat} className="flex gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Nachricht an die Gruppe..."
                className={`flex-1 px-3 py-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`}
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold">Senden</button>
            </form>
          </div>
        </div>
      )}

      {section === 'feedback' && (
        <form onSubmit={sendFeedback} className={`max-w-2xl rounded-2xl border p-6 space-y-3 text-xs ${cardCls}`}>
          <h2 className="font-extrabold text-base flex items-center gap-2"><Award className="w-4 h-4 text-red-700" /> Tester-Feedback & Bug-Report</h2>
          <div className="grid grid-cols-2 gap-2">
            <select value={fbCategory} onChange={(e) => setFbCategory(e.target.value)} className={`p-2.5 rounded-xl border font-bold ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`}>
              <option value="bug">Bug / Fehler</option>
              <option value="idea">Verbesserungsvorschlag</option>
              <option value="question">Aufgaben-Hinweis</option>
            </select>
            <input value={fbPage} onChange={(e) => setFbPage(e.target.value)} placeholder="Bereich (z. B. Lehrbuch)" className={`p-2.5 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`} />
          </div>
          <textarea rows={4} value={fbMessage} onChange={(e) => setFbMessage(e.target.value)} placeholder="Was ist passiert oder was fehlt dir noch?" className={`w-full p-3 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`} />
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-red-800 text-white font-bold">An Admin senden</button>
        </form>
      )}

      {section === 'admin' && isStaff && (
        <div className="space-y-4">
          <div className={`rounded-2xl border p-5 space-y-3 text-xs ${cardCls}`}>
            <h2 className="font-extrabold text-base">Live-Admin-Konsole (Supabase app_settings)</h2>
            <label className="flex items-center gap-2 font-bold">
              <input type="checkbox" checked={maintDraft} onChange={(e) => setMaintDraft(e.target.checked)} />
              Globaler Wartungsmodus aktiv
            </label>
            <input
              value={bannerDraft}
              onChange={(e) => setBannerDraft(e.target.value)}
              placeholder="Ankündigungs-Banner (leer = aus)"
              className={`w-full p-2.5 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-700' : ''}`}
            />
            <button
              type="button"
              onClick={async () => {
                await onSaveAppSettings?.({ maintenance_mode: maintDraft, announcement: bannerDraft.trim() });
                onShowToast?.('Live-Einstellungen gespeichert.');
              }}
              className="px-4 py-2 rounded-xl bg-blue-700 text-white font-bold"
            >
              Live speichern
            </button>
          </div>

          <div className={`rounded-2xl border p-5 space-y-2 text-xs ${cardCls}`}>
            <h3 className="font-extrabold text-sm">Eingegangenes Feedback ({feedbackList.length})</h3>
            {feedbackList.length === 0 ? (
              <p className={mutedCls}>Noch keine Meldungen vorhanden.</p>
            ) : (
              feedbackList.map((f) => (
                <div key={f.id} className={`p-3 rounded-xl border flex items-start justify-between gap-3 ${f.status === 'done' ? 'opacity-50' : ''}`}>
                  <div>
                    <div className="font-bold">{f.category.toUpperCase()} · {f.page} · {f.user_email || 'Gast'}</div>
                    <div>{f.message}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onMarkFeedbackDone?.(f.id, f.status === 'done' ? 'open' : 'done')}
                    className="px-3 py-1 rounded-lg bg-emerald-700 text-white font-bold shrink-0"
                  >
                    {f.status === 'done' ? 'Erledigt ✓' : 'Abhaken'}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
