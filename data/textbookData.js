// ============================================================================
// PULSNAT LEHRBUCH-DATENBANK (REINES JAVASCRIPT OHNE JSX)
// ============================================================================

export const TEXTBOOK_VOLUMES = [
  {
    id: 'guide',
    title: 'Band 1: Anleitung & Mathematik',
    subtitle: 'Strategien, Zeitmanagement, SI-Einheiten, Prozentlogik, Mischungskreuz & Wahrscheinlichkeit',
    diagramMeta: {
      chem_shells: {
        label: 'Atommodell: Schalenbesetzung (2n²-Regel) & Valenzelektronen (Beispiel: Chlor, Z = 17)',
        shells: ['K (n=1): max. 2 e⁻', 'L (n=2): max. 8 e⁻', 'M (n=3): 7 Valenz-e⁻']
      }
    },
    chapters: [
      {
        id: 'g-1',
        title: '1.1 3-Wellen-Zeitmanagement im TMSnat',
        diagramId: 'guide_timing',
        summary: 'Systematische Bearbeitung in drei Wellen verhindert Zeitverlust an einzelnen Aufgaben und sichert Punkte.',
        classicBox: 'Prüfungsklassiker: Jede MC-Frage zählt gleich. Vier Minuten an einer Frage kosten dich oft drei andere.',
        mnemonic: '60 % Welle 1 – 30 % Welle 2 – 10 % Welle 3.',
        keyPoints: [
          'Welle 1: Sofort lösbare Ankeraufgaben mit klarem Lösungsweg bearbeiten.',
          'Welle 2: Mittelschwere Rechen-, Diagramm- und Textaufgaben mit festem Zeitlimit.',
          'Welle 3: Ausschlussverfahren und gezieltes Raten nach Streichen sicherer Distraktoren.'
        ],
        flashcards: [
          { q: 'Wann brichst du eine Aufgabe in Welle 1 ab?', a: 'Sobald nach ca. 60–90 Sekunden kein Ansatz steht.' },
          { q: 'Was bringt die Streichliste?', a: 'Weniger Verwirrung beim Zurückspringen und höhere Trefferquote.' }
        ]
      },
      {
        id: 'g-2',
        title: '1.2 SI-Präfixe, Einheiten & Volumenumrechnung',
        diagramId: 'guide_prefixes',
        summary: 'Zehnerpotenzen sicher kürzen und Raummaße fehlerfrei in Liter übersetzen.',
        classicBox: 'Prüfungsklassiker: 1 dm³ = 1 L, 1 cm³ = 1 mL, 1 m³ = 1.000 L.',
        mnemonic: 'k (10³) · Basis (10⁰) · m (10⁻³) · µ (10⁻⁶) · n (10⁻⁹).',
        keyPoints: [
          'Einheiten immer vor dem Einsetzen in Formeln vereinheitlichen.',
          'Potenzen beim Dividieren subtrahieren, beim Multiplizieren addieren.'
        ],
        flashcards: [
          { q: 'Wie viel mL sind 0,04 L?', a: '40 mL.' },
          { q: 'Wie viel µg sind 1,5 mg?', a: '1.500 µg.' }
        ]
      },
      {
        id: 'g-3',
        title: '1.3 Prozentketten, Verdünnung & Mischungskreuz',
        diagramId: 'guide_timing',
        summary: 'Multiplikative Faktoren statt Addition nutzen und Konzentrationssprünge im Kopf lösen.',
        classicBox: 'Prüfungsklassiker: +25 % und danach -25 % ergeben 1,25 × 0,75 = 0,9375 (-6,25 %).',
        mnemonic: 'Faktor = 1 ± (p / 100) · Verdünnung: c₁ · V₁ = c₂ · V₂.',
        keyPoints: [
          'Relative Änderungen immer als Dezimalfaktor verketten.',
          'Diagonal abziehen im Mischungskreuz ergibt die Massen-/Volumenanteile.'
        ],
        flashcards: [
          { q: 'Mit welchem Faktor rechnest du -15 %?', a: '0,85.' }
        ]
      },
      {
        id: 'g-4',
        title: '1.4 Logarithmen, pH-Skala & Halbwertszeit',
        diagramId: 'guide_prefixes',
        summary: 'pH-Sprünge und exponentielle Zerfallsprozesse über Zyklen abschätzen.',
        classicBox: 'Prüfungsklassiker: Eine Änderung um 1 pH-Einheit entspricht einer 10-fachen Änderung von [H₃O⁺].',
        mnemonic: '1 T½: 50 % · 2 T½: 25 % · 3 T½: 12,5 % · 4 T½: 6,25 %.',
        keyPoints: [
          'Nach n Halbwertszeiten verbleibt der Anteil (1/2)ⁿ.',
          'Bei „mindestens einmal“ fast immer über 1 - P(keinmal) rechnen.'
        ],
        flashcards: [
          { q: 'Um welchen Faktor ändert sich [H₃O⁺] von pH 5 auf pH 3?', a: 'Um den Faktor 100 (100-fach höher).' }
        ]
      },
      {
        id: 'g-5',
        title: '1.5 Vierfeldertafel, Sensitivität & Spezifität',
        diagramId: 'guide_timing',
        summary: 'Diagnostische Kennzahlen anwenden und falsch-positive Befunde einschätzen.',
        classicBox: 'Prüfungsklassiker: Bei niedriger Prävalenz ist ein großer Teil positiver Tests falsch-positiv.',
        mnemonic: 'Sensitivität = Kranke erkannt · Spezifität = Gesunde erkannt.',
        keyPoints: [
          'Mit einer konkreten Kohorte (z. B. 10.000 Personen) rechnen.',
          'Korrelation beweist keine Kausalität.'
        ],
        flashcards: [
          { q: 'Was misst die Spezifität?', a: 'Den Anteil korrekt negativ getesteter Gesunder.' }
        ]
      }
    ]
  },
  {
    id: 'bio',
    title: 'Band 2: Biologie',
    subtitle: 'Zellbiologie, Biomembranen, Stoffwechsel, Genetik, Neurobiologie & Immunologie',
    chapters: [
      {
        id: 'b-1',
        title: '2.1 Biomembran, Osmose & Transportmechanismen',
        diagramId: 'bio_membrane',
        summary: 'Fluid-Mosaic-Modell, passive Diffusion, Kanäle und primär/sekundär aktiver Transport.',
        classicBox: 'Prüfungsklassiker: Osmose ist der Nettofluss von Wasser, nicht der gelösten Teilchen.',
        mnemonic: 'Na+/K+-ATPase: 3 Na⁺ raus, 2 K⁺ rein.',
        keyPoints: [
          'Kleine unpolare Moleküle (O₂, CO₂) diffundieren direkt durch die Lipiddoppelschicht.',
          'Sekundärer Aktivtransport nutzt elektrochemische Gradienten (z. B. SGLT1).'
        ],
        flashcards: [
          { q: 'Was passiert mit Erythrozyten in hypotoner Lösung?', a: 'Sie schwellen an bis zur Hämolyse.' }
        ]
      },
      {
        id: 'b-2',
        title: '2.2 Zellatmung, Enzyme & ATP-Bilanz',
        diagramId: 'bio_atp',
        summary: 'Glykolyse, Citratzyklus, Atmungskette und Protonengradient (ca. 30–32 Mol ATP pro Mol Glucose).',
        classicBox: 'Prüfungsklassiker: Sauerstoff ist der finale Elektronenakzeptor an Komplex IV.',
        mnemonic: 'Glykolyse = Zytosol · Citratzyklus = Matrix · Atmungskette = Innere Membran.',
        keyPoints: [
          'Kompetitive Hemmung erhöht den scheinbaren Km, lässt Vmax unverändert.',
          'Entkoppler dissipieren den Protonengradienten als Wärme ohne ATP-Synthese.'
        ],
        flashcards: [
          { q: 'Wo findet die Glykolyse statt?', a: 'Im Zytosol.' }
        ]
      },
      {
        id: 'b-3',
        title: '2.3 Aktionspotenzial, Synapsen & Muskel',
        diagramId: 'bio_action_potential',
        summary: 'Spannungsgesteuerte Ionenkanäle, Refraktärzeit, saltatorische Leitung und Querbrückenzyklus.',
        classicBox: 'Prüfungsklassiker: In der absoluten Refraktärzeit ist kein neues Aktionspotenzial auslösbar.',
        mnemonic: 'Depolarisation = Na⁺ rein · Repolarisation = K⁺ raus.',
        keyPoints: [
          'Ca²⁺-Einstrom ins Endknöpfchen löst die Vesikelfusion aus.',
          'Myelinscheiden beschleunigen die Leitung über Ranvier-Schnürringe.'
        ],
        flashcards: [
          { q: 'Welches Ion löst die Neurotransmitter-Ausschüttung aus?', a: 'Ca²⁺.' }
        ]
      },
      {
        id: 'b-4',
        title: '2.4 Genetik, Replikation & Spleißen',
        diagramId: 'bio_atp',
        summary: 'Semikonservative Replikation in 5′→3′, alternatives Spleißen und Vererbungsregeln.',
        classicBox: 'Prüfungsklassiker: DNA-Polymerase synthetisiert immer nur in 5′→3′-Richtung.',
        mnemonic: 'AUG = Start · UAA, UAG, UGA = Stopp · p² + 2pq + q² = 1.',
        keyPoints: [
          'DNA-Ligase verknüpft die Okazaki-Fragmente am Folgestrang.',
          'In der Meiose I werden homologe Chromosomen getrennt, in Meiose II Schwesterchromatiden.'
        ],
        flashcards: [
          { q: 'Welches Enzym verknüpft Okazaki-Fragmente?', a: 'DNA-Ligase.' }
        ]
      },
      {
        id: 'b-5',
        title: '2.5 Herz-Kreislauf, Niere & Immunabwehr',
        diagramId: 'bio_membrane',
        summary: 'Bohr-Effekt, ADH-Wirkung im Sammelrohr, MHC-I/II und Hormone.',
        classicBox: 'Prüfungsklassiker: MHC-I präsentiert endogene Antigene (CD8+), MHC-II exogene (CD4+).',
        mnemonic: 'Steroidhormone = intrazellulär · Peptidhormone = Membranrezeptor.',
        keyPoints: [
          'ADH steigert den Einbau von Aquaporinen im Sammelrohr der Niere.',
          'Niedriger pH und hohes CO₂ erleichtern im Gewebe die O₂-Abgabe vom Hämoglobin.'
        ],
        flashcards: [
          { q: 'Welche T-Zellen erkennen Antigene auf MHC-II?', a: 'CD4⁺-T-Helferzellen.' }
        ]
      }
    ]
  },
  {
    id: 'chem',
    title: 'Band 3: Chemie',
    subtitle: 'Schalenmodell, PSE, Hybridisierung, Gleichgewichte, Titration, Redox & Organik',
    chapters: [
      {
        id: 'c-1',
        title: '3.1 Schalenmodell, PSE & Oktettregel',
        diagramId: 'chem_shells',
        summary: 'K-/L-/M-Schalen (2n²), Valenzelektronen, Isotope und Trends der Elektronegativität.',
        classicBox: 'Prüfungsklassiker: Elektronegativität steigt im PSE nach oben und rechts (Fluor = Maximum).',
        mnemonic: 'Max. Elektronen pro Schale: 2n² · FON = H-Brücken.',
        keyPoints: [
          'Isotope haben gleiche Protonenzahl, aber unterschiedliche Neutronenzahlen.',
          'Wasserstoffbrücken setzen H gebunden an F, O oder N voraus.'
        ],
        flashcards: [
          { q: 'Wie viele Valenzelektronen hat Chlor (Z = 17)?', a: '7.' }
        ]
      },
      {
        id: 'c-2',
        title: '3.2 Hybridisierung, VSEPR & Organik',
        diagramId: 'chem_hybrid',
        summary: 'sp³-, sp²- und sp-Hybridorbitale, Bindungswinkel, Polarität und Stereoisomerie.',
        classicBox: 'Prüfungsklassiker: Symmetrische Moleküle mit polaren Bindungen können unpolar sein (z. B. CO₂).',
        mnemonic: 'sp³ = 109,5° · sp² = 120° · sp = 180°.',
        keyPoints: [
          'Freie Elektronenpaare verkleinern Bindungswinkel stärker als Bindungen.',
          'Peptidbindungen sind durch Mesomerie planar.'
        ],
        flashcards: [
          { q: 'Welchen Winkel hat ein Tetraeder?', a: '109,5°.' }
        ]
      },
      {
        id: 'c-3',
        title: '3.3 Säure-Base-Gleichgewichte, Titration & Puffer',
        diagramId: 'chem_titration',
        summary: 'pKs/pKb, Henderson-Hasselbalch, Halbpuffer- und Äquivalenzpunkt sowie Le Chatelier.',
        classicBox: 'Prüfungsklassiker: Schwache Säure + starke Base hat am Äquivalenzpunkt einen pH > 7.',
        mnemonic: 'Halbpufferpunkt: [A⁻] = [HA] → pH = pKs.',
        keyPoints: [
          'Blutpuffer (HCO₃⁻/CO₂) stabilisiert den pH um ca. 7,4.',
          'Ein Katalysator senkt die Aktivierungsenergie, verschiebt aber nicht das Gleichgewicht.'
        ],
        flashcards: [
          { q: 'Was gilt am Halbpufferpunkt einer Titration?', a: 'pH ≈ pKs.' }
        ]
      },
      {
        id: 'c-4',
        title: '3.4 Redoxreaktionen & Elektrochemie',
        diagramId: 'chem_shells',
        summary: 'Oxidationszahlen, galvanische Zellen, Standardpotenziale und ΔG = ΔH - T·ΔS.',
        classicBox: 'Prüfungsklassiker: An der Anode findet immer die Oxidation statt, an der Kathode die Reduktion.',
        mnemonic: 'ANOX · RED-KAT · ΔG < 0 = freiwillig.',
        keyPoints: [
          'Ein Oxidationsmittel nimmt Elektronen auf und wird selbst reduziert.',
          'Bei ΔH < 0 und ΔS > 0 ist ΔG bei jeder Temperatur negativ.'
        ],
        flashcards: [
          { q: 'Welche Reaktion findet an der Kathode statt?', a: 'Die Reduktion.' }
        ]
      }
    ]
  },
  {
    id: 'phys',
    title: 'Band 4: Physik',
    subtitle: 'Strömungslehre, Mechanik, Thermodynamik, E-Lehre, Optik & Radioaktivität',
    chapters: [
      {
        id: 'p-1',
        title: '4.1 Hagen-Poiseuille, Druck & Mechanik',
        diagramId: 'phys_hagen',
        summary: 'Stromstärke, Druckgradient, r⁴-Gesetz, Schweredruck und Energieerhaltung.',
        classicBox: 'Prüfungsklassiker: Radius halbieren → Widerstand × 16 (bei konstantem Δp sinkt der Fluss auf 1/16).',
        mnemonic: 'R ~ 1 / r⁴ · p = ρ · g · h · F = m · a.',
        keyPoints: [
          'Kontinuitätsgleichung: A₁ · v₁ = A₂ · v₂.',
          'Auftriebskraft entspricht der Gewichtskraft des verdrängten Fluids.'
        ],
        flashcards: [
          { q: 'Welcher Faktor ergibt (1/2)⁴?', a: '1/16.' }
        ]
      },
      {
        id: 'p-2',
        title: '4.2 Geometrische Optik, Wellen & E-Lehre',
        diagramId: 'phys_optics',
        summary: 'Sammellinse, Brennweite, Fehlsichtigkeit, Doppler-Effekt und Kirchhoff-Regeln.',
        classicBox: 'Prüfungsklassiker: Brechkraft D = 1/f in Dioptrien (f in Metern).',
        mnemonic: '1/f = 1/g + 1/b · U = R · I · c = λ · f.',
        keyPoints: [
          'Kurzsichtigkeit (Myopie) wird mit Zerstreuungslinsen korrigiert, Weitsichtigkeit mit Sammellinsen.',
          'In der Parallelschaltung ist der Gesamtwiderstand kleiner als jeder Einzelwiderstand.'
        ],
        flashcards: [
          { q: 'Welche Linse korrigiert Kurzsichtigkeit?', a: 'Zerstreuungslinse (Konkavlinse).' }
        ]
      },
      {
        id: 'p-3',
        title: '4.3 Radioaktiver Zerfall, Quanten & Thermodynamik',
        diagramId: 'phys_decay',
        summary: 'Zerfallsgesetz, Strahlenarten (α, β, γ), Photoeffekt und Wärmekapazität.',
        classicBox: 'Prüfungsklassiker: Nach n Halbwertszeiten bleibt (1/2)ⁿ der Ausgangsmenge.',
        mnemonic: 'β⁻: n → p + e⁻ + ν̄ (Z + 1, A gleich) · E = h · f.',
        keyPoints: [
          'Beim Photoeffekt bestimmt die Frequenz (nicht die Intensität) die maximale kinetische Energie.',
          'Gray (Gy) misst die Energiedosis, Sievert (Sv) die biologisch gewichtete Äquivalentdosis.'
        ],
        flashcards: [
          { q: 'Wie viel bleibt nach 3 Halbwertszeiten übrig?', a: '12,5 % (1/8).' }
        ]
      }
    ]
  }
];
