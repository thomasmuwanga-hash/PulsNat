// ============================================================================
// PULSNAT LEHRBUCH-DATENBANK (4 BÄNDE: ANLEITUNG, BIO, CHEMIE, PHYSIK)
// ============================================================================

export const TEXTBOOK_VOLUMES = [
  {
    id: 'guide',
    title: 'Band 1: Anleitung & Mathematik',
    subtitle: 'Strategien für alle 7 TMSnat-Untertests, Zeitmanagement & Rechenfundament',
    chapters: [
      {
        id: 'g-1',
        title: '1.1 Zeitmanagement & Reihenfolge im TMSnat',
        summary: 'Puffer aufbauen, Ankeraufgaben sichern und Blockaden frühzeitig abbrechen.',
        classicBox: 'Prüfungsklassiker: Bei 5-Antwort-MC zählt jede Frage gleich viel – hänge nie länger als 90 Sekunden an einer Rechenaufgabe.',
        mnemonic: 'Erst scannen, dann stanzen, zum Schluss prüfen.',
        keyPoints: [
          'Kürzeste Aufgaben zuerst lösen, um mentale Ruhe und Puffer aufzubauen.',
          'Ausschlussverfahren (Distraktoren streichen) reduziert Ratefehler spürbar.',
          'Fakten-Blöcke strikt nach Zeitplan einprägen und reproduzieren.'
        ],
        flashcards: [
          { q: 'Wann solltest du eine Aufgabe überspringen?', a: 'Sobald kein Lösungsansatz sichtbar ist oder das Zeitbudget kippt.' },
          { q: 'Was bringt das Streichen von 2 Optionen?', a: 'Es erhöht die Trefferwahrscheinlichkeit beim Raten von 20 % auf 33,3 %.' }
        ]
      },
      {
        id: 'g-2',
        title: '1.2 Kopfrechnen, Potenzen & Einheiten',
        summary: 'Zehnerpotenzen, SI-Präfixe, Dreisatz und Überschlag ohne Taschenrechner.',
        classicBox: 'Prüfungsklassiker: 1 m³ = 1.000 L = 1.000.000 cm³; bei Konzentrationsangaben immer zuerst Einheiten angleichen.',
        mnemonic: 'Kilo – Basis – Milli – Mikro – Nano (jeweils Faktor 10³).',
        keyPoints: [
          'Zahlen in wissenschaftlicher Notation kürzen, bevor multipliziert wird.',
          'Prozentuale Änderungen multiplikativ verketten (nicht einfach addieren).',
          'Überschlag mit Größenordnungen schützt vor Kommafehlern.'
        ],
        flashcards: [
          { q: 'Was ergibt +20 % gefolgt von -20 %?', a: 'Faktor 1,2 × 0,8 = 0,96, also -4 % insgesamt.' },
          { q: 'Wie viel µg sind 0,25 mg?', a: '250 µg.' }
        ]
      }
    ]
  },
  {
    id: 'bio',
    title: 'Band 2: Biologie',
    subtitle: 'Zellbiologie, Genetik, Stoffwechsel, Neurobiologie & Immunsystem',
    chapters: [
      {
        id: 'b-1',
        title: '2.1 Zellbiologie & Biomembran',
        summary: 'Organellen, Transportmechanismen, Osmose und Membranpotenziale.',
        classicBox: 'Prüfungsklassiker: Osmose beschreibt den Nettofluss von Wasser, nicht von gelösten Teilchen.',
        mnemonic: 'Na+/K+-ATPase: 3 raus, 2 rein (mit ATP).',
        keyPoints: [
          'Eukaryoten besitzen membranumhüllte Organellen; Mitochondrien haben eigene DNA.',
          'Passiver Transport folgt dem Konzentrations-/elektrochemischen Gradienten.',
          'Hypotone Umgebung führt bei Erythrozyten zu Schwellung bis zur Hämolyse.'
        ],
        flashcards: [
          { q: 'Was passiert mit Zellen in hypertoner Lösung?', a: 'Sie verlieren Wasser und schrumpfen (Krenation/Plasmolyse).' },
          { q: 'Wo findet die oxidative Phosphorylierung statt?', a: 'An der inneren Mitochondrienmembran (Cristae).' }
        ]
      },
      {
        id: 'b-2',
        title: '2.2 Genetik & Molekularbiologie',
        summary: 'DNA-Replikation, Transkription, Spleißen, Translation und Genregulation.',
        classicBox: 'Prüfungsklassiker: Polymerase-Synthese erfolgt immer in 5′→3′-Richtung.',
        mnemonic: 'AUG = Start (Methionin); UAA, UAG, UGA = Stopp.',
        keyPoints: [
          'Semikonservative Replikation nutzt beide Elternstränge als Matrize.',
          'Alternatives Spleißen erlaubt verschiedene Proteine aus einem Gen.',
          'Punktmutationen können stumm, missense oder nonsense sein.'
        ],
        flashcards: [
          { q: 'Welche Enzyme verknüpfen Okazaki-Fragmente?', a: 'DNA-Ligasen.' },
          { q: 'Was ist der Unterschied zwischen Introns und Exons?', a: 'Exons bleiben in der reifen mRNA, Introns werden herausgeschnitten.' }
        ]
      },
      {
        id: 'b-3',
        title: '2.3 Physiologie & Immunologie',
        summary: 'Herz-Kreislauf, Atmung, Niere, Hormone sowie angeborene und adaptive Abwehr.',
        classicBox: 'Prüfungsklassiker: Aktive Impfung induziert Gedächtniszellen; passive liefert fertige Antikörper.',
        mnemonic: 'B-Zellen = humoral (Antikörper), T-Zellen = zellulär.',
        keyPoints: [
          'Negative Rückkopplung stabilisiert Regelkreise (z. B. Schilddrüsenachse).',
          'MHC-I präsentiert endogene Antigene, MHC-II exogene Antigene.',
          'Druckgradienten steuern Ventilation und Filtration.'
        ],
        flashcards: [
          { q: 'Welches Gefäß führt sauerstoffarmes Blut zur Lunge?', a: 'Die Arteria pulmonalis (Lungenarterie).' },
          { q: 'Was bewirkt ADH (Vasopressin)?', a: 'Erhöhte Wasserrückresorption in den Sammelrohren der Niere.' }
        ]
      }
    ]
  },
  {
    id: 'chem',
    title: 'Band 3: Chemie',
    subtitle: 'Atombau, Bindungen, Stöchiometrie, Gleichgewichte, Säure-Base & Organik',
    chapters: [
      {
        id: 'c-1',
        title: '3.1 Atombau, PSE & Bindungsarten',
        summary: 'Orbitale, Trends im Periodensystem, Ionen-, kovalente und Metallbindung.',
        classicBox: 'Prüfungsklassiker: Elektronegativität steigt nach oben und rechts (ohne Edelgase).',
        mnemonic: 'FON = stärkste Partner für Wasserstoffbrücken.',
        keyPoints: [
          'Isotope unterscheiden sich in der Neutronenzahl bei gleicher Protonenzahl.',
          'Molekülgeometrie folgt dem VSEPR-Modell (Elektronenpaarabstoßung).',
          'Wasserstoffbrücken erklären den anomal hohen Siedepunkt von Wasser.'
        ],
        flashcards: [
          { q: 'Wie berechnet man die Neutronenzahl?', a: 'Massenzahl minus Ordnungszahl.' },
          { q: 'Wann entsteht ein Dipolmolekül?', a: 'Bei polaren Bindungen und unsymmetrischer Geometrie.' }
        ]
      },
      {
        id: 'c-2',
        title: '3.2 Stöchiometrie, Redox & Säure-Base',
        summary: 'Stoffmenge, Massenwirkungsgesetz, Oxidationszahlen, Puffer und pH.',
        classicBox: 'Prüfungsklassiker: Im Puffer-Maximum gilt pH ≈ pKs (wenn [A⁻] ≈ [HA]).',
        mnemonic: 'Oxidation = Elektronenabgabe; Reduktion = Elektronenaufnahme.',
        keyPoints: [
          'Le Chatelier: Systeme weichen äußerem Zwang (Temperatur, Druck, Konzentration) aus.',
          'Starke Säuren sind weitgehend protolysiert, schwache nur teilweise.',
          'Titrationen zeigen Äquivalenz- und Halbpufferpunkte.'
        ],
        flashcards: [
          { q: 'Um wie viel ändert sich der pH bei 10-facher Verdünnung einer starken Säure?', a: 'Um +1 (Richtung Neutralpunkt 7).' },
          { q: 'Was ist ein Ampholyt?', a: 'Ein Teilchen, das sowohl Protonen aufnehmen als auch abgeben kann.' }
        ]
      }
    ]
  },
  {
    id: 'phys',
    title: 'Band 4: Physik',
    subtitle: 'Mechanik, Fluidmechanik, Thermodynamik, E-Lehre, Optik & Strahlenphysik',
    chapters: [
      {
        id: 'p-1',
        title: '4.1 Mechanik & Strömungslehre',
        summary: 'Kinematik, Kräfte, Energieerhaltung, hydrostatischer Druck und Hagen-Poiseuille.',
        classicBox: 'Prüfungsklassiker: Bei Hagen-Poiseuille geht der Gefäßradius mit der 4. Potenz ein.',
        mnemonic: 'p_stat = ρ · g · h.',
        keyPoints: [
          'Kontinuitätsgleichung: Querschnitt × Strömungsgeschwindigkeit ist konstant.',
          'Arbeit und Energie bleiben in abgeschlossenen Systemen erhalten.',
          'Trägheit und Impulserhaltung gelten in Inertialsystemen.'
        ],
        flashcards: [
          { q: 'Um welchen Faktor steigt der Widerstand bei Halbierung des Radius (r⁴)?', a: 'Um den Faktor 16.' },
          { q: 'Welche Einheit hat die Kraft?', a: 'Newton (N = kg·m/s²).' }
        ]
      },
      {
        id: 'p-2',
        title: '4.2 E-Lehre, Optik & Kernphysik',
        summary: 'Stromkreise, Linsenabbildung, Wellen, Zerfallsgesetze und Halbwertszeit.',
        classicBox: 'Prüfungsklassiker: Bei Parallelschaltung sinkt der Gesamtwiderstand unter den kleinsten Einzelwert.',
        mnemonic: 'U = R · I; 1/f = 1/g + 1/b.',
        keyPoints: [
          'Reihenschaltung: Stromstärke gleich; Parallelschaltung: Spannung gleich.',
          'Sammellinsen wirken konvergierend, Zerstreuungslinsen divergent.',
          'Nach n Halbwertszeiten bleibt der Faktor (1/2)ⁿ der Ausgangsaktivität.'
        ],
        flashcards: [
          { q: 'Was ändert sich beim β⁻-Zerfall im Kern?', a: 'Ordnungszahl +1, Massenzahl bleibt gleich.' },
          { q: 'Welcher Anteil bleibt nach 3 Halbwertszeiten übrig?', a: '1/8 (12,5 %).' }
        ]
      }
    ]
  }
];
