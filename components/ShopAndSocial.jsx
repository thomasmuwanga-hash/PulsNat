import React, { useState, useMemo, useEffect } from 'react';
import {
  ShoppingBag, Trophy, UserCheck, Award, MessageCircle, Shield, Send,
  Sparkles, Crown, Zap, RefreshCw, Check, Lock, Swords, Shuffle,
  Palette, Smile, Stethoscope, Megaphone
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

export const DEFAULT_AVATAR = {
  skin: '#F1C27D',
  hair: '#1E293B',
  hairStyle: 'short',
  eyeColor: '#2563EB',
  expression: 'smile',
  facialDetail: 'none',
  eyewear: 'none',
  coat: 'white',
  accessory: 'stetho',
  bg: 'clinic',
  frame: 'none',
  title: 'Ersthelfer',
  specialty: 'Notfallmedizin',
  trait: 'Koffein-Junkie',
  motto: 'Bereit für den TMS!'
};

const SKIN_TONES = [
  { id: '#FFE0BD', label: 'Sehr hell' },
  { id: '#F1C27D', label: 'Hell-warm' },
  { id: '#E0AC69', label: 'Mittel' },
  { id: '#C68642', label: 'Bronze' },
  { id: '#8D5524', label: 'Braun' },
  { id: '#5C3317', label: 'Tiefbraun' }
];

const HAIR_COLORS = [
  { id: '#0F172A', label: 'Schwarz' },
  { id: '#3E2723', label: 'Dunkelbraun' },
  { id: '#795548', label: 'Kastanie' },
  { id: '#D97706', label: 'Blond' },
  { id: '#B91C1C', label: 'Kupferrot' },
  { id: '#94A3B8', label: 'Silber' }
];

const EYE_COLORS = [
  { id: '#1E293B', label: 'Dunkel' },
  { id: '#5D4037', label: 'Braun' },
  { id: '#1D4ED8', label: 'Blau' },
  { id: '#047857', label: 'Grün' },
  { id: '#B45309', label: 'Bernstein' }
];

const HAIR_STYLES = [
  { id: 'short', label: 'Kurz' },
  { id: 'messy', label: 'Wuschelig' },
  { id: 'long', label: 'Lang' },
  { id: 'curly', label: 'Locken / Afro' },
  { id: 'bun', label: 'Dutt' },
  { id: 'ponytail', label: 'Pferdeschwanz' },
  { id: 'undercut', label: 'Undercut' },
  { id: 'scrubcap', label: 'OP-Haube' }
];

const EXPRESSIONS = [
  { id: 'smile', label: 'Motiviert' },
  { id: 'focused', label: 'Konzentriert' },
  { id: 'proud', label: 'Stolz' },
  { id: 'tired', label: 'Nachtschicht' },
  { id: 'cool', label: 'Entspannt' }
];

const FACIAL_DETAILS = [
  { id: 'none', label: 'Keine' },
  { id: 'blush', label: 'Wangenröte' },
  { id: 'freckles', label: 'Sommersprossen' },
  { id: 'stubble', label: 'Dreitagebart' },
  { id: 'beard', label: 'Vollbart' },
  { id: 'bandaid', label: 'Pflaster' }
];

const EYEWEAR_OPTIONS = [
  { id: 'none', label: 'Keine' },
  { id: 'round', label: 'Runde Brille' },
  { id: 'rect', label: 'Moderne Brille' },
  { id: 'shades', label: 'Sonnenbrille' },
  { id: 'goggles', label: 'Laborbrille' }
];

const BG_SCENES = [
  { id: 'clinic', label: 'Klinikflur' },
  { id: 'library', label: 'Bibliothek' },
  { id: 'lab', label: 'Biochemie-Labor' },
  { id: 'night', label: 'Nachtschicht' },
  { id: 'er', label: 'Notaufnahme' }
];

const SPECIALTIES = [
  'Notfallmedizin', 'Chirurgie', 'Innere Medizin', 'Neurologie', 'Pädiatrie', 'Kardiologie', 'Forschung'
];

const TRAITS = [
  'Koffein-Junkie', 'Nachtschicht-Profi', 'Anatomie-Ass', 'Ruhe in Person', 'Speed-Rechner', 'Perfektionist'
];

export function CharacterSvg({ avatar: rawAvatar, isChampion = false, size = 152, className = '' }) {
  const avatar = { ...DEFAULT_AVATAR, ...(rawAvatar || {}) };
  const uid = useMemo(() => `av-${Math.random().toString(36).slice(2, 7)}`, []);

  const skin = avatar.skin || '#F1C27D';
  const hair = avatar.hair || '#1E293B';
  const eyeColor = avatar.eyeColor || '#1D4ED8';

  const coatStyle = {
    white: { main: '#F8FAFC', inner: '#1E3A8A', lapel: '#E2E8F0', stroke: '#334155' },
    blue: { main: '#1D4ED8', inner: '#0F172A', lapel: '#1E40AF', stroke: '#1E3A8A' },
    green: { main: '#059669', inner: '#064E3B', lapel: '#047857', stroke: '#065F46' },
    red: { main: '#991B1B', inner: '#450A0A', lapel: '#7F1D1D', stroke: '#450A0A' },
    hoodie: { main: '#334155', inner: '#0F172A', lapel: '#475569', stroke: '#1E293B' },
    gold: { main: '#F59E0B', inner: '#78350F', lapel: '#FBBF24', stroke: '#92400E' }
  }[avatar.coat] || { main: '#F8FAFC', inner: '#1E3A8A', lapel: '#E2E8F0', stroke: '#334155' };

  const bgPalette = {
    clinic: ['#DBEAFE', '#93C5FD'],
    library: ['#FEF3C7', '#D97706'],
    lab: ['#D1FAE5', '#059669'],
    night: ['#0F172A', '#1E3A8A'],
    er: ['#FEE2E2', '#DC2626']
  }[avatar.bg] || ['#DBEAFE', '#93C5FD'];

  const ringStroke = isChampion
    ? '#F59E0B'
    : avatar.frame === 'neon'
      ? '#38BDF8'
      : avatar.frame === 'red'
        ? '#991B1B'
        : avatar.frame === 'emerald'
          ? '#10B981'
          : '#64748B';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      fill="none"
      role="img"
      aria-label={`Charakter ${avatar.title}`}
      className={`shrink-0 ${className}`}
    >
      <style>{`
        @keyframes pulsBreathe-${uid} {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-2px); }
        }
        @keyframes pulsBlink-${uid} {
          0%, 92%, 100% { transform: scaleY(1); }
          96% { transform: scaleY(0.1); }
        }
        @keyframes pulsSteam-${uid} {
          0% { opacity: 0.2; transform: translateY(2px); }
          50% { opacity: 0.85; transform: translateY(-2px); }
          100% { opacity: 0.2; transform: translateY(-5px); }
        }
        .body-${uid} { animation: pulsBreathe-${uid} 3.6s ease-in-out infinite; transform-origin: 80px 140px; }
        .eyes-${uid} { animation: pulsBlink-${uid} 4.5s ease-in-out infinite; transform-origin: 80px 72px; }
        .steam-${uid} { animation: pulsSteam-${uid} 2.2s ease-in-out infinite; }
      `}</style>

      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={bgPalette[0]} />
          <stop offset="100%" stopColor={bgPalette[1]} />
        </linearGradient>
        <clipPath id={`clip-${uid}`}>
          <circle cx="80" cy="80" r="72" />
        </clipPath>
      </defs>

      {/* Hintergrundkreis */}
      <circle cx="80" cy="80" r="72" fill={`url(#bg-${uid})`} />

      <g clipPath={`url(#clip-${uid})`}>
        {/* Szenen-Details */}
        {avatar.bg === 'clinic' && (
          <g opacity="0.22" fill="#1D4ED8">
            <rect x="116" y="24" width="18" height="6" rx="2" />
            <rect x="122" y="18" width="6" height="18" rx="2" />
            <rect x="24" y="34" width="14" height="4" rx="1.5" />
            <rect x="29" y="29" width="4" height="14" rx="1.5" />
          </g>
        )}
        {avatar.bg === 'night' && (
          <g fill="#FDE68A" opacity="0.8">
            <circle cx="30" cy="34" r="2" />
            <circle cx="128" cy="28" r="2.2" />
            <circle cx="118" cy="48" r="1.4" />
            <circle cx="42" cy="22" r="1.3" />
            <path d="M122 32 A9 9 0 1 1 112 22 A7 7 0 1 0 122 32 Z" fill="#FBBF24" />
          </g>
        )}
        {avatar.bg === 'lab' && (
          <g opacity="0.22" stroke="#065F46" strokeWidth="2" fill="none">
            <polygon points="30,30 40,24 50,30 50,42 40,48 30,42" />
            <polygon points="114,32 124,26 134,32 134,44 124,50 114,44" />
          </g>
        )}
        {avatar.bg === 'er' && (
          <path d="M10 42 H36 L44 26 L54 54 L62 36 L68 42 H150" stroke="#991B1B" strokeWidth="2.5" opacity="0.28" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {avatar.bg === 'library' && (
          <g opacity="0.2" fill="#78350F">
            <rect x="18" y="26" width="8" height="32" rx="2" />
            <rect x="28" y="30" width="7" height="28" rx="2" />
            <rect x="126" y="24" width="9" height="34" rx="2" />
          </g>
        )}

        <g className={`body-${uid}`}>
          {/* Hinterhaar-Ebene */}
          {avatar.hairStyle === 'long' && (
            <path d="M44 68 C40 94, 42 122, 48 134 L112 134 C118 122, 120 94, 116 68 C114 42, 46 42, 44 68 Z" fill={hair} />
          )}
          {avatar.hairStyle === 'curly' && (
            <g fill={hair}>
              <circle cx="46" cy="62" r="15" />
              <circle cx="114" cy="62" r="15" />
              <circle cx="52" cy="44" r="16" />
              <circle cx="108" cy="44" r="16" />
              <circle cx="80" cy="36" r="18" />
              <circle cx="64" cy="38" r="15" />
              <circle cx="96" cy="38" r="15" />
            </g>
          )}
          {avatar.hairStyle === 'bun' && (
            <circle cx="80" cy="30" r="14" fill={hair} stroke="#0F172A" strokeWidth="1.2" strokeOpacity="0.25" />
          )}
          {avatar.hairStyle === 'ponytail' && (
            <path d="M106 54 C126 56, 130 82, 122 108 C116 96, 114 78, 102 70 Z" fill={hair} />
          )}

          {/* Schultern & Oberkörper */}
          <path d="M26 158 C30 118, 48 106, 80 106 C112 106, 130 118, 134 158 Z" fill={coatStyle.main} stroke={coatStyle.stroke} strokeWidth="2.2" />

          {/* Shirt / Kragen je nach Outfit */}
          {avatar.coat === 'white' || avatar.coat === 'gold' || avatar.coat === 'red' ? (
            <>
              <path d="M64 106 L80 134 L96 106 Z" fill={coatStyle.inner} />
              <path d="M64 106 L74 132 L58 126 Z" fill={coatStyle.lapel} stroke={coatStyle.stroke} strokeWidth="1.2" />
              <path d="M96 106 L86 132 L102 126 Z" fill={coatStyle.lapel} stroke={coatStyle.stroke} strokeWidth="1.2" />
              {/* Brusttasche + Stifte + Namensschild */}
              <rect x="94" y="130" width="18" height="14" rx="2.5" fill={coatStyle.lapel} stroke={coatStyle.stroke} strokeWidth="1.2" />
              <line x1="99" y1="124" x2="99" y2="132" stroke="#1D4ED8" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="104" y1="125" x2="104" y2="132" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
              <rect x="46" y="132" width="18" height="8" rx="2" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />
              <line x1="49" y1="136" x2="61" y2="136" stroke="#991B1B" strokeWidth="1.6" />
            </>
          ) : avatar.coat === 'hoodie' ? (
            <>
              <path d="M62 106 Q80 120 98 106" stroke="#94A3B8" strokeWidth="2.5" fill="none" />
              <line x1="71" y1="112" x2="71" y2="134" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
              <line x1="89" y1="112" x2="89" y2="134" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
            </>
          ) : (
            /* OP-Kasack V-Ausschnitt */
            <path d="M64 106 L80 126 L96 106" stroke={coatStyle.stroke} strokeWidth="2.4" fill="none" strokeLinejoin="round" />
          )}

          {/* Hals & Schattierung */}
          <rect x="70" y="92" width="20" height="19" rx="7" fill={skin} />
          <path d="M70 96 Q80 104 90 96 L90 102 Q80 108 70 102 Z" fill="#0F172A" opacity="0.14" />

          {/* Ohren */}
          <circle cx="51" cy="74" r="6.5" fill={skin} stroke="#0F172A" strokeWidth="1.2" strokeOpacity="0.2" />
          <circle cx="109" cy="74" r="6.5" fill={skin} stroke="#0F172A" strokeWidth="1.2" strokeOpacity="0.2" />

          {/* Kopf */}
          <rect x="52" y="42" width="56" height="60" rx="26" fill={skin} stroke="#0F172A" strokeWidth="1.5" strokeOpacity="0.22" />

          {/* Gesichtsdetails */}
          {avatar.facialDetail === 'blush' && (
            <g opacity="0.35" fill="#F43F5E">
              <ellipse cx="62" cy="82" rx="6" ry="3.5" />
              <ellipse cx="98" cy="82" rx="6" ry="3.5" />
            </g>
          )}
          {avatar.facialDetail === 'freckles' && (
            <g fill="#92400E" opacity="0.55">
              <circle cx="60" cy="80" r="1.1" /><circle cx="64" cy="82" r="1.1" /><circle cx="62" cy="84" r="1" />
              <circle cx="96" cy="80" r="1.1" /><circle cx="100" cy="82" r="1.1" /><circle cx="98" cy="84" r="1" />
            </g>
          )}
          {avatar.facialDetail === 'stubble' && (
            <path d="M55 82 C57 98, 70 102, 80 102 C90 102, 103 98, 105 82 C98 92, 62 92, 55 82 Z" fill={hair} opacity="0.25" />
          )}
          {avatar.facialDetail === 'beard' && (
            <path d="M53 78 C54 99, 68 105, 80 105 C92 105, 106 99, 107 78 C102 88, 92 91, 80 91 C68 91, 58 88, 53 78 Z" fill={hair} />
          )}
          {avatar.facialDetail === 'bandaid' && (
            <g transform="rotate(-12 96 82)">
              <rect x="89" y="79" width="14" height="6" rx="2" fill="#FDE68A" stroke="#D97706" strokeWidth="1" />
              <rect x="94" y="80" width="4" height="4" fill="#FEF3C7" />
            </g>
          )}

          {/* Augen (mit Blinzeln) */}
          <g className={`eyes-${uid}`}>
            {/* Linkes Auge */}
            <ellipse cx="67" cy="72" rx="5.2" ry="5.5" fill="#FFFFFF" />
            <circle cx="67.5" cy="72" r="3.4" fill={eyeColor} />
            <circle cx="67.5" cy="72" r="1.7" fill="#0F172A" />
            <circle cx="69" cy="70.5" r="1.1" fill="#FFFFFF" />
            {/* Rechtes Auge */}
            <ellipse cx="93" cy="72" rx="5.2" ry="5.5" fill="#FFFFFF" />
            <circle cx="92.5" cy="72" r="3.4" fill={eyeColor} />
            <circle cx="92.5" cy="72" r="1.7" fill="#0F172A" />
            <circle cx="94" cy="70.5" r="1.1" fill="#FFFFFF" />
            {/* Müde Augenringe */}
            {avatar.expression === 'tired' && (
              <>
                <path d="M62 79 Q67 82 72 79" stroke="#64748B" strokeWidth="1.5" opacity="0.6" strokeLinecap="round" />
                <path d="M88 79 Q93 82 98 79" stroke="#64748B" strokeWidth="1.5" opacity="0.6" strokeLinecap="round" />
              </>
            )}
          </g>

          {/* Augenbrauen je nach Mimik */}
          {avatar.expression === 'focused' ? (
            <>
              <path d="M60 63 L73 66" stroke={hair} strokeWidth="2.6" strokeLinecap="round" />
              <path d="M100 63 L87 66" stroke={hair} strokeWidth="2.6" strokeLinecap="round" />
            </>
          ) : avatar.expression === 'tired' ? (
            <>
              <path d="M61 65 Q67 62 73 65" stroke={hair} strokeWidth="2.2" strokeLinecap="round" />
              <path d="M87 65 Q93 62 99 65" stroke={hair} strokeWidth="2.2" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M61 63 Q67 60 73 63" stroke={hair} strokeWidth="2.4" strokeLinecap="round" />
              <path d="M87 63 Q93 60 99 63" stroke={hair} strokeWidth="2.4" strokeLinecap="round" />
            </>
          )}

          {/* Nase */}
          <path d="M80 75 L78.5 81 Q80 82.5 81.5 81" stroke="#0F172A" strokeWidth="1.4" strokeOpacity="0.35" strokeLinecap="round" />

          {/* Mund je nach Mimik */}
          {avatar.expression === 'proud' ? (
            <path d="M71 87 Q80 96 89 87 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
          ) : avatar.expression === 'focused' ? (
            <path d="M74 89 H86" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          ) : avatar.expression === 'tired' ? (
            <path d="M74 90 Q80 87.5 86 90" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          ) : avatar.expression === 'cool' ? (
            <path d="M73 89 Q82 91 88 86.5" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          ) : (
            <path d="M72 87.5 Q80 94 88 87.5" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          )}

          {/* Brillen */}
          {avatar.eyewear === 'round' && (
            <g stroke="#1E293B" strokeWidth="2" fill="rgba(255,255,255,0.18)">
              <circle cx="67" cy="72" r="8.5" />
              <circle cx="93" cy="72" r="8.5" />
              <line x1="75.5" y1="72" x2="84.5" y2="72" />
            </g>
          )}
          {avatar.eyewear === 'rect' && (
            <g stroke="#0F172A" strokeWidth="2.2" fill="rgba(255,255,255,0.18)">
              <rect x="57" y="65" width="19" height="13" rx="3" />
              <rect x="84" y="65" width="19" height="13" rx="3" />
              <line x1="76" y1="71" x2="84" y2="71" />
            </g>
          )}
          {avatar.eyewear === 'shades' && (
            <g stroke="#0F172A" strokeWidth="2" fill="#0F172A">
              <rect x="56" y="65" width="21" height="13" rx="4" />
              <rect x="83" y="65" width="21" height="13" rx="4" />
              <line x1="77" y1="70" x2="83" y2="70" />
              <line x1="60" y1="68" x2="66" y2="74" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.45" />
              <line x1="87" y1="68" x2="93" y2="74" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.45" />
            </g>
          )}
          {avatar.eyewear === 'goggles' && (
            <g stroke="#0284C7" strokeWidth="2.2" fill="rgba(186,230,253,0.45)">
              <rect x="54" y="63" width="52" height="17" rx="6" />
              <line x1="80" y1="63" x2="80" y2="80" stroke="#0284C7" strokeWidth="1.5" />
            </g>
          )}

          {/* Vorderhaar-Ebene */}
          {avatar.hairStyle === 'short' && (
            <path d="M50 64 C50 38, 110 38, 110 64 C104 52, 92 49, 80 51 C68 49, 56 52, 50 64 Z" fill={hair} />
          )}
          {avatar.hairStyle === 'messy' && (
            <path d="M48 64 C47 36, 113 36, 112 64 L106 54 L99 60 L92 50 L82 58 L74 48 L64 58 L56 52 Z" fill={hair} />
          )}
          {avatar.hairStyle === 'undercut' && (
            <path d="M54 56 C55 34, 105 34, 106 56 C95 47, 65 47, 54 56 Z" fill={hair} />
          )}
          {(avatar.hairStyle === 'long' || avatar.hairStyle === 'bun' || avatar.hairStyle === 'ponytail') && (
            <path d="M50 66 C50 38, 110 38, 110 66 C102 52, 86 50, 80 56 C74 50, 58 52, 50 66 Z" fill={hair} />
          )}
          {avatar.hairStyle === 'curly' && (
            <path d="M51 60 C55 46, 105 46, 109 60 C102 53, 58 53, 51 60 Z" fill={hair} />
          )}
          {avatar.hairStyle === 'scrubcap' && (
            <g>
              <path d="M50 60 C50 36, 110 36, 110 60 Z" fill="#0284C7" stroke="#0369A1" strokeWidth="1.8" />
              <rect x="49" y="54" width="62" height="7" rx="3" fill="#0369A1" />
            </g>
          )}

          {/* Medizin-Accessoires */}
          {(avatar.accessory === 'stetho' || avatar.accessory === 'stetho_pro') && (
            <g>
              <path
                d="M60 105 C56 126, 70 134, 80 134 C90 134, 104 126, 100 105"
                stroke={avatar.accessory === 'stetho_pro' ? '#B91C1C' : '#334155'}
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="80" cy="136" r="6" fill={avatar.accessory === 'stetho_pro' ? '#F59E0B' : '#CBD5E1'} stroke="#1E293B" strokeWidth="1.8" />
              <circle cx="80" cy="136" r="2.2" fill="#1E293B" />
            </g>
          )}
          {avatar.accessory === 'headphones' && (
            <g>
              <path d="M58 106 Q80 120 102 106" stroke="#1E293B" strokeWidth="4" fill="none" />
              <rect x="52" y="103" width="9" height="14" rx="4" fill="#DC2626" stroke="#1E293B" strokeWidth="1.5" />
              <rect x="99" y="103" width="9" height="14" rx="4" fill="#DC2626" stroke="#1E293B" strokeWidth="1.5" />
            </g>
          )}
          {avatar.accessory === 'coffee' && (
            <g>
              <path d="M116 122 Q119 116 116 112" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" className={`steam-${uid}`} />
              <path d="M122 122 Q125 116 122 112" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" className={`steam-${uid}`} />
              <path d="M108 126 L111 148 H127 L130 126 Z" fill="#FFFFFF" stroke="#334155" strokeWidth="1.6" />
              <rect x="107" y="124" width="24" height="4.5" rx="1.5" fill="#991B1B" />
              <rect x="110" y="133" width="18" height="7" fill="#D97706" />
            </g>
          )}
          {avatar.accessory === 'clipboard' && (
            <g transform="rotate(-8 120 136)">
              <rect x="108" y="118" width="24" height="32" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="1.6" />
              <rect x="111" y="122" width="18" height="24" rx="1.5" fill="#FFFFFF" />
              <rect x="115" y="116" width="10" height="5" rx="1.5" fill="#94A3B8" />
              <line x1="114" y1="128" x2="126" y2="128" stroke="#1D4ED8" strokeWidth="1.6" />
              <line x1="114" y1="133" x2="124" y2="133" stroke="#64748B" strokeWidth="1.5" />
              <line x1="114" y1="138" x2="125" y2="138" stroke="#64748B" strokeWidth="1.5" />
            </g>
          )}

          {/* Champion-Krone */}
          {isChampion && (
            <polygon points="62,36 68,20 80,30 92,20 98,36" fill="#FBBF24" stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
          )}
        </g>
      </g>

      {/* Außenrahmen */}
      <circle cx="80" cy="80" r="72" stroke={ringStroke} strokeWidth={isChampion || avatar.frame === 'neon' ? 5 : 3.5} />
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
  const [editorTab, setEditorTab] = useState('face'); // 'face' | 'hair' | 'outfit' | 'profile'
  const [duelScore, setDuelScore] = useState({ you: 0, rival: 0, round: 0 });
  const [chatMsgs, setChatMsgs] = useState([
    { id: 'm1', author: 'Dr. Puls', text: 'Willkommen auf der Station! Wer macht heute den Ernstfall-Check?' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [fbCategory, setFbCategory] = useState('bug');
  const [fbPage, setFbPage] = useState('practice');
  const [fbMessage, setFbMessage] = useState('');
  const [fbFilter, setFbFilter] = useState('all');
  const [bannerDraft, setBannerDraft] = useState(announcement);
  const [maintDraft, setMaintDraft] = useState(maintenanceMode);

  useEffect(() => { setBannerDraft(announcement); }, [announcement]);
  useEffect(() => { setMaintDraft(maintenanceMode); }, [maintenanceMode]);

  const cardCls = darkMode
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const subCls = darkMode
    ? 'bg-slate-950 border-slate-800 text-slate-100'
    : 'bg-slate-50 border-slate-200 text-slate-900';
  const mutedCls = darkMode ? 'text-slate-400' : 'text-slate-600';

  const avatar = useMemo(() => ({
    ...DEFAULT_AVATAR,
    ...(avatarConfig || {})
  }), [avatarConfig]);

  const updateField = (patch) => {
    SoundEngine.click();
    onUpdateAvatar?.({ ...avatar, ...patch });
  };

  const randomizeAvatar = () => {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const coats = ['white', 'blue', 'green', 'red', 'hoodie', ...(unlockedItems.includes('coat_gold') ? ['gold'] : [])];
    const accs = ['stetho', 'coffee', 'clipboard', 'headphones', 'none', ...(unlockedItems.includes('acc_stetho_pro') ? ['stetho_pro'] : [])];
    SoundEngine.win();
    onUpdateAvatar?.({
      ...avatar,
      skin: pick(SKIN_TONES).id,
      hair: pick(HAIR_COLORS).id,
      hairStyle: pick(HAIR_STYLES).id,
      eyeColor: pick(EYE_COLORS).id,
      expression: pick(EXPRESSIONS).id,
      facialDetail: pick(FACIAL_DETAILS).id,
      eyewear: pick(EYEWEAR_OPTIONS).id,
      coat: pick(coats),
      accessory: pick(accs),
      bg: pick(BG_SCENES).id,
      specialty: pick(SPECIALTIES),
      trait: pick(TRAITS)
    });
  };

  const isChampionEligible = weeklyWins > 0 || (ranking[0] && authUser && ranking[0].id === authUser.id);

  const filteredItems = useMemo(
    () => (shopCat === 'all' ? SHOP_ITEMS : SHOP_ITEMS.filter((i) => i.cat === shopCat)),
    [shopCat]
  );

  const filteredFeedback = useMemo(() => {
    if (fbFilter === 'open') return feedbackList.filter((f) => f.status !== 'done');
    if (fbFilter === 'done') return feedbackList.filter((f) => f.status === 'done');
    return feedbackList;
  }, [feedbackList, fbFilter]);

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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Linke Seite: Klinik-Ausweis Live-Vorschau */}
          <div className={`lg:col-span-5 rounded-2xl border p-6 flex flex-col items-center text-center space-y-4 ${cardCls}`}>
            <div className="w-full flex items-center justify-between text-xs">
              <span className="px-2.5 py-1 rounded-full bg-red-800/10 text-red-800 dark:text-red-400 font-extrabold">
                Klinik-Ausweis
              </span>
              <button
                type="button"
                onClick={randomizeAvatar}
                className={`px-3 py-1.5 rounded-xl border font-bold flex items-center gap-1.5 hover:border-blue-600 transition ${subCls}`}
              >
                <Shuffle className="w-3.5 h-3.5 text-blue-600" /> Zufall
              </button>
            </div>

            <CharacterSvg avatar={avatar} isChampion={isChampionEligible} size={184} />

            <div className="space-y-1 w-full">
              <div className="font-extrabold text-lg">{authUser?.user_metadata?.username || authUser?.email?.split('@')[0] || 'Dein Charakter'}</div>
              <div className="text-xs font-extrabold text-red-800 dark:text-red-400">{avatar.title} · {avatar.specialty}</div>
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-700 dark:text-blue-400 text-[11px] font-bold mt-1">
                <Sparkles className="w-3 h-3" /> {avatar.trait}
              </div>
              {avatar.motto && (
                <p className={`text-xs italic pt-2 ${mutedCls}`}>„{avatar.motto}“</p>
              )}
            </div>

            <div className={`w-full grid grid-cols-3 gap-2 pt-2 text-[11px] font-bold`}>
              <div className={`p-2 rounded-xl border ${subCls}`}>
                <div className={mutedCls}>XP</div>
                <div className="text-sm font-extrabold">{xp}</div>
              </div>
              <div className={`p-2 rounded-xl border ${subCls}`}>
                <div className={mutedCls}>Siege</div>
                <div className="text-sm font-extrabold">{weeklyWins}</div>
              </div>
              <div className={`p-2 rounded-xl border ${subCls}`}>
                <div className={mutedCls}>Coins</div>
                <div className="text-sm font-extrabold text-amber-600">{coins}</div>
              </div>
            </div>
          </div>

          {/* Rechte Seite: Detaillierter Editor mit 4 Kategorien */}
          <div className={`lg:col-span-7 rounded-2xl border p-5 space-y-4 text-xs ${cardCls}`}>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {[
                { id: 'face', label: 'Gesicht & Mimik', icon: Smile },
                { id: 'hair', label: 'Haare & Brille', icon: Palette },
                { id: 'outfit', label: 'Outfit & Gear', icon: Stethoscope },
                { id: 'profile', label: 'Charakter', icon: UserCheck }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => { SoundEngine.click(); setEditorTab(tab.id); }}
                    className={`py-2 px-2 rounded-xl border font-bold flex items-center justify-center gap-1.5 ${
                      editorTab === tab.id ? 'bg-red-800 text-white border-red-800' : subCls
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {editorTab === 'face' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="font-extrabold">Hautton</div>
                  <div className="flex flex-wrap gap-2">
                    {SKIN_TONES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => updateField({ skin: s.id })}
                        title={s.label}
                        className={`w-9 h-9 rounded-full border-2 transition ${avatar.skin === s.id ? 'border-red-800 scale-110 ring-2 ring-red-800/30' : 'border-slate-300'}`}
                        style={{ backgroundColor: s.id }}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-extrabold">Mimik / Stimmung</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {EXPRESSIONS.map((ex) => (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => updateField({ expression: ex.id })}
                        className={`py-2 px-3 rounded-xl border font-bold ${avatar.expression === ex.id ? 'bg-blue-700 text-white border-blue-700' : subCls}`}
                      >
                        {ex.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-extrabold">Augenfarbe</div>
                  <div className="flex flex-wrap gap-2">
                    {EYE_COLORS.map((ec) => (
                      <button
                        key={ec.id}
                        type="button"
                        onClick={() => updateField({ eyeColor: ec.id })}
                        className={`px-3 py-1.5 rounded-xl border font-bold flex items-center gap-1.5 ${avatar.eyeColor === ec.id ? 'bg-blue-700 text-white border-blue-700' : subCls}`}
                      >
                        <span className="w-3 h-3 rounded-full border border-white/50" style={{ backgroundColor: ec.id }} />
                        {ec.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-extrabold">Gesichts-Details</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {FACIAL_DETAILS.map((fd) => (
                      <button
                        key={fd.id}
                        type="button"
                        onClick={() => updateField({ facialDetail: fd.id })}
                        className={`py-2 px-3 rounded-xl border font-bold ${avatar.facialDetail === fd.id ? 'bg-blue-700 text-white border-blue-700' : subCls}`}
                      >
                        {fd.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {editorTab === 'hair' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="font-extrabold">Frisur</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {HAIR_STYLES.map((hs) => (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => updateField({ hairStyle: hs.id })}
                        className={`py-2 px-2.5 rounded-xl border font-bold ${avatar.hairStyle === hs.id ? 'bg-blue-700 text-white border-blue-700' : subCls}`}
                      >
                        {hs.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-extrabold">Haarfarbe</div>
                  <div className="flex flex-wrap gap-2">
                    {HAIR_COLORS.map((hc) => (
                      <button
                        key={hc.id}
                        type="button"
                        onClick={() => updateField({ hair: hc.id })}
                        title={hc.label}
                        className={`px-3 py-1.5 rounded-xl border font-bold flex items-center gap-1.5 ${avatar.hair === hc.id ? 'bg-blue-700 text-white border-blue-700' : subCls}`}
                      >
                        <span className="w-3.5 h-3.5 rounded-full border border-white/50" style={{ backgroundColor: hc.id }} />
                        {hc.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-extrabold">Brille / Schutzbrille</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {EYEWEAR_OPTIONS.map((ew) => (
                      <button
                        key={ew.id}
                        type="button"
                        onClick={() => updateField({ eyewear: ew.id })}
                        className={`py-2 px-3 rounded-xl border font-bold ${avatar.eyewear === ew.id ? 'bg-blue-700 text-white border-blue-700' : subCls}`}
                      >
                        {ew.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {editorTab === 'outfit' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="font-extrabold">Kittel & Kleidung</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      { id: 'white', label: 'Arztkittel (Weiß)' },
                      { id: 'blue', label: 'OP-Kasack (Blau)' },
                      { id: 'green', label: 'OP-Kasack (Grün)' },
                      { id: 'red', label: 'Notarzt-Jacke' },
                      { id: 'hoodie', label: 'Medi-Hoodie' },
                      ...(unlockedItems.includes('coat_gold') ? [{ id: 'gold', label: 'Goldener Kittel ★' }] : [])
                    ].map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => updateField({ coat: c.id })}
                        className={`py-2 px-3 rounded-xl border font-bold ${avatar.coat === c.id ? 'bg-blue-700 text-white border-blue-700' : subCls}`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-extrabold">Accessoire / Requisit</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      { id: 'stetho', label: 'Stethoskop' },
                      ...(unlockedItems.includes('acc_stetho_pro') ? [{ id: 'stetho_pro', label: 'Kardio-Stethoskop ★' }] : []),
                      { id: 'coffee', label: 'Kaffeebecher' },
                      { id: 'clipboard', label: 'Klemmbrett' },
                      { id: 'headphones', label: 'Kopfhörer' },
                      { id: 'none', label: 'Keins' }
                    ].map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => updateField({ accessory: acc.id })}
                        className={`py-2 px-3 rounded-xl border font-bold ${avatar.accessory === acc.id ? 'bg-blue-700 text-white border-blue-700' : subCls}`}
                      >
                        {acc.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-extrabold">Hintergrund-Szene</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {BG_SCENES.map((bg) => (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => updateField({ bg: bg.id })}
                        className={`py-2 px-3 rounded-xl border font-bold ${avatar.bg === bg.id ? 'bg-blue-700 text-white border-blue-700' : subCls}`}
                      >
                        {bg.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-extrabold">Ausweis-Rahmen</div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'none', label: 'Standard' },
                      { id: 'red', label: 'Klinik-Rot' },
                      { id: 'emerald', label: 'OP-Grün' },
                      ...(unlockedItems.includes('frame_neon') ? [{ id: 'neon', label: 'Neon-Blau ★' }] : [])
                    ].map((fr) => (
                      <button
                        key={fr.id}
                        type="button"
                        onClick={() => updateField({ frame: fr.id })}
                        className={`py-1.5 px-3 rounded-xl border font-bold ${avatar.frame === fr.id ? 'bg-blue-700 text-white border-blue-700' : subCls}`}
                      >
                        {fr.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {editorTab === 'profile' && (
              <div className="space-y-4">
                <label className="block font-bold space-y-1.5">
                  <span>Titel</span>
                  <select
                    value={avatar.title}
                    onChange={(e) => updateField({ title: e.target.value })}
                    className={`w-full p-2.5 rounded-xl border ${subCls}`}
                  >
                    <option value="Ersthelfer">Ersthelfer</option>
                    <option value="Famulant">Famulant</option>
                    <option value="PJ-ler">PJ-ler</option>
                    <option value="Stationsarzt">Stationsarzt</option>
                    <option value="TMS-Kämpfer">TMS-Kämpfer</option>
                    {unlockedItems.includes('title_synapse') && <option value="Synapsen-Jäger">Synapsen-Jäger ★</option>}
                  </select>
                </label>

                <label className="block font-bold space-y-1.5">
                  <span>Wunsch-Fachrichtung</span>
                  <select
                    value={avatar.specialty}
                    onChange={(e) => updateField({ specialty: e.target.value })}
                    className={`w-full p-2.5 rounded-xl border ${subCls}`}
                  >
                    {SPECIALTIES.map((sp) => <option key={sp} value={sp}>{sp}</option>)}
                  </select>
                </label>

                <div className="space-y-2">
                  <div className="font-extrabold">Charakter-Eigenschaft</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {TRAITS.map((tr) => (
                      <button
                        key={tr}
                        type="button"
                        onClick={() => updateField({ trait: tr })}
                        className={`py-2 px-3 rounded-xl border font-bold ${avatar.trait === tr ? 'bg-blue-700 text-white border-blue-700' : subCls}`}
                      >
                        {tr}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block font-bold space-y-1.5">
                  <span>Dein Motto / Status-Spruch</span>
                  <input
                    type="text"
                    maxLength={60}
                    value={avatar.motto || ''}
                    onChange={(e) => onUpdateAvatar?.({ ...avatar, motto: e.target.value })}
                    placeholder="z. B. Noch ein Kapitel, dann Schlaf..."
                    className={`w-full p-2.5 rounded-xl border ${subCls}`}
                  />
                </label>
              </div>
            )}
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
            {bannerDraft.trim() && (
              <div className="rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold py-2 px-3 flex items-center justify-center gap-2">
                <Megaphone className="w-4 h-4" />
                <span>Vorschau: {bannerDraft.trim()}</span>
              </div>
            )}
            <button
              type="button"
              onClick={async () => {
                await onSaveAppSettings?.({ maintenance_mode: maintDraft, announcement: bannerDraft.trim() });
              }}
              className="px-4 py-2 rounded-xl bg-blue-700 text-white font-bold"
            >
              Live speichern
            </button>
          </div>

          <div className={`rounded-2xl border p-5 space-y-3 text-xs ${cardCls}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-extrabold text-sm">Eingegangenes Feedback ({filteredFeedback.length} / {feedbackList.length})</h3>
              <div className="flex gap-1">
                {[
                  { id: 'all', l: 'Alle' },
                  { id: 'open', l: 'Offen' },
                  { id: 'done', l: 'Erledigt' }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFbFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg border font-bold ${fbFilter === f.id ? 'bg-blue-700 text-white border-blue-700' : ''}`}
                  >
                    {f.l}
                  </button>
                ))}
              </div>
            </div>
            {filteredFeedback.length === 0 ? (
              <p className={mutedCls}>Keine Meldungen in dieser Ansicht.</p>
            ) : (
              filteredFeedback.map((f) => (
                <div key={f.id} className={`p-3 rounded-xl border flex items-start justify-between gap-3 ${f.status === 'done' ? 'opacity-50' : ''}`}>
                  <div>
                    <div className="font-bold">{(f.category || 'info').toUpperCase()} · {f.page || 'allgemein'} · {f.user_email || 'Gast'}</div>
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
