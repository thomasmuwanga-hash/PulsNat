// ============================================================================
// PULSNAT LEHRBUCH-DATENBANK (REINES JAVASCRIPT OHNE JSX-TAGS)
// ============================================================================

export const TEXTBOOK_VOLUMES = [
  {
    id: 'guide',
    title: 'Band 1: Anleitung & Mathematik',
    subtitle: 'Strategien, Zeitmanagement, SI-Einheiten, Prozentlogik & Wahrscheinlichkeit',
    chapters: [
      {
        id: 'g-1',
        title: '1.1 3-Wellen-Zeitmanagement im TMSnat',
        diagramId: 'guide_timing',
        summary: 'Ankeraufgaben sichern, Zeitfallen früh abbrechen und Puffer für das Ende aufbauen.',
        classicBox: 'Prüfungsklassiker: Jede MC-Frage zählt gleich – 4 Minuten an einer Aufgabe kosten dich oft 3 andere.',
        mnemonic: '60 % Welle 1 – 30 % Welle 2 – 10 % Welle 3.',
        keyPoints: [
          'Zuerst Aufgaben mit klarem Lösungsweg abarbeiten.',
          'Zwei sichere Distraktoren streichen, bevor du schätzt.',
          'Fakten- und Rechenblöcke strikt nach Stoppuhr trainieren.'
        ],
        flashcards: [
          { q: 'Wann brichst du eine Aufgabe ab?', a: 'Sobald nach ca. 60–90 Sekunden kein Ansatz steht.' },
          { q: 'Was ist der Hauptnutzen der Streichliste?', a: 'Weniger Verwirrung beim Zurückspringen.' }
        ]
      },
      {
        id: 'g-2',
        title: '1.2 SI-Präfixe, Einheiten & Volumenumrechnung',
        diagramId: 'guide_prefixes',
        summary: 'Zehnerpotenzen sauber kürzen und Raummaße fehlerfrei in Liter übersetzen.',
        classicBox: 'Prüfungsklassiker: 1 dm³ = 1 L, 1 cm³ = 1 mL, 1 m³ = 1.000 L.',
        mnemonic: 'k (10³) · Basis (10⁰) · m (10⁻³) · µ (10⁻⁶) · n (10⁻⁹).',
        keyPoints: [
          'Einheiten immer vor dem Rechnen angleichen.',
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
        summary: 'Multiplikative Faktoren statt Addition und Konzentrationssprünge im Kopf lösen.',
        classicBox: 'Prüfungsklassiker: +25 % und danach -25 % ergeben 1,25 × 0,75 = 0,9375 (-6,25 %).',
        mnemonic: 'Faktor = 1 ± (p / 100).',
        keyPoints: [
          'Relative Änderungen immer als Dezimalfaktor verketten.',
          'Bei Verdünnung gilt c₁ · V₁ = c₂ · V₂.'
        ],
        flashcards: [
          { q: 'Mit welchem Faktor rechnest du -15 %?', a: '0,85.' }
        ]
      },
      {
        id: 'g-4',
        title: '1.4 Wahrscheinlichkeit, Sensitivität & Spezifität',
        diagramId: 'guide_prefixes',
        summary: 'Vierfeldertafel, Vortestwahrscheinlichkeit und falsch-positive Befunde.',
        classicBox: 'Prüfungsklassiker: Bei niedriger Prävalenz ist selbst ein guter Test oft falsch-positiv.',
        mnemonic: 'Sensitivität = Kranke erkannt; Spezifität = Gesunde erkannt.',
        keyPoints: [
          'Immer mit einer konkreten Population (z. B. 10.000 Menschen) rechnen.',
          'Positiver prädiktiver Wert hängt stark von der Prävalenz ab.'
        ],
        flashcards: [
          { q: 'Was misst die Spezifität?', a: 'Den Anteil korrekt als negativ erkannter Gesunder.' }
        ]
      }
    ]
  },
  {
    id: 'bio',
    title: 'Band 2: Biologie',
    subtitle: 'Zellbiologie, Membranen, Stoffwechsel, Genetik, Neurobiologie & Immunologie',
    chapters: [
      {
        id: 'b-1',
        title: '2.1 Biomembran & Transportmechanismen',
        diagramId: 'bio_membrane',
        summary: 'Fluid-Mosaic-Modell, passive Diffusion, Kanäle und primär aktiver Transport.',
        classicBox: 'Prüfungsklassiker: Osmose ist der Nettofluss von Wasser, nicht der gelösten Teilchen.',
        mnemonic: 'Na+/K+-ATPase: 3 Na⁺ raus, 2 K⁺ rein.',
        keyPoints: [
          'Kleine unpolare Moleküle (O₂, CO₂) diffundieren direkt durch die Lipiddoppelschicht.',
          'Sekundärer Aktivtransport nutzt Gradienten (z. B. SGLT1).'
        ],
        flashcards: [
          { q: 'Was passiert mit Erythrozyten in hypotoner Lösung?', a: 'Sie schwellen an bis zur Hämolyse.' }
        ]
      },
      {
        id: 'b-2',
        title: '2.2 Zellatmung & ATP-Bilanz',
        diagramId: 'bio_atp',
        summary: 'Glykolyse, Citratzyklus, Atmungskette und Protonengradient.',
        classicBox: 'Prüfungsklassiker: Sauerstoff ist der finale Elektronenakzeptor an Komplex IV.',
        mnemonic: 'Glykolyse = Zytosol; Citratzyklus = Matrix; Atmungskette = Innere Membran.',
        keyPoints: [
          'Substratkettenphosphorylierung liefert direkt ATP/GTP.',
          'Entkoppler dissipieren den Gradienten als Wärme ohne ATP-Gewinn.'
        ],
        flashcards: [
          { q: 'Wo findet die Glykolyse statt?', a: 'Im Zytosol.' }
        ]
      },
      {
        id: 'b-3',
        title: '2.3 Aktionspotenzial & Synapsen',
        diagramId: 'bio_action_potential',
        summary: 'Spannungsgesteuerte Ionenkanäle, Refraktärzeit und saltatorische Erregungsleitung.',
        classicBox: 'Prüfungsklassiker: In der absoluten Refraktärzeit ist kein neues AP auslösbar.',
        mnemonic: 'Depolarisation = Na⁺ rein; Repolarisation = K⁺ raus.',
        keyPoints: [
          'Myelinscheiden beschleunigen die Leitung durch Ranvier-Schnürringe.',
          'EPSP depolarisiert, IPSP hyperpolarisiert die Postsynapse.'
        ],
        flashcards: [
          { q: 'Welches Ion löst die Exozytose der Vesikel aus?', a: 'Ca²⁺.' }
        ]
      },
      {
        id: 'b-4',
        title: '2.4 Genetik, Spleißen & Immunabwehr',
        diagramId: 'bio_membrane',
        summary: 'Replikation in 5′→3′, alternatives Spleißen, MHC-I/II und adaptive Immunität.',
        classicBox: 'Prüfungsklassiker: MHC-I präsentiert endogene Antigene (CD8+), MHC-II exogene (CD4+).',
        mnemonic: 'AUG = Start; UAA, UAG, UGA = Stopp.',
        keyPoints: [
          'DNA-Polymerase synthetisiert immer von 5′ nach 3′.',
          'Gedächtniszellen beschleunigen die Sekundärantwort.'
        ],
        flashcards: [
          { q: 'Welches Enzym verknüpft Okazaki-Fragmente?', a: 'DNA-Ligase.' }
        ]
      }
    ]
  },
  {
    id: 'chem',
    title: 'Band 3: Chemie',
    subtitle: 'Schalenmodell, Hybridisierung, Gleichgewichte, Titration & Redoxchemie',
    chapters: [
      {
        id: 'c-1',
        title: '3.1 Schalenmodell, PSE & Oktettregel',
        diagramId: 'chem_shells',
        summary: 'K-/L-/M-Schalen, Valenzelektronen und Trends der Elektronegativität.',
        classicBox: 'Prüfungsklassiker: Elektronegativität steigt nach oben und rechts (Edelgase ausgenommen).',
        mnemonic: 'Max. Elektronen pro Schale: 2n².',
        keyPoints: [
          'Isotope haben gleiche Protonenzahl, aber unterschiedliche Neutronenzahlen.',
          'Ionenbindungen entstehen durch Elektronenübergang (Metall + Nichtmetall).'
        ],
        flashcards: [
          { q: 'Wie viele Valenzelektronen hat Chlor?', a: '7.' }
        ]
      },
      {
        id: 'c-2',
        title: '3.2 Hybridisierung & Molekülgeometrie',
        diagramId: 'chem_hybrid',
        summary: 'sp³-, sp²- und sp-Hybridorbitale, Bindungswinkel und Polarität.',
        classicBox: 'Prüfungsklassiker: Symmetrische Moleküle mit polaren Bindungen können unpolar sein (z. B. CO₂).',
        mnemonic: 'sp³ = 109,5° · sp² = 120° · sp = 180°.',
        keyPoints: [
          'Freie Elektronenpaare verkleinern den Bindungswinkel stärker als Bindungen.',
          'σ-Bindungen sind rotationssymmetrisch, π-Bindungen nicht.'
        ],
        flashcards: [
          { q: 'Welchen Winkel hat ein Tetraeder?', a: '109,5°.' }
        ]
      },
      {
        id: 'c-3',
        title: '3.3 Säure-Base-Gleichgewichte & Titration',
        diagramId: 'chem_titration',
        summary: 'Puffersysteme, Henderson-Hasselbalch, Halbpuffer- und Äquivalenzpunkt.',
        classicBox: 'Prüfungsklassiker: Schwache Säure + starke Base hat am ÄP einen pH > 7.',
        mnemonic: 'Halbpufferpunkt: [A⁻] = [HA] → pH = pKs.',
        keyPoints: [
          'Blutpuffer (HCO₃⁻/CO₂) hält den pH um 7,4.',
          '10-fache Verdünnung einer starken Säure hebt den pH um ca. +1.'
        ],
        flashcards: [
          { q: 'Was gilt am Halbpufferpunkt?', a: 'pH ≈ pKs.' }
        ]
      }
    ]
  },
  {
    id: 'phys',
    title: 'Band 4: Physik',
    subtitle: 'Strömungslehre, Optik, Kernzerfall, Thermodynamik & E-Lehre',
    chapters: [
      {
        id: 'p-1',
        title: '4.1 Hagen-Poiseuille & Gefäßwiderstand',
        diagramId: 'phys_hagen',
        summary: 'Stromstärke, Druckgradient und extreme Radiusabhängigkeit (r⁴).',
        classicBox: 'Prüfungsklassiker: Radius halbieren → Widerstand × 16 (bei konstantem Δp sinkt der Fluss auf 1/16).',
        mnemonic: 'R ~ 1 / r⁴.',
        keyPoints: [
          'Kontinuitätsgleichung: A₁ · v₁ = A₂ · v₂.',
          'In den Kapillaren ist die Gesamtquerschnittsfläche maximal.'
        ],
        flashcards: [
          { q: 'Welcher Faktor ergibt (1/2)⁴?', a: '1/16.' }
        ]
      },
      {
        id: 'p-2',
        title: '4.2 Linsenoptik & Brechung',
        diagramId: 'phys_optics',
        summary: 'Sammellinse, Brennweite, Abbildungsmaßstab und Fehlsichtigkeit.',
        classicBox: 'Prüfungsklassiker: Brechkraft D = 1/f in Dioptrien (f in Metern).',
        mnemonic: '1/f = 1/g + 1/b.',
        keyPoints: [
          'Myopie (Kurzsichtigkeit) wird mit Zerstreuungslinsen korrigiert.',
          'Hyperopie (Weitsichtigkeit) mit Sammellinsen.'
        ],
        flashcards: [
          { q: 'Welche Linse korrigiert Kurzsichtigkeit?', a: 'Zerstreuungslinse (Konkavlinse).' }
        ]
      },
      {
        id: 'p-3',
        title: '4.3 Radioaktiver Zerfall & Halbwertszeit',
        diagramId: 'phys_decay',
        summary: 'Zerfallsgesetz, Aktivität und Strahlenarten (α, β, γ).',
        classicBox: 'Prüfungsklassiker: Nach n Halbwertszeiten bleibt (1/2)ⁿ der Ausgangsmenge.',
        mnemonic: 'β⁻: n → p + e⁻ + ν̄ (Z + 1, A gleich).',
        keyPoints: [
          'α-Strahlung hat hohe Ionisationsdichte, aber geringe Reichweite.',
          'γ-Strahlung ändert weder Z noch A.'
        ],
        flashcards: [
          { q: 'Wie viel bleibt nach 3 Halbwertszeiten übrig?', a: '12,5 % (1/8).' }
        ]
      }
    ]
  }
];
