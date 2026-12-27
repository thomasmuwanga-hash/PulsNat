export const TEXTBOOK_VOLUMES = [
  {
    id: 'guide',
    title: 'Band 1: Anleitung & Mathematik',
    subtitle: 'Strategien, Zeitmanagement, SI-Einheiten, Prozentlogik, Mischungskreuz, Logarithmen & Wahrscheinlichkeit',
    chapters: [
      {
        id: 'g-1',
        title: '1.1 3-Wellen-Zeitmanagement im TMSnat',
        diagramId: 'guide_timing',
        summary: 'Systematische Bearbeitung in drei Wellen verhindert Zeitverlust an einzelnen Aufgaben und sichert Punkte in allen Untertests.',
        classicBox: 'Prüfungsklassiker: Jede MC-Frage zählt gleich. Vier Minuten an einem Einzelitem kosten dich oft mehrere sichere Punkte an anderer Stelle.',
        mnemonic: '60 % Welle 1 – 30 % Welle 2 – 10 % Welle 3.',
        keyPoints: [
          'Welle 1: Sofort lösbare Ankeraufgaben mit klarem Lösungsweg bearbeiten.',
          'Welle 2: Mittelschwere Rechen-, Diagramm- und Textaufgaben mit festem Zeitlimit.',
          'Welle 3: Ausschlussverfahren, Rest-Check und gezieltes Raten nach Streichen sicherer Distraktoren.'
        ],
        flashcards: [
          { q: 'Wann brichst du eine Aufgabe in Welle 1 ab?', a: 'Sobald nach ca. 60–90 Sekunden kein tragfähiger Ansatz steht.' },
          { q: 'Was bringt das konsequente Streichen von Distraktoren?', a: 'Es erhöht die Trefferwahrscheinlichkeit und verhindert Doppelarbeit beim Zurückspringen.' }
        ]
      },
      {
        id: 'g-2',
        title: '1.2 SI-Präfixe, Einheiten & Volumenumrechnung',
        diagramId: 'guide_prefixes',
        summary: 'Zehnerpotenzen sicher kürzen, Flächen- und Raummaße korrekt skalieren und Laborwerte in Standardeinheiten überführen.',
        classicBox: 'Prüfungsklassiker: 1 dm³ = 1 L, 1 cm³ = 1 mL, 1 m³ = 1.000 L. Bei Flächen gilt Faktor 100, bei Volumen Faktor 1.000.',
        mnemonic: 'T (10¹²) · G (10⁹) · M (10⁶) · k (10³) · d (10⁻¹) · c (10⁻²) · m (10⁻³) · µ (10⁻⁶) · n (10⁻⁹) · p (10⁻¹²).',
        keyPoints: [
          'Einheiten vor dem Einsetzen in Formeln vereinheitlichen.',
          'Beim Multiplizieren von Zehnerpotenzen Exponenten addieren, beim Dividieren subtrahieren.'
        ],
        flashcards: [
          { q: 'Wie viel mL sind 0,04 L?', a: '40 mL.' },
          { q: 'Wie viel µg sind 1,5 mg?', a: '1.500 µg.' }
        ]
      },
      {
        id: 'g-3',
        title: '1.3 Prozentketten, Relativ vs. Prozentpunkte',
        diagramId: 'guide_timing',
        summary: 'Multiplikative Faktoren statt Addition nutzen und relative Risiken sauber von absoluten Prozentpunkten trennen.',
        classicBox: 'Prüfungsklassiker: +25 % und danach -25 % ergeben 1,25 × 0,75 = 0,9375 (-6,25 %), nicht 0 %.',
        mnemonic: 'Faktor = 1 ± (p / 100).',
        keyPoints: [
          'Aufeinanderfolgende Änderungen als Produkt von Faktoren berechnen.',
          'Von 10 % auf 15 % sind +5 Prozentpunkte, aber +50 % relativ.'
        ],
        flashcards: [
          { q: 'Mit welchem Faktor rechnest du -15 %?', a: '0,85.' },
          { q: 'Was ist der Unterschied zwischen Prozent und Prozentpunkten?', a: 'Prozentpunkte sind die direkte Differenz zweier Anteile; relativ bezieht sich auf den Ausgangswert.' }
        ]
      },
      {
        id: 'g-4',
        title: '1.4 Verdünnungsreihen & Mischungskreuz',
        diagramId: 'guide_prefixes',
        summary: 'Konzentrationen in Lösungen, Stammlösungen und Mischungsverhältnissen ohne Gleichungssystem lösen.',
        classicBox: 'Prüfungsklassiker: Bei reiner Verdünnung mit Lösungsmittel bleibt die Stoffmenge konstant: c₁ · V₁ = c₂ · V₂.',
        mnemonic: 'Diagonal abziehen im Mischungskreuz ergibt die Massen-/Volumenanteile.',
        keyPoints: [
          'Serielle Verdünnung mit Faktor f (z. B. 1:10) ergibt nach n Schritten fⁿ.',
          'Bei Mischungen immer auf gleiche Bezugsgrößen (Masse/Volumen/Mol) achten.'
        ],
        flashcards: [
          { q: 'Wie viel 10-%-Lösung brauchst du für 100 mL 2-%-Lösung?', a: '20 mL Stammlösung + 80 mL Lösungsmittel.' }
        ]
      },
      {
        id: 'g-5',
        title: '1.5 Brüche, Verhältnisse & Dreisatz unter Zeitdruck',
        diagramId: 'guide_timing',
        summary: 'Kürzen vor dem Multiplizieren, Kehrwerte nutzen und proportionales vs. antiproportionales Verhalten prüfen.',
        classicBox: 'Prüfungsklassiker: Mehr Helfer = weniger Zeit (antiproportional: Produkt konstant).',
        mnemonic: 'Proportional: Quotient konstant · Antiproportional: Produkt konstant.',
        keyPoints: [
          'Brüche mit gemeinsamen Faktoren im Zähler und Nenner sofort kürzen.',
          'Bei Raten (z. B. ml/h oder mg/kg/Tag) Einheiten mitschreiben.'
        ],
        flashcards: [
          { q: 'Was gilt bei antiproportionaler Zuordnung?', a: 'x₁ · y₁ = x₂ · y₂.' }
        ]
      },
      {
        id: 'g-6',
        title: '1.6 Potenzen, Wurzeln & wissenschaftliche Notation',
        diagramId: 'guide_prefixes',
        summary: 'Überschlagsrechnen mit Mantisse und Exponent für schnelle Näherungen in Quantitativ & Diagramme.',
        classicBox: 'Prüfungsklassiker: √(0,04) = 0,2, nicht 0,02.',
        mnemonic: 'Wurzel aus 10²ᵏ ist 10ᵏ.',
        keyPoints: [
          'Vor dem Wurzelziehen gerade Zehnerpotenzen herstellen.',
          'Bei kleinen Abweichungen (1 + x)ⁿ ≈ 1 + n·x als Plausibilitätscheck nutzen.'
        ],
        flashcards: [
          { q: 'Was ist 2⁻³?', a: '1/8 = 0,125.' }
        ]
      },
      {
        id: 'g-7',
        title: '1.7 Logarithmen, pH-Skala & Dezibel',
        diagramId: 'guide_prefixes',
        summary: 'Logarithmengesetze anwenden, um pH-Sprünge, pKs-Werte und Schallpegel im Kopf zu übersetzen.',
        classicBox: 'Prüfungsklassiker: Eine Änderung um 1 pH-Einheit entspricht einer 10-fachen Änderung von [H₃O⁺].',
        mnemonic: 'log(a·b) = log a + log b · log(a/b) = log a - log b.',
        keyPoints: [
          'pH = -log₁₀(c(H₃O⁺)) für starke monoprotische Säuren in Näherung.',
          'Verdopplung der Schallintensität entspricht ca. +3 dB.'
        ],
        flashcards: [
          { q: 'Um welchen Faktor ändert sich [H₃O⁺] von pH 5 auf pH 3?', a: 'Um den Faktor 100 (100-fach höher).' }
        ]
      },
      {
        id: 'g-8',
        title: '1.8 Exponentialfunktionen & Halbwertszeit-Rechnung',
        diagramId: 'guide_timing',
        summary: 'Wachstums- und Zerfallsprozesse über Zyklen statt über komplizierte e-Funktionen abschätzen.',
        classicBox: 'Prüfungsklassiker: Nach n Halbwertszeiten verbleibt der Anteil (1/2)ⁿ.',
        mnemonic: '1 T½: 50 % · 2 T½: 25 % · 3 T½: 12,5 % · 4 T½: 6,25 %.',
        keyPoints: [
          'Verdopplungszeit bei Bakterien analog zur Halbwertszeit mit Faktor 2ⁿ berechnen.',
          'Restzeit aus t / T½ sauber in ganze und gebrochene Zyklen zerlegen.'
        ],
        flashcards: [
          { q: 'Wie viel Aktivität bleibt nach 4 Halbwertszeiten?', a: '6,25 % (1/16).' }
        ]
      },
      {
        id: 'g-9',
        title: '1.9 Wahrscheinlichkeit, Kombinatorik & Pfadregeln',
        diagramId: 'guide_timing',
        summary: 'Gegenwahrscheinlichkeit nutzen, Pfadmultiplikation und Pfadaddition sicher trennen.',
        classicBox: 'Prüfungsklassiker: „Mindestens einmal“ fast immer über 1 - P(keinmal) berechnen.',
        mnemonic: 'Entlang des Pfads: MAL · Zwischen Ästen: PLUS.',
        keyPoints: [
          'Ziehen mit Zurücklegen vs. ohne Zurücklegen verändert die Nenner.',
          'Unabhängige Ereignisse: P(A ∩ B) = P(A) · P(B).'
        ],
        flashcards: [
          { q: 'Wann ist die Gegenwahrscheinlichkeit besonders schnell?', a: 'Bei Formulierungen wie „mindestens ein Treffer“.' }
        ]
      },
      {
        id: 'g-10',
        title: '1.10 Vierfeldertafel, Sensitivität & Spezifität',
        diagramId: 'guide_prefixes',
        summary: 'Diagnostische Kennzahlen fehlerfrei anwenden und den positiven prädiktiven Wert (PPV) verstehen.',
        classicBox: 'Prüfungsklassiker: Bei niedriger Prävalenz ist ein großer Teil positiver Tests falsch-positiv.',
        mnemonic: 'Sensitivität = Kranke erkannt · Spezifität = Gesunde erkannt.',
        keyPoints: [
          'Am besten mit einer fiktiven Kohorte von 1.000 oder 10.000 Personen rechnen.',
          'PPV steigt mit höherer Prävalenz und höherer Spezifität.'
        ],
        flashcards: [
          { q: 'Was misst die Spezifität?', a: 'Den Anteil korrekt negativ getesteter Gesunder.' }
        ]
      },
      {
        id: 'g-11',
        title: '1.11 Diagramme lesen: Achsen, Skalen & Verzerrungen',
        diagramId: 'guide_timing',
        summary: 'Abgeschnittene Achsen, logarithmische Skalen und Doppelachsen vor dem Rechnen erkennen.',
        classicBox: 'Prüfungsklassiker: Balkenlängen bei abgeschnittener y-Achse verzerren den optischen Eindruck stark.',
        mnemonic: 'Erst Einheiten & Nullpunkt prüfen, dann Werte ablesen.',
        keyPoints: [
          'Logarithmische Achsen zeigen gleiche Abstände für gleiche Faktoren.',
          'Legende und Bezugsgruppe (N, Median vs. Mittelwert) immer kontrollieren.'
        ],
        flashcards: [
          { q: 'Warum ist der Median bei schiefen Verteilungen oft aussagekräftiger?', a: 'Weil er weniger empfindlich gegenüber Ausreißern ist.' }
        ]
      },
      {
        id: 'g-12',
        title: '1.12 Textverständnis: Aussagenlogik & Einschränkungen',
        diagramId: 'guide_prefixes',
        summary: 'Modalwörter (immer, nie, kann, korreliert) präzise prüfen, um Überinterpretationen zu vermeiden.',
        classicBox: 'Prüfungsklassiker: Korrelation beweist keine Kausalität; Studien-Aussagen gelten nur für den untersuchten Kollektivrahmen.',
        mnemonic: 'Starke All-Aussagen sind im MC-Test häufig Fallen.',
        keyPoints: [
          'Nur Informationen aus dem Text heranziehen, nicht eigenes Vorwissen hineinlesen.',
          'Störgrößen (Confounder) und Kontrollgruppen identifizieren.'
        ],
        flashcards: [
          { q: 'Was bedeutet „notwendig, aber nicht hinreichend“?', a: 'Ohne X geht es nicht, aber X allein garantiert das Ergebnis noch nicht.' }
        ]
      },
      {
        id: 'g-13',
        title: '1.13 Med.-nat. Grundverständnis: I/II/III-Ketten',
        diagramId: 'guide_timing',
        summary: 'Ursache-Wirkungs-Ketten schrittweise verfolgen und Rückkopplungen richtig einordnen.',
        classicBox: 'Prüfungsklassiker: Ein Ausfall auf Stufe A wirkt sich auf alle nachgeschalteten Stufen aus, außer ein Bypass kompensiert.',
        mnemonic: 'Richtungspfeil prüfen: Steigerung vs. Hemmung.',
        keyPoints: [
          'Positive Rückkopplung verstärkt den Ausgangsreiz; negative dämpft ihn.',
          'Lokale Effekte von systemischen Gegenregulationen trennen.'
        ],
        flashcards: [
          { q: 'Was ist das Ziel negativer Rückkopplung?', a: 'Stabilisierung eines Sollwerts (Homöostase).' }
        ]
      },
      {
        id: 'g-14',
        title: '1.14 Fakten lernen: Cluster, Loci & Reproduktion',
        diagramId: 'guide_prefixes',
        summary: 'Strukturierte Merkhilfen für Patientenprofile und saubere Trennung von Einpräge- und Abrufphase.',
        classicBox: 'Prüfungsklassiker: Verwechslungen entstehen oft innerhalb desselben Merkmals (z. B. zwei ähnliche Diagnosen).',
        mnemonic: 'Ort + Bild + Kontrast = stabiler Abruf.',
        keyPoints: [
          'In der Einprägephase feste Ankerpunkte pro Cluster setzen.',
          'In der Reproduktionsphase ohne Zurückblättern abrufen und nur Lücken markieren.'
        ],
        flashcards: [
          { q: 'Warum hilft ein innerer Rundgang (Loci-Methode)?', a: 'Er gibt Merkbildern eine feste Reihenfolge und reduziert Auslassungen.' }
        ]
      },
      {
        id: 'g-15',
        title: '1.15 Fehlernachbereitung & Nachschlage-Routine',
        diagramId: 'guide_timing',
        summary: 'Fehler nach Ursache kategorisieren (Wissen, Rechnen, Lesen, Zeit) und gezielt in Bänden 2–4 schließen.',
        classicBox: 'Prüfungsklassiker: Ein dokumentierter Fehler mit Ursache bringt mehr als zehn unreflektiert gekreuzte Fragen.',
        mnemonic: 'Ursache benennen → Regel notieren → Variante wiederholen.',
        keyPoints: [
          'Flüchtigkeitsfehler durch Checklisten (Einheiten, Vorzeichen, Fragestellung) abbauen.',
          'Wissenslücken direkt im jeweiligen Kapitel nachschlagen und als Lernkarte sichern.'
        ],
        flashcards: [
          { q: 'Welche 4 Fehlerkategorien solltest du trennen?', a: 'Wissenslücke, Rechen-/Einheitenfehler, Lesefehler und Zeit-/Strategiefehler.' }
        ]
      }
    ]
  },
  {
    id: 'bio',
    title: 'Band 2: Biologie',
    subtitle: 'Zellbiologie, Biomembranen, Stoffwechsel, Genetik, Neurobiologie, Endokrinologie, Immunologie & Organsysteme',
    chapters: [
      {
        id: 'b-1',
        title: '2.1 Eukaryotische vs. prokaryotische Zelle & Organellen',
        diagramId: 'bio_membrane',
        summary: 'Kompartimentierung, Endomembransystem und funktionelle Trennung von Transkription und Translation.',
        classicBox: 'Prüfungsklassiker: Prokaryoten besitzen keinen Zellkern, aber Ribosomen (70S) und meist eine Zellwand.',
        mnemonic: 'ER = Faltung/Transport · Golgi = Sortierung/Modifikation · Lysosom = Abbau.',
        keyPoints: [
          'Raues ER trägt Ribosomen für Sekretions- und Membranproteine; glattes ER für Lipide und Ca²⁺-Speicherung.',
          'Peroxisomen bauen u. a. sehr langkettige Fettsäuren und H₂O₂ ab.'
        ],
        flashcards: [
          { q: 'Wo findet bei Eukaryoten die Transkription statt?', a: 'Im Zellkern (sowie in Mitochondrien/Chloroplasten).' }
        ]
      },
      {
        id: 'b-2',
        title: '2.2 Biomembran, Osmose & Transportmechanismen',
        diagramId: 'bio_membrane',
        summary: 'Fluid-Mosaic-Modell, passive Diffusion, Kanäle, Carrier und primär/sekundär aktiver Transport.',
        classicBox: 'Prüfungsklassiker: Osmose ist der Nettofluss von Wasser entlang des Wasserpotenzials, nicht der gelösten Teilchen.',
        mnemonic: 'Na+/K+-ATPase: 3 Na⁺ raus, 2 K⁺ rein.',
        keyPoints: [
          'Kleine unpolare Moleküle (O₂, CO₂) diffundieren direkt durch die Lipiddoppelschicht.',
          'Sekundärer Aktivtransport nutzt elektrochemische Gradienten (z. B. Na⁺-Glucose-Cotransport).'
        ],
        flashcards: [
          { q: 'Was passiert mit Erythrozyten in hypotoner Lösung?', a: 'Sie schwellen an bis zur Hämolyse.' }
        ]
      },
      {
        id: 'b-3',
        title: '2.3 Enzyme, Allosterie & Regulation',
        diagramId: 'bio_atp',
        summary: 'Aktives Zentrum, Michaelis-Menten-Logik, kompetitive/nicht-kompetitive Hemmung und kovalente Modifikation.',
        classicBox: 'Prüfungsklassiker: Kompetitive Hemmung erhöht den scheinbaren Km, lässt Vmax bei genügend Substrat aber unverändert.',
        mnemonic: 'Kompetitiv = Konkurrenz am Zentrum · Allosterisch = Bindung an Nebenstelle.',
        keyPoints: [
          'Enzyme senken die Aktivierungsenergie, verändern aber nicht das thermodynamische Gleichgewicht.',
          'Phosphorylierung (Kinasen/Phosphatasen) schaltet Stoffwechselwege schnell.'
        ],
        flashcards: [
          { q: 'Wie wirkt ein nicht-kompetitiver Inhibitor auf Vmax?', a: 'Er senkt Vmax.' }
        ]
      },
      {
        id: 'b-4',
        title: '2.4 Glykolyse, Citratzyklus & Gärung',
        diagramId: 'bio_atp',
        summary: 'Abbau von Glucose, Substratkettenphosphorylierung, Reduktionsäquivalente und NAD⁺-Regeneration.',
        classicBox: 'Prüfungsklassiker: Gärung liefert selbst kein zusätzliches ATP, regeneriert aber NAD⁺ für die Glykolyse.',
        mnemonic: 'Glykolyse = Zytosol · Citratzyklus = Mitochondrienmatrix.',
        keyPoints: [
          'Pyruvatdehydrogenase verbindet Glykolyse und Citratzyklus zu Acetyl-CoA.',
          'Im Citratzyklus entstehen NADH, FADH₂, CO₂ und GTP/ATP.'
        ],
        flashcards: [
          { q: 'Wo findet die Glykolyse statt?', a: 'Im Zytosol.' }
        ]
      },
      {
        id: 'b-5',
        title: '2.5 Atmungskette & oxidative Phosphorylierung',
        diagramId: 'bio_atp',
        summary: 'Elektronentransportketten, Protonengradient und ATP-Synthase (Chemiosmose).',
        classicBox: 'Prüfungsklassiker: Sauerstoff ist der finale Elektronenakzeptor an Komplex IV; ohne O₂ staut sich die Kette.',
        mnemonic: 'Gradient aufbauen → ATP-Synthase drehen.',
        keyPoints: [
          'Entkoppler lassen Protonen ohne ATP-Synthese zurückströmen (Wärmebildung).',
          'Die Gesamt-ATP-Ausbeute aus Glucose liegt je nach Shuttle und Modell bei ca. 30–32 Mol ATP.'
        ],
        flashcards: [
          { q: 'Welches Enzym nutzt den Protonengradienten zur ATP-Bildung?', a: 'Die ATP-Synthase.' }
        ]
      },
      {
        id: 'b-6',
        title: '2.6 Zellzyklus, Mitose, Meiose & Apoptose',
        diagramId: 'bio_membrane',
        summary: 'Interphase (G1, S, G2), Kernteilung, Crossing-over, Rekombination und programmierter Zelltod.',
        classicBox: 'Prüfungsklassiker: In der Meiose I werden homologe Chromosomen getrennt, in der Meiose II Schwesterchromatiden.',
        mnemonic: 'Crossing-over = Prophase I · Metaphase-Platte = Äquatorialebene.',
        keyPoints: [
          'Checkpoints verhindern die Weitergabe geschädigter DNA.',
          'Apoptose läuft kontrolliert ohne Platzen und starke Entzündungsreaktion ab.'
        ],
        flashcards: [
          { q: 'In welcher Phase findet die DNA-Replikation statt?', a: 'In der S-Phase der Interphase.' }
        ]
      },
      {
        id: 'b-7',
        title: '2.7 DNA-Replikation, Reparatur & Chromatin',
        diagramId: 'bio_atp',
        summary: 'Semikonservative Replikation, Leit- und Folgestrang, Telomere und Epigenetik.',
        classicBox: 'Prüfungsklassiker: DNA-Polymerase synthetisiert immer nur in 5′→3′-Richtung.',
        mnemonic: 'Helicase trennt · Primase startet · Ligase verknüpft.',
        keyPoints: [
          'Am Folgestrang entstehen Okazaki-Fragmente.',
          'DNA-Methylierung und Histonacetylierung regulieren die Zugänglichkeit.'
        ],
        flashcards: [
          { q: 'Welches Enzym verknüpft Okazaki-Fragmente?', a: 'DNA-Ligase.' }
        ]
      },
      {
        id: 'b-8',
        title: '2.8 Genexpression, Spleißen & Translation',
        diagramId: 'bio_atp',
        summary: 'Transkription, mRNA-Reifung, alternatives Spleißen, genetischer Code und Ribosomen.',
        classicBox: 'Prüfungsklassiker: Durch alternatives Spleißen können aus einem Gen verschiedene Proteinvarianten entstehen.',
        mnemonic: 'AUG = Start · UAA, UAG, UGA = Stopp.',
        keyPoints: [
          'Introns werden herausgespleißt, Exons verknüpft.',
          'tRNA belädt Aminosäuren spezifisch; Codon-Anticodon-Paarung ist antiparallel.'
        ],
        flashcards: [
          { q: 'Welche drei Codons sind Stoppcodons?', a: 'UAA, UAG und UGA.' }
        ]
      },
      {
        id: 'b-9',
        title: '2.9 Mutationen, Vererbung & Populationsgenetik',
        diagramId: 'bio_membrane',
        summary: 'Punkt-, Raster- und Chromosomenmutationen, Stammbaumanalyse und Hardy-Weinberg-Gleichgewicht.',
        classicBox: 'Prüfungsklassiker: Bei autosomal-rezessivem Erbgang können zwei gesunde Eltern ein betroffenes Kind haben.',
        mnemonic: 'p² + 2pq + q² = 1 und p + q = 1.',
        keyPoints: [
          'X-chromosomal-rezessive Merkmale treten häufiger bei Männern auf.',
          'Epigenetische Veränderungen ändern nicht die Basensequenz selbst.'
        ],
        flashcards: [
          { q: 'Was beschreibt q² im Hardy-Weinberg-Modell?', a: 'Den Anteil homozygot rezessiver Individuen.' }
        ]
      },
      {
        id: 'b-10',
        title: '2.10 Ruhepotenzial, Aktionspotenzial & Erregungsleitung',
        diagramId: 'bio_action_potential',
        summary: 'Ionengradienten, spannungsgesteuerte Kanäle, Refraktärzeit und saltatorische Leitung.',
        classicBox: 'Prüfungsklassiker: In der absoluten Refraktärzeit ist durch kein Reizstärke-Maximum ein neues AP auslösbar.',
        mnemonic: 'Depolarisation = Na⁺ rein · Repolarisation = K⁺ raus.',
        keyPoints: [
          'Das Ruhepotenzial liegt meist um -70 mV und wird maßgeblich durch K⁺-Leckströme geprägt.',
          'Myelinscheiden an Axonen ermöglichen schnelle saltatorische Leitung.'
        ],
        flashcards: [
          { q: 'Welcher Ionenstrom verursacht den steilen Anstieg des AP?', a: 'Der Einstrom von Na⁺ über spannungsgesteuerte Natriumkanäle.' }
        ]
      },
      {
        id: 'b-11',
        title: '2.11 Synapsen, Neurotransmitter & Integration',
        diagramId: 'bio_action_potential',
        summary: 'Chemische/elektrische Synapsen, Ca²⁺-vermittelte Exozytose, EPSP, IPSP und Plastizität.',
        classicBox: 'Prüfungsklassiker: Ein Einstrom von Ca²⁺ ins Endknöpfchen ist der Auslöser für die Vesikelfusion.',
        mnemonic: 'EPSP = erregend · IPSP = hemmend.',
        keyPoints: [
          'Räumliche und zeitliche Summation entscheiden über das Erreichen des Schwellenwerts.',
          'Rezeptor-Desensibilisierung und Wiederaufnahme beenden das Signal.'
        ],
        flashcards: [
          { q: 'Welches Ion löst die Neurotransmitter-Ausschüttung aus?', a: 'Ca²⁺.' }
        ]
      },
      {
        id: 'b-12',
        title: '2.12 Muskelphysiologie & Sarkomer',
        diagramId: 'bio_action_potential',
        summary: 'Elektromechanische Kopplung, Querbrückenzyklus, Ca²⁺-Freisetzung und Energiebereitstellung.',
        classicBox: 'Prüfungsklassiker: ATP wird nicht nur für die Kontraktion, sondern auch für das Lösen von Myosin und die Ca²⁺-Rückpumpe benötigt.',
        mnemonic: 'Ca²⁺ bindet an Troponin → Tropomyosin gibt Bindungsstelle frei.',
        keyPoints: [
          'Bei der Kontraktion verkürzt sich das Sarkomer; Actin- und Myosinfilamente selbst bleiben gleich lang.',
          'Totenstarre entsteht durch fehlendes ATP zur Querbrückenlösung.'
        ],
        flashcards: [
          { q: 'Welche Zone verkürzt sich bei der Muskelkontraktion?', a: 'Die I-Bande und H-Zone (das Sarkomer insgesamt).' }
        ]
      },
      {
        id: 'b-13',
        title: '2.13 Herz-Kreislauf, Blutdruck & Gasaustausch',
        diagramId: 'bio_membrane',
        summary: 'Erregungsleitungssystem, Druck-Volumen-Arbeit, Hämoglobin-Bindungskurve und Bohr-Effekt.',
        classicBox: 'Prüfungsklassiker: Rechtsverschiebung der O₂-Bindungskurve (niedriger pH, höheres CO₂, höhere Temperatur) erleichtert die O₂-Abgabe im Gewebe.',
        mnemonic: 'HMV = Herzfrequenz × Schlagvolumen.',
        keyPoints: [
          'Kapillaren haben die größte Gesamtquerschnittsfläche und die langsamste Strömungsgeschwindigkeit.',
          'CO₂ wird überwiegend als Hydrogencarbonat (HCO₃⁻) transportiert.'
        ],
        flashcards: [
          { q: 'Was bewirkt der Bohr-Effekt im aktiven Muskel?', a: 'Eine erleichterte Abgabe von O₂ an das Gewebe.' }
        ]
      },
      {
        id: 'b-14',
        title: '2.14 Niere, Osmoregulation & Säure-Basen-Haushalt',
        diagramId: 'bio_membrane',
        summary: 'Filtration, Rückresorption, Gegenstromprinzip, RAAS und ADH.',
        classicBox: 'Prüfungsklassiker: ADH steigert den Einbau von Aquaporinen (AQP2) im Sammelrohr.',
        mnemonic: 'Filtration → Rückresorption → Sekretion.',
        keyPoints: [
          'Im proximalen Tubulus wird der Großteil von Wasser, Glucose und Na⁺ rückresorbiert.',
          'Die Niere reguliert langfristig den Blutdruck und den HCO₃⁻-Spiegel.'
        ],
        flashcards: [
          { q: 'Wo wirkt ADH primär?', a: 'Am Sammelrohr der Niere (Steigerung der Wasserrückresorption).' }
        ]
      },
      {
        id: 'b-15',
        title: '2.15 Immunologie, MHC & Hormone',
        diagramId: 'bio_atp',
        summary: 'Angeborene vs. adaptive Abwehr, MHC-I/II, Antikörperklassen sowie Peptid- vs. Steroidhormone.',
        classicBox: 'Prüfungsklassiker: MHC-I präsentiert endogene Antigene (CD8+), MHC-II exogene (CD4+).',
        mnemonic: 'Steroidhormone = lipophil/intrazellulär · Peptidhormone = Membranrezeptor.',
        keyPoints: [
          'B-Zellen vermitteln die humorale Abwehr, T-Zellen zelluläre und regulatorische Funktionen.',
          'Sekundärantworten nach Impfung oder Infektion verlaufen schneller und stärker.'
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
    subtitle: 'Atombau, PSE, Bindungen, Hybridisierung, Stöchiometrie, Thermodynamik, Kinetik, Gleichgewichte, Säuren/Basen, Redox & Organik',
    chapters: [
      {
        id: 'c-1',
        title: '3.1 Atomaufbau, Schalenmodell & Isotope',
        diagramId: 'chem_shells',
        summary: 'Protonen, Neutronen, Elektronen, Massenzahl, Schalenbesetzung und Grundprinzipien der Quantenzahlen.',
        classicBox: 'Prüfungsklassiker: Isotope haben gleiche Ordnungszahl (Protonen), aber unterschiedliche Massenzahlen (Neutronen).',
        mnemonic: 'Max. Elektronen pro Schale: 2n².',
        keyPoints: [
          'Die Ordnungszahl bestimmt das Element, die Neutronenzahl das Isotop.',
          'Valenzelektronen prägen das chemische Reaktionsverhalten.'
        ],
        flashcards: [
          { q: 'Wie viele Valenzelektronen hat Chlor (Z = 17)?', a: '7.' }
        ]
      },
      {
        id: 'c-2',
        title: '3.2 Periodensystem & Periodische Trends',
        diagramId: 'chem_shells',
        summary: 'Gruppen, Perioden, Atomradien, Ionisierungsenergie, Elektronenaffinität und Elektronegativität.',
        classicBox: 'Prüfungsklassiker: Elektronegativität steigt innerhalb einer Periode nach rechts und in einer Gruppe nach oben.',
        mnemonic: 'EN-Spitzenreiter: F > O > N ≈ Cl.',
        keyPoints: [
          'Atomradien nehmen innerhalb einer Gruppe nach unten zu und in der Periode nach rechts ab.',
          'Metalle geben Elektronen ab, Nichtmetalle nehmen sie auf.'
        ],
        flashcards: [
          { q: 'Welches Element hat die höchste Elektronegativität?', a: 'Fluor.' }
        ]
      },
      {
        id: 'c-3',
        title: '3.3 Chemische Bindungen & intermolekulare Kräfte',
        diagramId: 'chem_hybrid',
        summary: 'Ionen-, kovalente und metallische Bindung sowie Wasserstoffbrücken, Dipol- und Van-der-Waals-Kräfte.',
        classicBox: 'Prüfungsklassiker: Wasserstoffbrücken setzen H gebunden an F, O oder N voraus und erhöhen Siedepunkte deutlich.',
        mnemonic: 'FON = Fluor, Sauerstoff, Stickstoff.',
        keyPoints: [
          'ΔEN bestimmt den Bindungscharakter kontinuierlich von unpolar-kovalent bis ionisch.',
          'Van-der-Waals-Kräfte wachsen mit Oberfläche und Polarisierbarkeit.'
        ],
        flashcards: [
          { q: 'Welche Wechselwirkung erklärt den hohen Siedepunkt von Wasser?', a: 'Wasserstoffbrückenbindungen.' }
        ]
      },
      {
        id: 'c-4',
        title: '3.4 Hybridisierung, VSEPR & Molekülpolarität',
        diagramId: 'chem_hybrid',
        summary: 'sp³-, sp²- und sp-Orbitale, Bindungswinkel, σ-/π-Bindungen und Mesomerie.',
        classicBox: 'Prüfungsklassiker: Symmetrische Moleküle mit polaren Bindungen können insgesamt unpolar sein (z. B. CO₂, CCl₄).',
        mnemonic: 'sp³ = 109,5° · sp² = 120° · sp = 180°.',
        keyPoints: [
          'Freie Elektronenpaare beanspruchen mehr Raum und verkleinern Winkel.',
          'Konjugierte π-Systeme stabilisieren Moleküle durch Delokalisierung.'
        ],
        flashcards: [
          { q: 'Welche Geometrie hat ein sp²-hybridisiertes C-Atom ohne freie Paare?', a: 'Trigonal-planar (ca. 120°).' }
        ]
      },
      {
        id: 'c-5',
        title: '3.5 Stoffmenge, Molare Masse & Stöchiometrie',
        diagramId: 'chem_shells',
        summary: 'Avogadro-Konstante, n = m/M, ideales Gasgesetz und limitierendes Reagenz.',
        classicBox: 'Prüfungsklassiker: Immer zuerst in Mol umrechnen, im Reaktionsschema kürzen, dann zurückrechnen.',
        mnemonic: 'n = m / M = V / Vm (bei Standard-/Normbedingungen).',
        keyPoints: [
          'Das limitierende Edukt bestimmt die maximal mögliche Ausbeute.',
          'Bei Gasreaktionen im geschlossenen System auf Stoffmengenänderungen achten.'
        ],
        flashcards: [
          { q: 'Was gibt die molare Masse M an?', a: 'Die Masse pro Stoffmenge (g/mol).' }
        ]
      },
      {
        id: 'c-6',
        title: '3.6 Thermodynamik: Enthalpie, Entropie & Gibbs-Energie',
        diagramId: 'chem_titration',
        summary: 'Exotherm vs. endotherm, Satz von Hess, Entropiezunahme und ΔG = ΔH - T·ΔS.',
        classicBox: 'Prüfungsklassiker: Bei ΔG < 0 läuft eine Reaktion freiwillig (exergonisch) ab; ΔG sagt nichts über die Geschwindigkeit.',
        mnemonic: 'ΔG = ΔH - T·ΔS.',
        keyPoints: [
          'Verdampfen und Schmelzen erhöhen die Entropie (ΔS > 0).',
          'Temperaturabhängigkeit von ΔG über die Vorzeichen von ΔH und ΔS prüfen.'
        ],
        flashcards: [
          { q: 'Wann ist eine Reaktion bei jeder Temperatur exergonisch?', a: 'Wenn ΔH < 0 und ΔS > 0.' }
        ]
      },
      {
        id: 'c-7',
        title: '3.7 Reaktionskinetik & Katalyse',
        diagramId: 'chem_titration',
        summary: 'Aktivierungsenergie, Reaktionsordnung, RGT-Regel und Übergangszustand.',
        classicBox: 'Prüfungsklassiker: Ein Katalysator senkt die Aktivierungsenergie, verschiebt aber nicht das chemische Gleichgewicht.',
        mnemonic: 'Katalysator: schneller hin und rück, gleiches Gleichgewicht.',
        keyPoints: [
          'Temperaturerhöhung beschleunigt Reaktionen über den Anteil teilchenstarker Stöße.',
          'Geschwindigkeitsbestimmender Schritt limitiert die Gesamtreaktion.'
        ],
        flashcards: [
          { q: 'Verändert ein Katalysator ΔH einer Reaktion?', a: 'Nein.' }
        ]
      },
      {
        id: 'c-8',
        title: '3.8 Chemisches Gleichgewicht & Le Chatelier',
        diagramId: 'chem_titration',
        summary: 'Massenwirkungsgesetz, Gleichgewichtskonstante K und Verschiebung durch Druck, Temperatur und Konzentration.',
        classicBox: 'Prüfungsklassiker: Druckerhöhung verschiebt das Gleichgewicht auf die Seite mit der geringeren Gas-Stoffmenge.',
        mnemonic: 'Zwang ausweichen (Prinzip des kleinsten Zwangs).',
        keyPoints: [
          'Temperaturänderungen verändern K; Konzentrationsänderungen tun das nicht.',
          'Bei endothermer Reaktion begünstigt höhere Temperatur die Produktseite.'
        ],
        flashcards: [
          { q: 'Wie wirkt Temperaturerhöhung auf ein exothermes Gleichgewicht?', a: 'Es verschiebt sich Richtung Edukte.' }
        ]
      },
      {
        id: 'c-9',
        title: '3.9 Säure-Base-Theorien, pH & Puffer',
        diagramId: 'chem_titration',
        summary: 'Brønsted-Säuren/Basen, Autoprotolyse des Wassers, pKs/pKb, Henderson-Hasselbalch und Blutpuffer.',
        classicBox: 'Prüfungsklassiker: Je kleiner pKs, desto stärker die Säure.',
        mnemonic: 'pKs + pKb = 14 (bei 25 °C) · Halbpuffer: pH ≈ pKs.',
        keyPoints: [
          'Puffer wirken am stärksten nahe pH = pKs.',
          'Im Blut hält das System HCO₃⁻/CO₂/H⁺ den pH um ca. 7,4.'
        ],
        flashcards: [
          { q: 'Was gilt am Halbpufferpunkt einer Titration?', a: 'pH ≈ pKs.' }
        ]
      },
      {
        id: 'c-10',
        title: '3.10 Titration, Indikatoren & Hydrolyse',
        diagramId: 'chem_titration',
        summary: 'Äquivalenzpunkt, Pufferbereich, Salzhydrolyse und Umschlagintervalle.',
        classicBox: 'Prüfungsklassiker: Titration einer schwachen Säure mit starker Base ergibt am Äquivalenzpunkt einen pH > 7.',
        mnemonic: 'Stark + Stark → pH ≈ 7 · Schwach + Stark → pH > 7.',
        keyPoints: [
          'Am Halbpufferpunkt liegt die Hälfte der Säure als konjugierte Base vor.',
          'Der Indikator muss mit seinem Umschlagbereich zum Äquivalenzpunkt passen.'
        ],
        flashcards: [
          { q: 'Welcher pH liegt am ÄP von Essigsäure + NaOH vor?', a: 'Ein basischer pH (> 7).' }
        ]
      },
      {
        id: 'c-11',
        title: '3.11 Redoxreaktionen & Oxidationszahlen',
        diagramId: 'chem_shells',
        summary: 'Elektronenübertragung, Oxidationszahlen bestimmen und Teilgleichungen in saurer/alkalischer Lösung aufstellen.',
        classicBox: 'Prüfungsklassiker: Sauerstoff hat fast immer -II (Ausnahmen: Peroxide -I, OF₂ +II), Wasserstoff meist +I.',
        mnemonic: 'Oxidation = Elektronenabgabe · Reduktion = Elektronenaufnahme.',
        keyPoints: [
          'Ein Oxidationsmittel wird selbst reduziert.',
          'Ladungs- und Atombilanz bei Redoxgleichungen separat prüfen.'
        ],
        flashcards: [
          { q: 'Welche Oxidationszahl hat Mn in MnO₄⁻?', a: '+VII.' }
        ]
      },
      {
        id: 'c-12',
        title: '3.12 Elektrochemie, Nernst & Elektrolyse',
        diagramId: 'chem_titration',
        summary: 'Galvanische Zellen, Standardpotenziale, ΔE, Konzentrationsketten und Faraday-Gesetze.',
        classicBox: 'Prüfungsklassiker: Im galvanischen Element ist die Anode Minuspol (Oxidation) und die Kathode Pluspol (Reduktion).',
        mnemonic: 'ANOX (Anode = Oxidation) · RED-KAT.',
        keyPoints: [
          'Höheres Redoxpotenzial wirkt als Elektronenakzeptor (Kathode).',
          'Konzentrationsunterschiede verschieben das Potenzial nach Nernst.'
        ],
        flashcards: [
          { q: 'Welche Reaktion findet an der Kathode statt?', a: 'Die Reduktion.' }
        ]
      },
      {
        id: 'c-13',
        title: '3.13 Löslichkeit, Komplexchemie & Fällung',
        diagramId: 'chem_shells',
        summary: 'Löslichkeitsprodukt, gleichioniger Zusatz, Liganden und Chelate.',
        classicBox: 'Prüfungsklassiker: Gemeinsame Ionen setzen die Löslichkeit eines schwerlöslichen Salzes herab.',
        mnemonic: 'Q > KL → Fällung.',
        keyPoints: [
          'Komplexbildung kann schwerlösliche Niederschläge wieder auflösen.',
          'Chelatliganden erhöhen durch Entropiegewinn die Komplexstabilität.'
        ],
        flashcards: [
          { q: 'Wann fällt ein Niederschlag aus?', a: 'Wenn das Ionenprodukt Q das Löslichkeitsprodukt KL überschreitet.' }
        ]
      },
      {
        id: 'c-14',
        title: '3.14 Organische Chemie: Funktionelle Gruppen & Isomerie',
        diagramId: 'chem_hybrid',
        summary: 'Konstitutions-, E/Z-, Enantiomeren- und Diastereomeren-Isomerie sowie Chiralität.',
        classicBox: 'Prüfungsklassiker: Enantiomere haben identische physikalische Eigenschaften (außer optischer Drehung) und unterschiedliche Bioaktivität.',
        mnemonic: '2ⁿ Stereoisomere bei n unabhängigen Chiralitätszentren (ohne Meso-Ausnahme).',
        keyPoints: [
          'Mesoverbindungen sind trotz Stereozentren achiral (Spiegelebene).',
          'Polarität und H-Brücken-Fähigkeit bestimmen Löslichkeit und Siedepunkt.'
        ],
        flashcards: [
          { q: 'Worin unterscheiden sich Enantiomere in achiraler Umgebung?', a: 'In der Richtung der Drehung linear polarisierten Lichts.' }
        ]
      },
      {
        id: 'c-15',
        title: '3.15 Reaktionsmechanismen & Biomoleküle',
        diagramId: 'chem_hybrid',
        summary: 'SN1/SN2, E1/E2, elektrophile Addition, Ester-/Amidbindung und Aminosäuren/Zucker.',
        classicBox: 'Prüfungsklassiker: Peptidbindungen sind durch Mesomerie planar und hydrolysestabil.',
        mnemonic: 'SN2 = einstufig, Rückseitenangriff (Walden-Umkehr).',
        keyPoints: [
          'Zwitterionen-Verhalten von Aminosäuren hängt vom pH-Wert ab (isoelektrischer Punkt).',
          'Glycosidische und Phosphodiesterbindungen verknüpfen Kohlenhydrate bzw. Nukleotide.'
        ],
        flashcards: [
          { q: 'Was ist der isoelektrische Punkt einer Aminosäure?', a: 'Der pH-Wert, bei dem die Nettoladung null beträgt.' }
        ]
      }
    ]
  },
  {
    id: 'phys',
    title: 'Band 4: Physik',
    subtitle: 'Mechanik, Strömungslehre, Thermodynamik, E-Lehre, Schwingungen/Wellen, Optik, Quanten & Kernphysik',
    chapters: [
      {
        id: 'p-1',
        title: '4.1 Kinematik, Kräfte & Newtonsche Gesetze',
        diagramId: 'phys_hagen',
        summary: 'Gleichförmige und beschleunigte Bewegung, Freier Fall, Wurfparabel, Trägheit und Wechselwirkung.',
        classicBox: 'Prüfungsklassiker: Masse ist träge und schwer; Gewichtskraft F = m · g hängt vom Ortsfaktor ab.',
        mnemonic: 'F = m · a · Actio = Reactio.',
        keyPoints: [
          'Steigung im s-t-Diagramm = Geschwindigkeit; Fläche unter v-t-Diagramm = Weg.',
          'Horizontale und vertikale Bewegung lassen sich beim Wurf entkoppelt analysieren.'
        ],
        flashcards: [
          { q: 'Was gibt die Fläche unter dem v-t-Diagramm an?', a: 'Die zurückgelegte Strecke.' }
        ]
      },
      {
        id: 'p-2',
        title: '4.2 Arbeit, Energie, Leistung & Impuls',
        diagramId: 'phys_hagen',
        summary: 'Energieerhaltung, elastischer/unelastischer Stoß, Wirkungsgrad und Drehmoment.',
        classicBox: 'Prüfungsklassiker: Der Gesamtimpuls ist bei abgeschlossenen Systemen immer erhalten; kinetische Energie nur beim elastischen Stoß.',
        mnemonic: 'η = P_nutz / P_zu.',
        keyPoints: [
          'Hebelgesetz: F₁ · r₁ = F₂ · r₂.',
          'Bei seriellen Wirkungsgraden die Faktoren multiplizieren.'
        ],
        flashcards: [
          { q: 'Wann bleibt beim Stoß neben dem Impuls auch E_kin erhalten?', a: 'Beim elastischen Stoß.' }
        ]
      },
      {
        id: 'p-3',
        title: '4.3 Hydrostatik, Auftrieb & Druck',
        diagramId: 'phys_hagen',
        summary: 'Schweredruck, Pascalsches Prinzip, Auftriebskraft und Schwimmbedingungen.',
        classicBox: 'Prüfungsklassiker: Die Auftriebskraft entspricht der Gewichtskraft des verdrängten Fluids (Archimedes).',
        mnemonic: 'p = ρ · g · h.',
        keyPoints: [
          'Der Schweredruck hängt nicht von der Gefäßform ab, sondern von Tiefe und Dichte.',
          'Ein Körper schwimmt, wenn seine mittlere Dichte kleiner als die des Fluids ist.'
        ],
        flashcards: [
          { q: 'Wovon hängt die Auftriebskraft ab?', a: 'Von Fluiddichte, verdrängtem Volumen und Erdbeschleunigung.' }
        ]
      },
      {
        id: 'p-4',
        title: '4.4 Strömungslehre: Kontinuität, Bernoulli & Hagen-Poiseuille',
        diagramId: 'phys_hagen',
        summary: 'Volumenstrom, Engstellenbeschleunigung und extremer Strömungswiderstand bei Gefäßverengung.',
        classicBox: 'Prüfungsklassiker: Radius halbieren → Widerstand × 16 (bei konstantem Δp sinkt der Fluss auf 1/16).',
        mnemonic: 'R ~ 1 / r⁴ · A₁·v₁ = A₂·v₂.',
        keyPoints: [
          'In laminar strömenden Rohren dominiert die r⁴-Abhängigkeit.',
          'Höhere Viskosität η erhöht den Druckverlust proportional.'
        ],
        flashcards: [
          { q: 'Welcher Faktor ergibt (1/2)⁴?', a: '1/16.' }
        ]
      },
      {
        id: 'p-5',
        title: '4.5 Thermodynamik: Hauptsätze, Wärme & Gase',
        diagramId: 'phys_decay',
        summary: 'Temperaturskalen, Wärmekapazität, Phasenübergänge, ideales Gasgesetz und Entropie.',
        classicBox: 'Prüfungsklassiker: Beim Phasenübergang (z. B. Schmelzen/Sieden) bleibt die Temperatur trotz Wärmezufuhr konstant.',
        mnemonic: 'ΔQ = m · c · ΔT.',
        keyPoints: [
          '1. Hauptsatz: Energieerhaltung (ΔU = Q + W, Vorzeichenkonvention beachten).',
          '2. Hauptsatz: Wärme fließt nicht von selbst von kalt nach warm; Carnot-Wirkungsgrad begrenzt Maschinen.'
        ],
        flashcards: [
          { q: 'Wie groß ist ΔT in Kelvin bei einer Erwärmung um 15 °C?', a: '15 K.' }
        ]
      },
      {
        id: 'p-6',
        title: '4.6 Elektrostatik, Felder & Kondensatoren',
        diagramId: 'phys_optics',
        summary: 'Coulomb-Kraft, Feldstärke, Spannung, Kapazität sowie Serien- und Parallelschaltung.',
        classicBox: 'Prüfungsklassiker: Bei Kondensatoren gilt umgekehrte Logik zu Widerständen (parallel: C_ges = C₁ + C₂).',
        mnemonic: 'Q = C · U.',
        keyPoints: [
          'Ein Dielektrikum zwischen den Platten erhöht die Kapazität.',
          'Feldlinien stehen senkrecht auf Äquipotenzialflächen.'
        ],
        flashcards: [
          { q: 'Wie berechnen sich zwei gleiche Kondensatoren in Serie?', a: 'C_ges = C / 2.' }
        ]
      },
      {
        id: 'p-7',
        title: '4.7 Gleichstromkreise, Ohm & Kirchhoff',
        diagramId: 'phys_hagen',
        summary: 'Stromstärke, Spannung, Leistung, Innenwiderstand und Netzwerkanalyse.',
        classicBox: 'Prüfungsklassiker: In der Parallelschaltung ist der Gesamtwiderstand immer kleiner als der kleinste Einzelwiderstand.',
        mnemonic: 'U = R · I · P = U · I.',
        keyPoints: [
          'Knotenregel: Summe der zufließenden Ströme = Summe der abfließenden Ströme.',
          'Maschenregel: Summe der Spannungen in einer Schleife = 0.'
        ],
        flashcards: [
          { q: 'Was ist der Gesamtwiderstand zweier gleicher Widerstände parallel?', a: 'R / 2.' }
        ]
      },
      {
        id: 'p-8',
        title: '4.8 Magnetismus, Lorentzkraft & Induktion',
        diagramId: 'phys_optics',
        summary: 'Magnetfelder, Bewegungen geladener Teilchen, Lenzsche Regel, Selbstinduktion und Transformator.',
        classicBox: 'Prüfungsklassiker: Die Lorentzkraft steht senkrecht auf v und B und verrichtet keine Arbeit an der Bahngeschwindigkeit.',
        mnemonic: 'Lenz: Induktion wirkt ihrer Ursache entgegen.',
        keyPoints: [
          'Nur zeitliche Änderungen des magnetischen Flusses induzieren eine Spannung.',
          'Im idealen Transformator gilt U₁/U₂ = N₁/N₂.'
        ],
        flashcards: [
          { q: 'Welche Bahn beschreibt ein Ladungsträger senkrecht zu einem homogenen B-Feld?', a: 'Eine Kreisbahn.' }
        ]
      },
      {
        id: 'p-9',
        title: '4.9 Schwingungen, Resonanz & Schallwellen',
        diagramId: 'phys_decay',
        summary: 'Harmonische Oszillatoren, Eigenfrequenz, Dämpfung, stehende Wellen und Doppler-Effekt.',
        classicBox: 'Prüfungsklassiker: Bei Annäherung einer Schallquelle steigt die wahrgenommene Frequenz (Doppler-Effekt).',
        mnemonic: 'c = λ · f.',
        keyPoints: [
          'Ultraschall nutzt Reflexion an Impedanzsprüngen (Gewebegrenzen).',
          'Resonanzüberhöhung tritt nahe der Eigenfrequenz auf.'
        ],
        flashcards: [
          { q: 'Wie hängen Wellenlänge λ, Frequenz f und Ausbreitungsgeschwindigkeit c zusammen?', a: 'c = λ · f.' }
        ]
      },
      {
        id: 'p-10',
        title: '4.10 Geometrische Optik & Fehlsichtigkeit',
        diagramId: 'phys_optics',
        summary: 'Reflexion, Brechung, Totalreflexion, Linsengleichung, Lupe und Mikroskop.',
        classicBox: 'Prüfungsklassiker: Brechkraft D = 1/f in Dioptrien (f in Metern).',
        mnemonic: '1/f = 1/g + 1/b.',
        keyPoints: [
          'Kurzsichtigkeit (Myopie) wird mit Zerstreuungslinsen korrigiert.',
          'Weitsichtigkeit (Hyperopie) wird mit Sammellinsen korrigiert.'
        ],
        flashcards: [
          { q: 'Welche Linse korrigiert Kurzsichtigkeit?', a: 'Zerstreuungslinse (Konkavlinse).' }
        ]
      },
      {
        id: 'p-11',
        title: '4.11 Wellenoptik: Interferenz, Beugung & Polarisation',
        diagramId: 'phys_optics',
        summary: 'Gangunterschied, Doppelspalt, Gitter, Auflösungsgrenze und Polarisationsfilter.',
        classicBox: 'Prüfungsklassiker: Konstruktive Interferenz entsteht bei ganzzahligen Vielfachen von λ (Gangunterschied k·λ).',
        mnemonic: 'Δs = k · λ (konstruktiv) · (k + 0,5)·λ (destruktiv).',
        keyPoints: [
          'Kürzere Wellenlängen verbessern die optische Auflösung (z. B. Elektronenmikroskop).',
          'Ideale Polarisationsfilter halbieren unpolarisiertes Licht.'
        ],
        flashcards: [
          { q: 'Wann löschen sich zwei gleich amplitudige Wellen aus?', a: 'Bei destruktiver Interferenz (Phasenverschiebung π / ungerades Vielfaches von λ/2).' }
        ]
      },
      {
        id: 'p-12',
        title: '4.12 Quantenphysik & Photoeffekt',
        diagramId: 'phys_decay',
        summary: 'Photonenenergie, Austrittsarbeit, Grenzfrequenz und Welle-Teilchen-Dualismus.',
        classicBox: 'Prüfungsklassiker: Die maximale kinetische Energie der Photoelektronen hängt von der Frequenz ab, nicht von der Intensität.',
        mnemonic: 'E_Photon = h · f = h · c / λ.',
        keyPoints: [
          'Unterhalb der Grenzfrequenz findet kein Photoeffekt statt, egal wie hell das Licht ist.',
          'Höhere Intensität bei f > f_Grenz erhöht die Anzahl ausgelöster Elektronen.'
        ],
        flashcards: [
          { q: 'Wovon hängt die Energie eines einzelnen Photons ab?', a: 'Von seiner Frequenz (bzw. umgekehrt von der Wellenlänge).' }
        ]
      },
      {
        id: 'p-13',
        title: '4.13 Atomhülle, Spektren & Röntgenstrahlung',
        diagramId: 'phys_decay',
        summary: 'Energieniveaus, Emission/Absorption, Bremsstrahlung und charakteristische Röntgenlinien.',
        classicBox: 'Prüfungsklassiker: Charakteristische Röntgenstrahlung entsteht beim Auffüllen innerer Schalenlücken.',
        mnemonic: 'ΔE = h · f.',
        keyPoints: [
          'Linienspektren sind elementtypisch.',
          'Röntgenabsorption steigt stark mit der Ordnungszahl Z und der Schichtdicke.'
        ],
        flashcards: [
          { q: 'Was entsteht beim Übergang eines Elektrons auf ein niedrigeres Niveau?', a: 'Ein Photon mit Energie gleich der Niveaudifferenz.' }
        ]
      },
      {
        id: 'p-14',
        title: '4.14 Radioaktiver Zerfall & Halbwertszeit',
        diagramId: 'phys_decay',
        summary: 'α-, β⁻-, β⁺-Zerfall, Elektronenfang, γ-Strahlung, Aktivität und Zerfallsgesetz.',
        classicBox: 'Prüfungsklassiker: Nach n Halbwertszeiten bleibt (1/2)ⁿ der Ausgangsmenge.',
        mnemonic: 'β⁻: n → p + e⁻ + ν̄ (Z + 1, A gleich).',
        keyPoints: [
          'α-Strahlung hat hohe Ionisationsdichte, aber geringe Reichweite.',
          'γ-Strahlung ändert weder Kernladungszahl Z noch Massenzahl A.'
        ],
        flashcards: [
          { q: 'Wie viel bleibt nach 3 Halbwertszeiten übrig?', a: '12,5 % (1/8).' }
        ]
      },
      {
        id: 'p-15',
        title: '4.15 Strahlenbiologie, Dosimetrie & Bildgebung',
        diagramId: 'phys_decay',
        summary: 'Energiedosis, Äquivalentdosis, Abschirmung und physikalische Grundlagen in der Medizin.',
        classicBox: 'Prüfungsklassiker: Absorptions- und Streuprozesse bestimmen sowohl Kontrast als auch Strahlenbelastung.',
        mnemonic: 'Gray (J/kg) = Energiedosis · Sievert = biologisch gewichtete Dosis.',
        keyPoints: [
          'Schwächung exponentiell mit der Schichtdicke.',
          'MRT nutzt Kernspin und Magnetfelder ohne ionisierende Strahlung.'
        ],
        flashcards: [
          { q: 'Welche Einheit hat die Äquivalentdosis?', a: 'Sievert (Sv).' }
        ]
      }
    ]
  }
];
