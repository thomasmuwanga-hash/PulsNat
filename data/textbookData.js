import React from 'react';

// ============================================================================
// PULSNAT LEHRBUCH-GRAFIKEN (SVG-KOMPONENTEN FÜR ALLE 4 BÄNDE)
// ============================================================================

export function TextbookDiagram({ diagramId, darkMode = false }) {
  if (!diagramId) return null;

  const strokeMain = darkMode ? '#E2E8F0' : '#0F172A';
  const strokeMuted = darkMode ? '#64748B' : '#94A3B8';
  const bgBox = darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200';
  const textFill = darkMode ? '#F8FAFC' : '#0F172A';
  const subFill = darkMode ? '#94A3B8' : '#475569';

  switch (diagramId) {
    // 1. CHEMIE: BOHRSCHES SCHALENMODELL (K-, L-, M-Schale + Valenzelektronen)
    case 'chem_shells':
      return (
        <div className={`p-4 rounded-2xl border space-y-2 ${bgBox}`}>
          <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">
            Atommodell: Schalenbesetzung (2n²-Regel) & Valenzelektronen (Beispiel: Chlor, Z = 17)
          </div>
          <svg viewBox="0 0 420 210" className="w-full max-w-lg mx-auto" role="img" aria-label="Bohrsches Schalenmodell">
            {/* Schalen K, L, M */}
            <circle cx="145" cy="105" r="32" fill="none" stroke="#2563EB" strokeWidth="1.8" strokeDasharray="3 2" />
            <circle cx="145" cy="105" r="60" fill="none" stroke="#1D4ED8" strokeWidth="1.8" />
            <circle cx="145" cy="105" r="88" fill="none" stroke="#991B1B" strokeWidth="2" />

            {/* Atomkern */}
            <circle cx="145" cy="105" r="15" fill="#991B1B" />
            <text x="145" y="109" textAnchor="middle" fontSize="10" fontWeight="800" fill="#FFFFFF">17p⁺</text>

            {/* K-Schale (2 e-) */}
            <circle cx="145" cy="73" r="4" fill="#2563EB" />
            <circle cx="145" cy="137" r="4" fill="#2563EB" />

            {/* L-Schale (8 e-) */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return <circle key={deg} cx={145 + 60 * Math.cos(rad)} cy={105 + 60 * Math.sin(rad)} r="4" fill="#1D4ED8" />;
            })}

            {/* M-Schale (7 Valenzelektronen) */}
            {[0, 50, 100, 150, 205, 255, 310].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return <circle key={deg} cx={145 + 88 * Math.cos(rad)} cy={105 + 88 * Math.sin(rad)} r="4.5" fill="#DC2626" />;
            })}

            {/* Legende rechts */}
            <text x="255" y="45" fontSize="11" fontWeight="800" fill={textFill}>Schalen-Kapazität (max. 2n²):</text>
            <text x="255" y="68" fontSize="10" fill="#2563EB" fontWeight="700">• K-Schale (n=1): max. 2 e⁻ (voll)</text>
            <text x="255" y="88" fontSize="10" fill="#1D4ED8" fontWeight="700">• L-Schale (n=2): max. 8 e⁻ (voll)</text>
            <text x="255" y="108" fontSize="10" fill="#DC2626" fontWeight="700">• M-Schale (n=3): 7 Valenz-e⁻</text>
            <rect x="255" y="122" width="150" height="58" rx="8" fill={darkMode ? '#0F172A' : '#FFFFFF'} stroke={strokeMuted} />
            <text x="263" y="140" fontSize="9.5" fontWeight="700" fill={textFill}>Oktettregel:</text>
            <text x="263" y="155" fontSize="9" fill={subFill}>Aufnahme von 1 e⁻ → Cl⁻</text>
            <text x="263" y="169" fontSize="9" fill={subFill}>(Edelgaskonfiguration Argon)</text>
          </svg>
        </div>
      );

    // 2. CHEMIE: SÄURE-BASE-TITRATIONSKURVE MIT HALBPUFFER- & ÄQUIVALENZPUNKT
    case 'chem_titration':
      return (
        <div className={`p-4 rounded-2xl border space-y-2 ${bgBox}`}>
          <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">
            Titrationskurve: Schwache Säure (CH₃COOH, pKs = 4,75) mit starker Base (NaOH)
          </div>
          <svg viewBox="0 0 420 200" className="w-full max-w-lg mx-auto" role="img" aria-label="Titrationskurve">
            {/* Achsen */}
            <line x1="50" y1="20" x2="50" y2="165" stroke={strokeMain} strokeWidth="2" />
            <line x1="50" y1="165" x2="390" y2="165" stroke={strokeMain} strokeWidth="2" />
            <text x="22" y="95" fontSize="10" fontWeight="700" fill={textFill} transform="rotate(-90 22 95)">pH-Wert</text>
            <text x="220" y="190" textAnchor="middle" fontSize="10" fontWeight="700" fill={textFill}>Zugegebenes NaOH-Volumen (mL)</text>

            {/* pH-Skala */}
            {[2, 4.75, 7, 8.7, 12].map((ph) => {
              const y = 165 - (ph / 14) * 135;
              return (
                <g key={ph}>
                  <line x1="46" y1={y} x2="385" y2={y} stroke={strokeMuted} strokeWidth="0.6" strokeDasharray="3 3" />
                  <text x="42" y={y + 3} textAnchor="end" fontSize="8.5" fill={subFill}>{ph}</text>
                </g>
              );
            })}

            {/* Titrationskurve */}
            <path
              d="M 55 138 Q 95 122 145 119 T 220 110 C 236 104 240 62 252 46 Q 290 36 375 33"
              fill="none"
              stroke="#991B1B"
              strokeWidth="2.8"
            />

            {/* Halbpufferpunkt */}
            <circle cx="145" cy="119" r="5" fill="#2563EB" />
            <text x="145" y="106" textAnchor="middle" fontSize="9" fontWeight="800" fill="#2563EB">Halbpufferpunkt (pH = pKs)</text>

            {/* Äquivalenzpunkt */}
            <circle cx="241" cy="81" r="5" fill="#DC2626" />
            <text x="252" y="84" fontSize="9" fontWeight="800" fill="#DC2626">ÄP (pH > 7, basisch!)</text>
          </svg>
        </div>
      );

    // 3. CHEMIE: ORBITALE & HYBRIDISIERUNG (sp3, sp2, sp)
    case 'chem_hybrid':
      return (
        <div className={`p-4 rounded-2xl border space-y-2 ${bgBox}`}>
          <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">
            Kohlenstoff-Hybridisierung: Geometrie & Bindungswinkel im Vergleich
          </div>
          <svg viewBox="0 0 420 160" className="w-full max-w-lg mx-auto" role="img" aria-label="Hybridisierung">
            {[
              { x: 75, title: 'sp³ (Alkan)', angle: '109,5°', geom: 'Tetraeder', sig: '4 σ, 0 π' },
              { x: 210, title: 'sp² (Alken)', angle: '120°', geom: 'Trigonal-planar', sig: '3 σ, 1 π' },
              { x: 345, title: 'sp (Alkin)', angle: '180°', geom: 'Linear', sig: '2 σ, 2 π' }
            ].map((item, i) => (
              <g key={item.title}>
                <rect x={item.x - 58} y="15" width="116" height="130" rx="12" fill={darkMode ? '#0F172A' : '#FFFFFF'} stroke={i === 0 ? '#1D4ED8' : i === 1 ? '#991B1B' : '#047857'} strokeWidth="1.8" />
                <text x={item.x} y="38" textAnchor="middle" fontSize="11" fontWeight="800" fill={textFill}>{item.title}</text>
                <text x={item.x} y="68" textAnchor="middle" fontSize="15" fontWeight="800" fill="#2563EB">{item.angle}</text>
                <text x={item.x} y="95" textAnchor="middle" fontSize="10" fontWeight="700" fill={textFill}>{item.geom}</text>
                <text x={item.x} y="118" textAnchor="middle" fontSize="9.5" fill={subFill}>{item.sig}</text>
              </g>
            ))}
          </svg>
        </div>
      );

    // 4. BIOLOGIE: BIOMEMBRAN & TRANSPORTWEGE
    case 'bio_membrane':
      return (
        <div className={`p-4 rounded-2xl border space-y-2 ${bgBox}`}>
          <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">
            Phospholipid-Doppelschicht: Passiver vs. primär aktiver Transport (Na⁺/K⁺-ATPase)
          </div>
          <svg viewBox="0 0 420 185" className="w-full max-w-lg mx-auto" role="img" aria-label="Biomembran">
            {/* Lipiddoppelschicht */}
            {Array.from({ length: 16 }, (_, idx) => {
              const cx = 24 + idx * 24;
              if (idx === 5 || idx === 11) return null;
              return (
                <g key={idx}>
                  <circle cx={cx} cy="62" r="7" fill="#2563EB" />
                  <line x1={cx - 2} y1="69" x2={cx - 2} y2="90" stroke="#60A5FA" strokeWidth="1.5" />
                  <line x1={cx + 2} y1="69" x2={cx + 2} y2="90" stroke="#60A5FA" strokeWidth="1.5" />
                  <circle cx={cx} cy="122" r="7" fill="#2563EB" />
                  <line x1={cx - 2} y1="94" x2={cx - 2} y2="115" stroke="#60A5FA" strokeWidth="1.5" />
                  <line x1={cx + 2} y1="94" x2={cx + 2} y2="115" stroke="#60A5FA" strokeWidth="1.5" />
                </g>
              );
            })}

            {/* Kanalprotein (passiv) */}
            <rect x="132" y="48" width="24" height="88" rx="8" fill="#10B981" />
            <line x1="144" y1="30" x2="144" y2="152" stroke="#059669" strokeWidth="2.5" />
            <polygon points="144,158 139,148 149,148" fill="#059669" />
            <text x="144" y="22" textAnchor="middle" fontSize="9" fontWeight="800" fill="#059669">Diffusion (ohne ATP)</text>

            {/* Na+/K+-Pumpe (aktiv) */}
            <rect x="274" y="46" width="32" height="92" rx="10" fill="#991B1B" />
            <text x="290" y="22" textAnchor="middle" fontSize="9" fontWeight="800" fill="#DC2626">3 Na⁺ raus / 2 K⁺ rein</text>
            <text x="290" y="162" textAnchor="middle" fontSize="9" fontWeight="800" fill="#DC2626">ATP → ADP + Pᵢ</text>
          </svg>
        </div>
      );

    // 5. BIOLOGIE: AKTIONSPOTENZIAL AM AXON
    case 'bio_action_potential':
      return (
        <div className={`p-4 rounded-2xl border space-y-2 ${bgBox}`}>
          <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">
            Phasen des Aktionspotenzials: Ruhepotenzial (-70 mV) → Depolarisation → Repolarisation → Hyperpolarisation
          </div>
          <svg viewBox="0 0 420 190" className="w-full max-w-lg mx-auto" role="img" aria-label="Aktionspotenzial">
            <line x1="52" y1="20" x2="52" y2="160" stroke={strokeMain} strokeWidth="1.8" />
            <line x1="52" y1="130" x2="395" y2="130" stroke={strokeMuted} strokeWidth="1" strokeDasharray="4 3" />
            <text x="46" y="38" textAnchor="end" fontSize="8.5" fill={subFill}>+30 mV</text>
            <text x="46" y="108" textAnchor="end" fontSize="8.5" fill={subFill}>-55 mV</text>
            <text x="46" y="133" textAnchor="end" fontSize="8.5" fill={subFill}>-70 mV</text>
            <text x="46" y="152" textAnchor="end" fontSize="8.5" fill={subFill}>-85 mV</text>

            {/* Schwelle */}
            <line x1="52" y1="105" x2="395" y2="105" stroke="#2563EB" strokeWidth="1" strokeDasharray="2 2" />

            {/* AP-Kurve */}
            <path
              d="M 55 130 L 110 130 Q 130 128 140 105 L 165 32 L 195 148 Q 225 150 265 130 L 385 130"
              fill="none"
              stroke="#DC2626"
              strokeWidth="2.8"
            />
            <text x="115" y="96" fontSize="8.5" fontWeight="700" fill="#2563EB">Schwellenwert</text>
            <text x="172" y="48" fontSize="9" fontWeight="800" fill="#DC2626">Na⁺-Einstrom</text>
            <text x="206" y="102" fontSize="9" fontWeight="800" fill="#059669">K⁺-Ausstrom</text>
            <text x="235" y="166" fontSize="8.5" fontWeight="700" fill={subFill}>Hyperpolarisation (Refraktärzeit)</text>
          </svg>
        </div>
      );

    // 6. BIOLOGIE: ZELLATMUNG BILANZ (GLYKOLYSE, CITRATZYKLUS, ATMUNGSKETTE)
    case 'bio_atp':
      return (
        <div className={`p-4 rounded-2xl border space-y-2 ${bgBox}`}>
          <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">
            Aerobe Zellatmung (1 Mol Glucose → ca. 30–32 Mol ATP)
          </div>
          <svg viewBox="0 0 420 140" className="w-full max-w-lg mx-auto" role="img" aria-label="Zellatmung">
            {[
              { x: 15, title: '1. Glykolyse', loc: 'Zytosol', out: '2 Pyruvat + 2 ATP + 2 NADH' },
              { x: 150, title: '2. Citratzyklus', loc: 'Mito-Matrix', out: 'CO₂ + 2 GTP + 6 NADH + 2 FADH₂' },
              { x: 285, title: '3. Atmungskette', loc: 'Innere Membran', out: 'H₂O + ~26–28 ATP (O₂ = Akzeptor)' }
            ].map((st) => (
              <g key={st.title}>
                <rect x={st.x} y="20" width="120" height="96" rx="12" fill={darkMode ? '#0F172A' : '#FFFFFF'} stroke="#1D4ED8" strokeWidth="1.6" />
                <text x={st.x + 60} y="42" textAnchor="middle" fontSize="10" fontWeight="800" fill={textFill}>{st.title}</text>
                <text x={st.x + 60} y="60" textAnchor="middle" fontSize="9" fontWeight="700" fill="#DC2626">{st.loc}</text>
                <text x={st.x + 60} y="86" textAnchor="middle" fontSize="8" fill={subFill}>{st.out}</text>
              </g>
            ))}
          </svg>
        </div>
      );

    // 7. PHYSIK: HAGEN-POISEUILLE (r^4-ABHÄNGIGKEIT)
    case 'phys_hagen':
      return (
        <div className={`p-4 rounded-2xl border space-y-2 ${bgBox}`}>
          <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">
            Strömungslehre: Hagen-Poiseuille-Gesetz (Widerstand R ~ 1 / r⁴)
          </div>
          <svg viewBox="0 0 420 155" className="w-full max-w-lg mx-auto" role="img" aria-label="Hagen-Poiseuille">
            {/* Normales Gefäß */}
            <rect x="30" y="25" width="160" height="44" rx="22" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2.5" />
            <text x="110" y="51" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1E3A8A">Radius r = 100 % → R = 1×</text>

            {/* Verengtes Gefäß (r = 50%) */}
            <rect x="30" y="95" width="160" height="22" rx="11" fill="#FEE2E2" stroke="#991B1B" strokeWidth="2.5" />
            <text x="110" y="135" textAnchor="middle" fontSize="10" fontWeight="800" fill="#991B1B">Radius r = 50 % → R = 16× !</text>

            {/* Formelbox */}
            <rect x="215" y="25" width="180" height="105" rx="12" fill={darkMode ? '#0F172A' : '#FFFFFF'} stroke={strokeMuted} />
            <text x="305" y="52" textAnchor="middle" fontSize="11" fontWeight="800" fill={textFill}>I = (Δp · π · r⁴) / (8 · η · l)</text>
            <text x="305" y="76" textAnchor="middle" fontSize="9.5" fill={subFill}>Halber Radius (0,5)⁴ = 1/16</text>
            <text x="305" y="96" textAnchor="middle" fontSize="9.5" fill={subFill}>Für gleichen Fluss I muss Δp</text>
            <text x="305" y="112" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#DC2626">auf das 16-Fache steigen!</text>
          </svg>
        </div>
      );

    // 8. PHYSIK: OPTIK SAMMELLINSE (1/f = 1/g + 1/b)
    case 'phys_optics':
      return (
        <div className={`p-4 rounded-2xl border space-y-2 ${bgBox}`}>
          <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">
            Geometrische Optik: Sammellinse & Linsengleichung (1/f = 1/g + 1/b)
          </div>
          <svg viewBox="0 0 420 165" className="w-full max-w-lg mx-auto" role="img" aria-label="Sammellinse">
            {/* Optische Achse */}
            <line x1="20" y1="85" x2="400" y2="85" stroke={strokeMuted} strokeWidth="1.2" strokeDasharray="4 3" />
            {/* Sammellinse */}
            <ellipse cx="210" cy="85" rx="10" ry="60" fill="#93C5FD" fillOpacity="0.45" stroke="#1D4ED8" strokeWidth="2" />
            {/* Brennpunkte */}
            <circle cx="145" cy="85" r="3.5" fill="#DC2626" />
            <text x="145" y="100" textAnchor="middle" fontSize="9" fontWeight="800" fill="#DC2626">F</text>
            <circle cx="275" cy="85" r="3.5" fill="#DC2626" />
            <text x="275" y="100" textAnchor="middle" fontSize="9" fontWeight="800" fill="#DC2626">F′</text>

            {/* Gegenstand */}
            <line x1="85" y1="85" x2="85" y2="45" stroke="#059669" strokeWidth="3" />
            <text x="85" y="38" textAnchor="middle" fontSize="9" fontWeight="800" fill="#059669">G</text>

            {/* Parallelstrahl -> Brennpunktstrahl */}
            <line x1="85" y1="45" x2="210" y2="45" stroke="#2563EB" strokeWidth="1.8" />
            <line x1="210" y1="45" x2="345" y2="128" stroke="#2563EB" strokeWidth="1.8" />

            {/* Mittelpunktstrahl */}
            <line x1="85" y1="45" x2="345" y2="128" stroke="#991B1B" strokeWidth="1.8" />

            {/* Reelles Bild */}
            <line x1="340" y1="85" x2="340" y2="126" stroke="#DC2626" strokeWidth="3" />
            <text x="340" y="142" textAnchor="middle" fontSize="9" fontWeight="800" fill="#DC2626">B (reell, umgekehrt)</text>
          </svg>
        </div>
      );

    // 9. PHYSIK: RADIOAKTIVER ZERFALL & HALBWERTSZEIT
    case 'phys_decay':
      return (
        <div className={`p-4 rounded-2xl border space-y-2 ${bgBox}`}>
          <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">
            Exponentielles Zerfallsgesetz: N(t) = N₀ · (1/2)^(t / T½)
          </div>
          <svg viewBox="0 0 420 165" className="w-full max-w-lg mx-auto" role="img" aria-label="Halbwertszeit">
            <line x1="50" y1="20" x2="50" y2="140" stroke={strokeMain} strokeWidth="1.8" />
            <line x1="50" y1="140" x2="380" y2="140" stroke={strokeMain} strokeWidth="1.8" />
            <path d="M 50 30 Q 110 85 130 85 T 210 112 T 290 126 T 370 133" fill="none" stroke="#991B1B" strokeWidth="2.8" />
            {[
              { x: 50, y: 30, lbl: '0 T½: 100%' },
              { x: 130, y: 85, lbl: '1 T½: 50%' },
              { x: 210, y: 112, lbl: '2 T½: 25%' },
              { x: 290, y: 126, lbl: '3 T½: 12,5%' }
            ].map((pt) => (
              <g key={pt.lbl}>
                <circle cx={pt.x} cy={pt.y} r="4.5" fill="#2563EB" />
                <text x={pt.x + 6} y={pt.y - 6} fontSize="8.5" fontWeight="800" fill={textFill}>{pt.lbl}</text>
              </g>
            ))}
          </svg>
        </div>
      );

    // 10. ANLEITUNG & MATHE: ZEITMANAGEMENT-ANATOMIE
    case 'guide_timing':
      return (
        <div className={`p-4 rounded-2xl border space-y-2 ${bgBox}`}>
          <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">
            TMSnat-Zeitstrategie: 3-Wellen-Taktik statt Festbeißen
          </div>
          <svg viewBox="0 0 420 120" className="w-full max-w-lg mx-auto" role="img" aria-label="Zeitstrategie">
            {[
              { x: 15, step: 'Welle 1 (60 % Zeit)', desc: 'Sichere Ankeraufgaben sofort lösen', col: '#059669' },
              { x: 150, step: 'Welle 2 (30 % Zeit)', desc: 'Mittelschwere Rechen- & Textfragen', col: '#1D4ED8' },
              { x: 285, step: 'Welle 3 (10 % Zeit)', desc: 'Ausschlussverfahren & Rest-Check', col: '#991B1B' }
            ].map((w) => (
              <g key={w.step}>
                <rect x={w.x} y="18" width="120" height="84" rx="12" fill={darkMode ? '#0F172A' : '#FFFFFF'} stroke={w.col} strokeWidth="2" />
                <text x={w.x + 60} y="44" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={w.col}>{w.step}</text>
                <text x={w.x + 60} y="68" textAnchor="middle" fontSize="8.5" fill={textFill}>{w.desc}</text>
              </g>
            ))}
          </svg>
        </div>
      );

    // 11. ANLEITUNG & MATHE: SI-PRÄFIX-LEITER
    case 'guide_prefixes':
      return (
        <div className={`p-4 rounded-2xl border space-y-2 ${bgBox}`}>
          <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">
            SI-Präfix-Leiter: Jeder Sprung = Faktor 10³ (1.000)
          </div>
          <svg viewBox="0 0 420 110" className="w-full max-w-lg mx-auto" role="img" aria-label="SI-Präfixe">
            {[
              { p: 'k (Kilo)', exp: '10³', x: 20 },
              { p: 'Basis', exp: '10⁰', x: 96 },
              { p: 'm (Milli)', exp: '10⁻³', x: 172 },
              { p: 'µ (Mikro)', exp: '10⁻⁶', x: 248 },
              { p: 'n (Nano)', exp: '10⁻⁹', x: 324 }
            ].map((u) => (
              <g key={u.p}>
                <rect x={u.x} y="22" width="68" height="64" rx="10" fill={darkMode ? '#0F172A' : '#FFFFFF'} stroke="#1D4ED8" strokeWidth="1.6" />
                <text x={u.x + 34} y="47" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={textFill}>{u.p}</text>
                <text x={u.x + 34} y="68" textAnchor="middle" fontSize="11" fontWeight="800" fill="#DC2626">{u.exp}</text>
              </g>
            ))}
          </svg>
        </div>
      );

    default:
      return null;
  }
}
