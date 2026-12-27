// ============================================================================
// PULSNAT HYBRID-AUFGABEN-ENGINE, GENERATOREN & ANTI-REPEAT-SYSTEM
// ============================================================================

const SEEN_STORAGE_KEY = 'pulsnat_seen_question_ids_v1';

export function getSeenIds() {
  try {
    const arr = JSON.parse(localStorage.getItem(SEEN_STORAGE_KEY) || '[]');
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function markQuestionSeen(id) {
  if (!id || id.startsWith('gen-')) return;
  try {
    const seen = getSeenIds();
    seen.add(id);
    localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(Array.from(seen).slice(-500)));
  } catch {}
}

export function resetSeenQuestions() {
  try { localStorage.removeItem(SEEN_STORAGE_KEY); } catch {}
}

function randChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildUniqueOptions(correctVal, candidateVals, formatter) {
  const correctStr = formatter(correctVal);
  const seen = new Set([correctStr]);
  const list = [correctStr];
  for (const cand of candidateVals) {
    if (Number.isNaN(cand) || !Number.isFinite(cand)) continue;
    const f = formatter(cand);
    if (!seen.has(f)) {
      seen.add(f);
      list.push(f);
    }
    if (list.length === 5) break;
  }
  let step = 1;
  while (list.length < 5) {
    const f = formatter(correctVal + step * 3);
    if (!seen.has(f)) {
      seen.add(f);
      list.push(f);
    }
    step++;
  }
  const shuffled = shuffle(list);
  return { options: shuffled, correctIndex: shuffled.indexOf(correctStr) };
}

// ============================================================================
// 1. GENERATOR: ARITHMETISCHES PROBLEMLÖSEN (6 Aufgabentypen, unendlich neu)
// ============================================================================
export function generateArithQuestion(seed = Date.now()) {
  const type = Math.floor(Math.random() * 6);
  const uid = `gen-arith-${seed}-${Math.random().toString(36).slice(2, 6)}`;

  if (type === 0) {
    // Bruch-Kürzen ohne Taschenrechner
    const a = randChoice([12, 15, 18, 24, 27, 36, 42, 48]);
    const b = randChoice([15, 20, 25, 35, 45]);
    const c = randChoice([3, 4, 6, 9, 12]);
    const d = randChoice([5, 15, 25]);
    const num = a * b;
    const den = c * d;
    if (num % den === 0) {
      const res = num / den;
      const { options, correctIndex } = buildUniqueOptions(res, [res + 2, Math.max(1, res - 2), res * 2, res + 4], (x) => `${x}`);
      return {
        id: uid, subtest: 'arith', subject: 'Arithmetik', topic: 'Brüche kürzen', difficulty: 'Mittel',
        stem: `Berechne ohne Taschenrechner: (${a} · ${b}) / (${c} · ${d})`,
        options, correctIndex,
        optionExplanations: options.map((o, i) => i === correctIndex ? `Richtig: Durch Kürzen erhält man exakt ${res}.` : `Falsch: Das exakte Ergebnis ist ${res}.`),
        solutionSteps: `Zähler und Nenner vor dem Multiplizieren kürzen: (${a} · ${b}) / (${c} · ${d}) = ${num} / ${den} = ${res}.`
      };
    }
  }

  if (type === 1) {
    // Doppelte Prozentänderung (Klassiker-Falle!)
    const start = randChoice([100, 200, 400, 500, 800]);
    const up = randChoice([10, 20, 25, 50]);
    const down = randChoice([10, 20, 25]);
    const afterUp = start * (1 + up / 100);
    const finalVal = Math.round(afterUp * (1 - down / 100));
    const trapVal = Math.round(start * (1 + (up - down) / 100));
    const { options, correctIndex } = buildUniqueOptions(finalVal, [trapVal, finalVal + 10, finalVal - 10, afterUp], (x) => `${x} €`);
    return {
      id: uid, subtest: 'arith', subject: 'Arithmetik', topic: 'Prozentketten', difficulty: 'Mittel',
      stem: `Ein medizinisches Gerät kostet ${start} €. Der Preis steigt erst um ${up} % und wird danach um ${down} % gesenkt. Neuer Preis?`,
      options, correctIndex,
      optionExplanations: options.map((o, i) => i === correctIndex ? `Richtig: ${start} · ${(1 + up / 100).toFixed(2)} = ${afterUp} €; minus ${down} % = ${finalVal} €.` : `Falsch: Prozentänderungen beziehen sich immer auf den neuen Grundwert (Ergebnis: ${finalVal} €).`),
      solutionSteps: `1) +${up} %: ${start} → ${afterUp} €. 2) -${down} % von ${afterUp} € = ${finalVal} €.`
    };
  }

  if (type === 2) {
    // Verhältnisse teilen
    const r1 = randChoice([2, 3, 4]);
    const r2 = randChoice([3, 5, 7]);
    const r3 = randChoice([1, 2, 4]);
    const sumR = r1 + r2 + r3;
    const mult = randChoice([10, 15, 20, 25, 30]);
    const total = sumR * mult;
    const target = r2 * mult;
    const { options, correctIndex } = buildUniqueOptions(target, [r1 * mult, r3 * mult, target + mult, total / 3], (x) => `${Math.round(x)} mL`);
    return {
      id: uid, subtest: 'arith', subject: 'Arithmetik', topic: 'Verhältnisse', difficulty: 'Mittel',
      stem: `Eine Pufferlösung (${total} mL) besteht aus den Komponenten A, B und C im Verhältnis ${r1} : ${r2} : ${r3}. Wie viel mL entfallen auf Komponente B?`,
      options, correctIndex,
      optionExplanations: options.map((o, i) => i === correctIndex ? `Richtig: ${sumR} Teile = ${total} mL → 1 Teil = ${mult} mL → B = ${r2} · ${mult} = ${target} mL.` : `Falsch: Richtiger Anteil für B ist ${target} mL.`),
      solutionSteps: `Gesamtteile: ${r1}+${r2}+${r3} = ${sumR}. 1 Teil = ${total}/${sumR} = ${mult} mL. Komponente B = ${r2} · ${mult} = ${target} mL.`
    };
  }

  if (type === 3) {
    // Gegenwahrscheinlichkeit
    const missPct = randChoice([10, 20, 25, 30, 40]);
    const miss = missPct / 100;
    const pAtLeastOne = Math.round((1 - miss * miss) * 100);
    const { options, correctIndex } = buildUniqueOptions(pAtLeastOne, [100 - missPct, 100 - 2 * missPct, pAtLeastOne - 4, Math.min(99, pAtLeastOne + 3)], (x) => `${x} %`);
    return {
      id: uid, subtest: 'arith', subject: 'Arithmetik', topic: 'Wahrscheinlichkeit', difficulty: 'Schwer',
      stem: `Zwei unabhängige Labortests übersehen einen Erreger jeweils mit einer Wahrscheinlichkeit von ${missPct} %. Mit welcher Wahrscheinlichkeit erkennt mindestens einer der beiden Tests den Erreger?`,
      options, correctIndex,
      optionExplanations: options.map((o, i) => i === correctIndex ? `Richtig: 1 - (${miss} · ${miss}) = ${pAtLeastOne} %.` : `Falsch: Über die Gegenwahrscheinlichkeit ergibt sich ${pAtLeastOne} %.`),
      solutionSteps: `P(beide übersehen) = ${miss} · ${miss} = ${(miss * miss).toFixed(2)}. P(mind. 1 erkennt) = 1 - ${(miss * miss).toFixed(2)} = ${pAtLeastOne} %.`
    };
  }

  if (type === 4) {
    // Zahlenreihe / Musterlogik
    const start = randChoice([3, 4, 5, 7, 9]);
    const add = randChoice([2, 3, 4, 5]);
    const seq = [start];
    for (let i = 1; i <= 5; i++) seq.push(seq[i - 1] + add * i);
    const nextVal = seq[5] + add * 6;
    const { options, correctIndex } = buildUniqueOptions(nextVal, [nextVal - add, nextVal + add, seq[5] + add * 5, nextVal + 2], (x) => `${x}`);
    return {
      id: uid, subtest: 'arith', subject: 'Arithmetik', topic: 'Zahlenreihen', difficulty: 'Mittel',
      stem: `Welche Zahl setzt die Reihe logisch fort? ${seq.join(' – ')} – ?`,
      options, correctIndex,
      optionExplanations: options.map((o, i) => i === correctIndex ? `Richtig: Die Differenzen steigen jeweils um +${add} (nächster Schritt: +${add * 6} → ${nextVal}).` : `Falsch: Die richtige Fortsetzung ist ${nextVal}.`),
      solutionSteps: `Differenzen: +${add}, +${add * 2}, +${add * 3}, +${add * 4}, +${add * 5} → als Nächstes +${add * 6}: ${seq[5]} + ${add * 6} = ${nextVal}.`
    };
  }

  // Typ 5: Schnelles Kopfrechnen / Prozentwert
  const base = randChoice([120, 160, 240, 320, 480, 640]);
  const pct = randChoice([12.5, 15, 25, 37.5]);
  const val = (base * pct) / 100;
  const { options, correctIndex } = buildUniqueOptions(val, [val + 12, Math.max(4, val - 12), base - val, val * 2], (x) => `${x}`);
  return {
    id: uid, subtest: 'arith', subject: 'Arithmetik', topic: 'Kopfrechnen', difficulty: 'Leicht',
    stem: `Berechne im Kopf: Wie viel sind ${String(pct).replace('.', ',')} % von ${base}?`,
    options, correctIndex,
    optionExplanations: options.map((o, i) => i === correctIndex ? `Richtig: ${pct} % von ${base} sind exakt ${val}.` : `Falsch: Das richtige Ergebnis lautet ${val}.`),
    solutionSteps: `Ankerwert nutzen (z. B. 12,5 % = 1/8, 25 % = 1/4): ${base} · ${pct}/100 = ${val}.`
  };
}

// ============================================================================
// 2. GENERATOR: QUANTITATIVE & FORMALE PROBLEME (6 Medizin-Rechentypen)
// ============================================================================
export function generateQuantiQuestion(seed = Date.now()) {
  const type = Math.floor(Math.random() * 6);
  const uid = `gen-quanti-${seed}-${Math.random().toString(36).slice(2, 6)}`;

  if (type === 0) {
    // Verdünnung c1*V1 = c2*V2
    const c1 = randChoice([20, 30, 40, 60, 80]);
    const v1 = randChoice([10, 15, 20, 25, 30]);
    const factor = randChoice([2, 4, 5]);
    const c2 = c1 / factor;
    const v2 = v1 * factor;
    const add = v2 - v1;
    const { options, correctIndex } = buildUniqueOptions(add, [v2, add + 10, Math.max(5, add - 5), add + v1], (x) => `${x} mL`);
    return {
      id: uid, subtest: 'quanti', subject: 'Quanti', topic: 'Verdünnungsreihe', difficulty: 'Mittel',
      stem: `Im Labor stehen ${v1} mL einer ${c1}%igen Stammlösung bereit. Wie viel mL destilliertes Wasser müssen hinzugefügt werden, um eine ${c2}%ige Lösung zu erhalten?`,
      options, correctIndex,
      optionExplanations: options.map((o, i) => i === correctIndex ? `Richtig: V2 = (${c1}·${v1})/${c2} = ${v2} mL. Zugabe = ${v2} - ${v1} = ${add} mL.` : `Falsch: Achtung – gefragt ist die Wasserzugabe (${add} mL), nicht das Endvolumen (${v2} mL).`),
      solutionSteps: `c1·V1 = c2·V2 → V2 = ${v2} mL. Da ${v1} mL bereits vorhanden sind: ${v2} - ${v1} = ${add} mL Wasser.`
    };
  }

  if (type === 1) {
    // Gewichtsbezogene Dosierung
    const kg = randChoice([50, 60, 70, 80, 90]);
    const dose = randChoice([2, 3, 4, 5, 6]);
    const perTab = randChoice([50, 100, 150]);
    const totalMg = kg * dose;
    const tabs = totalMg / perTab;
    const fmt = (x) => `${Number(x.toFixed(1)).toString().replace('.', ',')} Tabletten`;
    const { options, correctIndex } = buildUniqueOptions(tabs, [tabs + 1, tabs + 0.5, Math.max(0.5, tabs - 0.5), tabs * 2], fmt);
    return {
      id: uid, subtest: 'quanti', subject: 'Quanti', topic: 'Dosierung', difficulty: 'Leicht',
      stem: `Ein Patient (${kg} kg) benötigt eine Einzeldosis von ${dose} mg/kg Körpergewicht. Eine Tablette enthält ${perTab} mg Wirkstoff. Wie viele Tabletten werden verabreicht?`,
      options, correctIndex,
      optionExplanations: options.map((o, i) => i === correctIndex ? `Richtig: ${kg} · ${dose} = ${totalMg} mg; ${totalMg} / ${perTab} = ${fmt(tabs)}.` : `Falsch: Benötigt werden ${fmt(tabs)}.`),
      solutionSteps: `Gesamtbedarf = ${kg} kg · ${dose} mg/kg = ${totalMg} mg. Anzahl = ${totalMg} / ${perTab} = ${fmt(tabs)}.`
    };
  }

  if (type === 2) {
    // Halbwertszeit
    const tHalf = randChoice([2, 3, 4, 6, 8]);
    const steps = randChoice([2, 3, 4]);
    const totalH = tHalf * steps;
    const endVal = randChoice([15, 20, 25, 30, 40, 50]);
    const startVal = endVal * Math.pow(2, steps);
    const { options, correctIndex } = buildUniqueOptions(endVal, [endVal * 2, endVal / 2, startVal / steps, endVal + 15], (x) => `${x} mg`);
    return {
      id: uid, subtest: 'quanti', subject: 'Quanti', topic: 'Halbwertszeit', difficulty: 'Mittel',
      stem: `Ein Pharmakon (${startVal} mg) wird mit einer konstanten Halbwertszeit von ${tHalf} Stunden eliminiert. Wie viel mg sind nach ${totalH} Stunden noch im Organismus vorhanden?`,
      options, correctIndex,
      optionExplanations: options.map((o, i) => i === correctIndex ? `Richtig: ${totalH} / ${tHalf} = ${steps} Halbwertszeiten → ${startVal} / 2^${steps} = ${endVal} mg.` : `Falsch: Nach ${steps} Halbwertszeiten verbleiben exakt ${endVal} mg.`),
      solutionSteps: `Anzahl HWZ n = ${totalH} / ${tHalf} = ${steps}. Restmenge = ${startVal} · (1/2)^${steps} = ${endVal} mg.`
    };
  }

  if (type === 3) {
    // Infusionsrate (ug/kg/min -> mg/h)
    const kg = randChoice([60, 70, 80, 90, 100]);
    const ugPerKgMin = randChoice([2, 5, 10]);
    const ugPerMin = kg * ugPerKgMin;
    const mgPerHour = (ugPerMin * 60) / 1000;
    const fmt = (x) => `${Number(x.toFixed(1)).toString().replace('.', ',')} mg/h`;
    const { options, correctIndex } = buildUniqueOptions(mgPerHour, [mgPerHour * 10, mgPerHour / 10, ugPerMin / 10, mgPerHour + 6], fmt);
    return {
      id: uid, subtest: 'quanti', subject: 'Quanti', topic: 'Infusionsrate & Einheiten', difficulty: 'Schwer',
      stem: `Über einen Perfusor erhält ein Patient (${kg} kg) kontinuierlich ${ugPerKgMin} µg/(kg·min) eines Katecholamins. Wie hoch ist die zugeführte Menge in mg pro Stunde?`,
      options, correctIndex,
      optionExplanations: options.map((o, i) => i === correctIndex ? `Richtig: ${ugPerMin} µg/min · 60 = ${ugPerMin * 60} µg/h = ${fmt(mgPerHour)}.` : `Falsch: Einheiten-Faktor (1 mg = 1.000 µg, 1 h = 60 min) ergibt ${fmt(mgPerHour)}.`),
      solutionSteps: `${kg} · ${ugPerKgMin} = ${ugPerMin} µg/min. Mal 60 min = ${ugPerMin * 60} µg/h. Durch 1.000 = ${fmt(mgPerHour)}.`
    };
  }

  if (type === 4) {
    // pH-Verdünnung
    const phStart = randChoice([1, 2, 3]);
    const exp = randChoice([1, 2, 3]);
    const factor = Math.pow(10, exp);
    const phEnd = phStart + exp;
    const { options, correctIndex } = buildUniqueOptions(phEnd, [phStart - exp, phEnd + 1, phStart * exp, phEnd + 2], (x) => `pH ${Math.max(0, x)}`);
    return {
      id: uid, subtest: 'quanti', subject: 'Quanti', topic: 'pH-Wert', difficulty: 'Mittel',
      stem: `Eine starke Säure mit pH ${phStart} wird mit reinem Wasser um den Faktor ${factor.toLocaleString('de-DE')} verdünnt. Welcher pH-Wert stellt sich näherungsweise ein?`,
      options, correctIndex,
      optionExplanations: options.map((o, i) => i === correctIndex ? `Richtig: Faktor 10^${exp} erhöht den pH-Wert einer starken Säure um +${exp} auf pH ${phEnd}.` : `Falsch: Pro Zehnerpotenz Verdünnung steigt der pH um +1 (Ergebnis: pH ${phEnd}).`),
      solutionSteps: `${factor} = 10^${exp}. Da pH = -log10([H+]), steigt der pH um ${exp}: ${phStart} + ${exp} = pH ${phEnd}.`
    };
  }

  // Typ 5: Mischungskreuz
  const c1 = randChoice([10, 20, 30]);
  const c2 = randChoice([60, 70, 80]);
  const target = (c1 + c2) / 2 + randChoice([-10, 0, 10]);
  const part1 = Math.abs(c2 - target);
  const part2 = Math.abs(target - c1);
  const gcd = (x, y) => (y === 0 ? x : gcd(y, x % y));
  const g = gcd(part1, part2);
  const r1 = part1 / g;
  const r2 = part2 / g;
  const correctStr = `${r1} : ${r2}`;
  const wrongPool = [`${r2} : ${r1}`, `${r1 + 1} : ${r2}`, `${r1} : ${r2 + 2}`, `${r1 + 2} : ${r2 + 1}`, `1 : ${r1 + r2}`];
  const uniqueOpts = [correctStr];
  for (const w of wrongPool) {
    if (!uniqueOpts.includes(w)) uniqueOpts.push(w);
    if (uniqueOpts.length === 5) break;
  }
  const shuffled = shuffle(uniqueOpts);
  return {
    id: uid, subtest: 'quanti', subject: 'Quanti', topic: 'Mischungskreuz', difficulty: 'Schwer',
    stem: `In welchem Volumenverhältnis (V1 : V2) müssen eine ${c1}%ige Lösung (V1) und eine ${c2}%ige Lösung (V2) gemischt werden, um eine ${target}%ige Lösung zu erhalten?`,
    options: shuffled, correctIndex: shuffled.indexOf(correctStr),
    optionExplanations: shuffled.map((o) => o === correctStr ? `Richtig: |${c2}-${target}| : |${target}-${c1}| = ${part1} : ${part2} = ${correctStr}.` : `Falsch: Korrektes Mischungskreuz-Verhältnis ist ${correctStr}.`),
    solutionSteps: `Mischungskreuz: V1 : V2 = |${c2} - ${target}| : |${target} - ${c1}| = ${part1} : ${part2}, gekürzt: ${correctStr}.`
  };
}

// ============================================================================
// 3. GENERATOR: FAKTEN LERNEN (Bis zu 20 realistische Patienten in 5 Clustern)
// ============================================================================
const LAST_NAMES = [
  'Brenner', 'Brunner', 'Kaya', 'Keller', 'Köhler', 'Richter', 'Reiter', 'Vogel', 'Voigt',
  'Seidel', 'Seifert', 'Krüger', 'Krause', 'Lindner', 'Lorenz', 'Moser', 'Maier', 'Novak',
  'Peters', 'Pfeiffer', 'Schubert', 'Schuster', 'Wagner', 'Weber', 'Ziegler'
];
const JOBS = [
  'Architektin', 'Pilot', 'Bäcker', 'Juristin', 'Tischler', 'Apothekerin', 'Geiger', 'Köchin',
  'Optiker', 'Journalistin', 'Florist', 'Pilotin', 'Chemiker', 'Lehrerin', 'Elektriker',
  'Biologin', 'Maler', 'Richterin', 'Uhrmacher', 'Grafikerin'
];
const DIAG_CLUSTERS = [
  { diag: 'Arterielle Hypertonie', group: 'Herz-Kreislauf' },
  { diag: 'Migräne mit Aura', group: 'Neurologie' },
  { diag: 'Diabetes mellitus Typ 2', group: 'Stoffwechsel' },
  { diag: 'Asthma bronchiale', group: 'Atemwege' },
  { diag: 'Hypothyreose', group: 'Endokrinologie' }
];
const TRAITS = [
  'trägt rote Brille', 'Linkshänder', 'hat Zwillingsschwester', 'reist nach Japan',
  'spielt Schach', 'besitzt Labrador', 'spricht Französisch', 'läuft Marathon',
  'mag keinen Kaffee', 'sammelt Vinyl', 'fährt Rennrad', 'kocht vegan',
  'spielt Klavier', 'hat Höhenangst', 'imkert im Garten', 'taucht im Urlaub',
  'malt Aquarelle', 'liest Krimis', 'backt Sauerteig', 'fährt Motorrad'
];

export function generateFaktenBatch(count = 15) {
  const names = shuffle(LAST_NAMES).slice(0, count);
  const jobs = shuffle(JOBS).slice(0, count);
  const traits = shuffle(TRAITS).slice(0, count);
  const perCluster = Math.ceil(count / DIAG_CLUSTERS.length);
  return Array.from({ length: count }, (_, i) => {
    const cluster = DIAG_CLUSTERS[Math.min(DIAG_CLUSTERS.length - 1, Math.floor(i / perCluster))];
    const prefix = i % 2 === 0 ? 'Frau' : 'Herr';
    return {
      id: `pat-${i}`,
      name: `${prefix} ${names[i]}`,
      age: 22 + ((i * 7 + Math.floor(Math.random() * 5)) % 56),
      job: jobs[i],
      diag: cluster.diag,
      group: cluster.group,
      trait: traits[i]
    };
  });
}

export function generateFaktenQuestions(profiles) {
  const allDiags = DIAG_CLUSTERS.map((d) => d.diag);
  return shuffle(profiles).slice(0, Math.min(20, profiles.length)).map((p, idx) => {
    const mode = idx % 3;
    if (mode === 0) {
      const opts = shuffle(allDiags);
      return {
        id: `gen-fk-${Date.now()}-${idx}`, subtest: 'fakten', subject: 'Fakten lernen', topic: 'Diagnose-Abruf',
        stem: `Welche Diagnose hat ${p.name} (${p.age} J., ${p.job})?`,
        options: opts, correctIndex: opts.indexOf(p.diag),
        optionExplanations: opts.map((o) => o === p.diag ? `Richtig: ${p.name} hat ${p.diag}.` : `Falsch: Korrekt ist ${p.diag}.`),
        solutionSteps: `Steckbrief: ${p.name} (${p.age} J., ${p.job}, ${p.trait}) → ${p.diag}.`
      };
    }
    if (mode === 1) {
      const distractors = shuffle(profiles.filter((x) => x.id !== p.id).map((x) => x.job)).slice(0, 4);
      const opts = shuffle([p.job, ...distractors]);
      return {
        id: `gen-fk-${Date.now()}-${idx}`, subtest: 'fakten', subject: 'Fakten lernen', topic: 'Beruf-Abruf',
        stem: `Welchen Beruf übt die Person mit „${p.trait}“ (${p.diag}) aus?`,
        options: opts, correctIndex: opts.indexOf(p.job),
        optionExplanations: opts.map((o) => o === p.job ? `Richtig: ${p.name} ist ${p.job}.` : `Falsch: Gesucht war ${p.job}.`),
        solutionSteps: `Steckbrief: ${p.name} (${p.trait}) → ${p.job}.`
      };
    }
    const distractors = shuffle(profiles.filter((x) => x.id !== p.id).map((x) => x.name)).slice(0, 4);
    const opts = shuffle([p.name, ...distractors]);
    return {
      id: `gen-fk-${Date.now()}-${idx}`, subtest: 'fakten', subject: 'Fakten lernen', topic: 'Name-Abruf',
      stem: `Wie heißt die Person (${p.age} J., ${p.job}) mit der Diagnose ${p.diag}?`,
      options: opts, correctIndex: opts.indexOf(p.name),
      optionExplanations: opts.map((o) => o === p.name ? `Richtig: ${p.name}.` : `Falsch: Gesucht war ${p.name}.`),
      solutionSteps: `Steckbrief: ${p.name} (${p.age} J., ${p.job}, ${p.diag}).`
    };
  });
}

// ============================================================================
// 4. GENERATOR: DIAGRAMME & TABELLEN (Dynamische klinische Studien)
// ============================================================================
export function generateDiagramQuestion(seed = Date.now()) {
  const uid = `gen-dia-${seed}-${Math.random().toString(36).slice(2, 6)}`;
  const kind = Math.floor(Math.random() * 2);

  if (kind === 0) {
    const startA = randChoice([140, 150, 160]);
    const dropA = randChoice([2, 4, 5]);
    const dropB = randChoice([10, 12, 15]);
    const data = ['Woche 0', 'Woche 4', 'Woche 8', 'Woche 12'].map((label, i) => ({
      label, a: startA - i * dropA, b: startA - i * dropB
    }));
    const diffEnd = data[3].a - data[3].b;
    const trueStmt = `In Woche 12 liegt die Verum-Gruppe exakt ${diffEnd} mmHg unter der Placebo-Gruppe.`;
    const opts = shuffle([
      trueStmt,
      `Die Placebo-Gruppe steigt von Woche 0 auf Woche 12 kontinuierlich an.`,
      `Die Gesamtsenkung in der Verum-Gruppe beträgt exakt ${dropB * 2} mmHg.`,
      `Aus dem Diagramm lässt sich direkt ablesen, dass 500 Patienten teilnahmen.`,
      `In Woche 8 liegt der systolische Wert unter Verum höher als unter Placebo.`
    ]);
    return {
      id: uid, subtest: 'dia', subject: 'Diagramme & Tabellen', topic: 'Klinische Studie', difficulty: 'Mittel',
      chartMeta: { title: 'Systolischer Blutdruck (mmHg)', unit: 'mmHg', seriesAName: 'Placebo', seriesBName: 'Verum', data },
      stem: 'Welche Aussage lässt sich zweifelsfrei aus dem Diagramm ableiten?',
      options: opts, correctIndex: opts.indexOf(trueStmt),
      optionExplanations: opts.map((o) => o === trueStmt ? `Richtig: Woche 12 zeigt ${data[3].a} vs. ${data[3].b} mmHg (Differenz: ${diffEnd} mmHg).` : 'Falsch: Nicht durch die Grafik belegt oder rechnerisch fehlerhaft.'),
      solutionSteps: `Woche 12 ablesen: Placebo = ${data[3].a} mmHg, Verum = ${data[3].b} mmHg → Differenz = ${diffEnd} mmHg.`
    };
  }

  const startVal = randChoice([20, 40, 50]);
  const pp = randChoice([10, 20]);
  const endVal = startVal + pp;
  const rel = Math.round((pp / startVal) * 100);
  const data = [
    { label: '2022', a: startVal, b: startVal + 5 },
    { label: '2023', a: startVal + Math.round(pp * 0.3), b: startVal + 8 },
    { label: '2024', a: startVal + Math.round(pp * 0.7), b: startVal + 11 },
    { label: '2025', a: endVal, b: startVal + 14 }
  ];
  const trueStmt = `In Gruppe A stieg die Quote um ${pp} Prozentpunkte (relative Steigerung: +${rel} %).`;
  const opts = shuffle([
    trueStmt,
    `In Gruppe A stieg die Quote um ${rel} Prozentpunkte (+${pp} % relativ).`,
    `Die absolute Zahl der Geimpften in Gruppe A verdreifachte sich bis 2025.`,
    `In Gruppe B fiel die Quote im Jahr 2024 ab.`,
    `2025 lag Gruppe A exakt 20 Prozentpunkte über Gruppe B.`
  ]);
  return {
    id: uid, subtest: 'dia', subject: 'Diagramme & Tabellen', topic: 'Prozentpunkte vs. Relativ', difficulty: 'Schwer',
    chartMeta: { title: 'Teilnahmequote (%) im Vergleich', unit: '%', seriesAName: 'Gruppe A', seriesBName: 'Gruppe B', data },
    stem: 'Welche Auswertung zum Anstieg in Gruppe A (2022 bis 2025) ist korrekt?',
    options: opts, correctIndex: opts.indexOf(trueStmt),
    optionExplanations: opts.map((o) => o === trueStmt ? `Richtig: ${endVal} - ${startVal} = ${pp} PP; ${pp}/${startVal} = +${rel} % relativ.` : 'Falsch: Prozentpunkte und relative Änderung nicht verwechseln.'),
    solutionSteps: `Absolute Differenz = ${pp} Prozentpunkte. Relative Änderung = ${pp} / ${startVal} = +${rel} %.`
  };
}

// ============================================================================
// 5. KURATIERTER POOL: NATURWISSENSCHAFTEN, MEDNAT, TEXTVERSTÄNDNIS & PROFI-MODUS
// ============================================================================
export const CURATED_QUESTIONS = [
  // --- NATURWISSENSCHAFTLICHE KENNTNISSE (BIO, CHEMIE, PHYSIK) ---
  {
    id: 'nat-bio-1', subtest: 'nat', subject: 'Biologie', topic: 'Zellbiologie & Osmose', difficulty: 'Mittel',
    stem: 'Erythrozyten werden in eine 3%ige NaCl-Lösung (stark hyperton gegenüber 0,9 % Blutplasma) gegeben. Welcher Effekt tritt ein?',
    options: [
      'Wasser strömt in die Zellen ein, bis sie platzen (Hämolyse).',
      'Wasser strömt passiv aus den Zellen heraus; sie schrumpfen (Stechapfelform).',
      'Na+-Ionen diffundieren ungehindert durch die Phospholipidschicht und gleichen den Druck aus.',
      'Die Na+/K+-ATPase kehrt ihre Richtung um und pumpt Wasser aktiv in die Zelle.',
      'Es geschieht nichts, da Erythrozyten keinen Zellkern besitzen.'
    ],
    correctIndex: 1,
    optionExplanations: [
      'Falsch: Hämolyse tritt in hypotoner Lösung (z. B. destilliertes Wasser) auf.',
      'Richtig: Wasser wandert osmotisch zur höheren Teilchenkonzentration (außen) → Zelle schrumpft.',
      'Falsch: Geladene Ionen können die hydrophobe Lipiddoppelschicht nicht frei passieren.',
      'Falsch: Die ATPase transportiert Ionen, kein Wasser.',
      'Falsch: Osmose hängt von der Semipermeabilität der Membran ab, nicht vom Zellkern.'
    ],
    solutionSteps: 'Hyperton außen = mehr gelöste Teilchen außen → Wasser folgt dem Salz nach außen → Erythrozyten schrumpfen.'
  },
  {
    id: 'nat-bio-2', subtest: 'nat', subject: 'Biologie', topic: 'Genetik & Proteinbiosynthese', difficulty: 'Schwer',
    stem: 'Welche Aussage zur Translation an den Ribosomen von Eukaryoten trifft zu?',
    options: [
      'Die mRNA wird am Ribosom in 3′-zu-5′-Richtung abgelesen.',
      'Das Startcodon AUG codiert bei Eukaryoten für die Aminosäure Methionin.',
      'Introns werden erst nach der Translation aus dem fertigen Protein herausgeschnitten.',
      'Die Translation findet ausschließlich im Zellkern statt.',
      'Ein Codon besteht aus vier aufeinanderfolgenden Basen der tRNA.'
    ],
    correctIndex: 1,
    optionExplanations: [
      'Falsch: Ableserichtung der mRNA ist immer 5′ → 3′.',
      'Richtig: AUG ist das Startcodon und codiert für Methionin.',
      'Falsch: Spleißen (Entfernen der Introns) findet vor der Translation im Zellkern an der prä-mRNA statt.',
      'Falsch: Translation findet im Zytoplasma (bzw. am rER) statt.',
      'Falsch: Ein Codon besteht aus genau drei Basen (Triplett) auf der mRNA.'
    ],
    solutionSteps: 'Merksatz: Transkription + Spleißen im Kern, Translation (5′→3′, Startcodon AUG = Met) an Ribosomen im Zytoplasma.'
  },
  {
    id: 'nat-bio-3', subtest: 'nat', subject: 'Biologie', topic: 'Neurobiologie', difficulty: 'Schwer', isHard: true,
    stem: 'Während der Depolarisationsphase eines neuronalen Aktionspotenzials geschieht maßgeblich Folgendes:',
    options: [
      'Spannungsgesteuerte K+-Kanäle öffnen sich blitzartig, sodass K+ einströmt.',
      'Spannungsgesteuerte Na+-Kanäle öffnen sich, sodass Na+ entlang seines elektrochemischen Gradienten in die Zelle einströmt.',
      'Die Na+/K+-ATPase schaltet sich ab, wodurch Cl- aus der Zelle strömt.',
      'Ca2+-Ionen strömen aus dem Zellkern in den synaptischen Spalt.',
      'Das Membranpotenzial fällt von -70 mV auf -90 mV ab.'
    ],
    correctIndex: 1,
    optionExplanations: [
      'Falsch: K+ strömt während der Repolarisation AUS der Zelle.',
      'Richtig: Überschreiten des Schwellenwerts öffnet spannungsabhängige Na+-Kanäle → schneller Na+-Einstrom.',
      'Falsch: Cl--Einstrom führt zur Hyperpolarisation (IPSP).',
      'Falsch: Ca2+ strömt an der Präsynapse von außen ein, nicht aus dem Zellkern.',
      'Falsch: -70 mV auf -90 mV wäre eine Hyperpolarisation.'
    ],
    solutionSteps: 'Depolarisation = Na+-Einstrom (innen wird positiv bis ca. +30 mV). Repolarisation = K+-Ausstrom.'
  },
  {
    id: 'nat-bio-4', subtest: 'nat', subject: 'Biologie', topic: 'Immunologie', difficulty: 'Mittel',
    stem: 'Worin liegt der wesentliche Unterschied zwischen einer aktiven und einer passiven Schutzimpfung?',
    options: [
      'Bei der aktiven Impfung werden fertige Antikörper gespritzt, die sofort und lebenslang schützen.',
      'Bei der passiven Impfung bildet das eigene Immunsystem Gedächtniszellen gegen abgeschwächte Erreger.',
      'Bei der aktiven Impfung werden Antigene verabreicht, sodass der Körper selbst Antikörper und Gedächtniszellen bildet.',
      'Die passive Impfung wirkt erst nach 2–3 Wochen, hält dafür aber Jahrzehnte an.',
      'Beide Verfahren wirken ausschließlich über unspezifische Makrophagen.'
    ],
    correctIndex: 2,
    optionExplanations: [
      'Falsch: Fertige Antikörper = passive Impfung (wirkt sofort, aber nur kurz).',
      'Falsch: Das beschreibt die aktive Impfung.',
      'Richtig: Aktive Immunisierung nutzt Antigene → eigener Aufbau von Antikörpern & Gedächtniszellen.',
      'Falsch: Genau umgekehrt.',
      'Falsch: Impfungen zielen auf das spezifische (adaptive) Immunsystem ab.'
    ],
    solutionSteps: 'Aktiv = Antigen → eigener Schutz + Gedächtniszellen (langfristig). Passiv = fertige Antikörper (Sofortschutz, kurz).'
  },
  {
    id: 'nat-bio-5', subtest: 'nat', subject: 'Biologie', topic: 'Zellatmung & Stoffwechsel', difficulty: 'Schwer', isHard: true,
    stem: 'In welchem Zellkompartiment laufen Citratzyklus und Atmungskette (oxidative Phosphorylierung) bei Eukaryoten ab?',
    options: [
      'Beide im Zytoplasma',
      'Citratzyklus im Zytoplasma, Atmungskette an der äußeren Zellmembran',
      'Citratzyklus in der Mitochondrienmatrix, Atmungskette an der inneren Mitochondrienmembran',
      'Beide im rauen Endoplasmatischen Retikulum',
      'Citratzyklus im Zellkern, Atmungskette in den Lysosomen'
    ],
    correctIndex: 2,
    optionExplanations: [
      'Falsch: Im Zytoplasma läuft die Glykolyse ab.',
      'Falsch.',
      'Richtig: Matrix = Citratzyklus; innere Membran (Cristae) = Atmungskette & ATP-Synthase.',
      'Falsch.',
      'Falsch.'
    ],
    solutionSteps: 'Glykolyse: Zytoplasma. Citratzyklus: Mitochondrienmatrix. Atmungskette: Innere Mitochondrienmembran.'
  },
  {
    id: 'nat-chem-1', subtest: 'nat', subject: 'Chemie', topic: 'Bindungsarten & PSE', difficulty: 'Mittel',
    stem: 'Warum hat Wasser (H2O, M = 18 g/mol) einen viel höheren Siedepunkt (100 °C) als Schwefelwasserstoff (H2S, M = 34 g/mol, -60 °C)?',
    options: [
      'H2O bildet Ionenbindungen zwischen den Molekülen aus.',
      'Sauerstoff ist stark elektronegativ, sodass H2O ausgeprägte Wasserstoffbrückenbindungen bildet.',
      'H2S besitzt eine höhere Elektronegativitätsdifferenz als H2O.',
      'H2O hat ein lineares Molekül ohne Dipolmoment.',
      'H2O bildet kovalente Doppelbindungen zwischen Nachbarmolekülen.'
    ],
    correctIndex: 1,
    optionExplanations: [
      'Falsch: Zwischen Molekülen wirken keine Ionenbindungen.',
      'Richtig: Starke H-Brücken zwischen H und dem stark elektronegativen O (wie auch bei N und F) erhöhen den Siedepunkt drastisch.',
      'Falsch: EN(O)=3,44 > EN(S)=2,58.',
      'Falsch: H2O ist gewinkelt (104,5°) und ein starker Dipol.',
      'Falsch: H-Brücken sind zwischenmolekulare Wechselwirkungen, keine kovalenten Bindungen.'
    ],
    solutionSteps: 'Wasserstoffbrücken (F, O, N + H) sind deutlich stärker als reine Dipol-Dipol- oder Van-der-Waals-Kräfte.'
  },
  {
    id: 'nat-chem-2', subtest: 'nat', subject: 'Chemie', topic: 'Redoxreaktionen', difficulty: 'Mittel',
    stem: 'Welche Aussage zu einer Redoxreaktion ist stets korrekt?',
    options: [
      'Das Oxidationsmittel gibt Elektronen ab und wird selbst oxidiert.',
      'Bei einer Reduktion steigt die Oxidationszahl des beteiligten Atoms.',
      'Bei einer Oxidation werden Elektronen abgegeben; die Oxidationszahl steigt.',
      'Redoxreaktionen finden nur in Gegenwart von elementarem Sauerstoff statt.',
      'Das Reduktionsmittel nimmt Elektronen auf.'
    ],
    correctIndex: 2,
    optionExplanations: [
      'Falsch: Das Oxidationsmittel NIMMT Elektronen auf (wird selbst reduziert).',
      'Falsch: Reduktion = Elektronenaufnahme → Oxidationszahl SINKT.',
      'Richtig: Oxidation = Elektronenabgabe → Oxidationszahl steigt.',
      'Falsch: Sauerstoff ist nicht zwingend nötig (z. B. Na + Cl2).',
      'Falsch: Reduktionsmittel gibt Elektronen ab.'
    ],
    solutionSteps: 'Merksatz: Oxidation = Elektronen-Abgabe (OZ steigt). Reduktion = Elektronen-Aufnahme (OZ sinkt).'
  },
  {
    id: 'nat-chem-3', subtest: 'nat', subject: 'Chemie', topic: 'Säure-Base & Puffer', difficulty: 'Schwer', isHard: true,
    stem: 'Was gilt für eine Pufferlösung nach der Henderson-Hasselbalch-Gleichung, wenn die Konzentration der schwachen Säure [HA] exakt gleich der ihrer korrespondierenden Base [A-] ist?',
    options: [
      'pH = 7,0 (unabhängig vom pKs-Wert)',
      'pH = pKs',
      'pH = 2 · pKs',
      'Der Puffer besitzt keine Pufferkapazität mehr.',
      'pH = 0'
    ],
    correctIndex: 1,
    optionExplanations: [
      'Falsch: Nur wenn pKs = 7 wäre.',
      'Richtig: log10([A-]/[HA]) = log10(1) = 0 → pH = pKs. Hier ist die Pufferkapazität maximal!',
      'Falsch.',
      'Falsch: Genau am Punkt pH = pKs ist die Pufferkapazität am höchsten.',
      'Falsch.'
    ],
    solutionSteps: 'pH = pKs + log10([A-]/[HA]). Bei [A-] = [HA] gilt log10(1) = 0 → pH = pKs.'
  },
  {
    id: 'nat-chem-4', subtest: 'nat', subject: 'Chemie', topic: 'Organische Chemie', difficulty: 'Mittel',
    stem: 'Welche funktionelle Gruppe charakterisiert eine Carbonsäure (z. B. Essigsäure)?',
    options: ['–OH (Hydroxylgruppe)', '–CHO (Aldehydgruppe)', '–COOH (Carboxygruppe)', '–NH2 (Aminogruppe)', '–O– (Ethergruppe)'],
    correctIndex: 2,
    optionExplanations: [
      'Falsch: Alkohole.',
      'Falsch: Aldehyde.',
      'Richtig: –COOH (Kombination aus Carbonyl- und Hydroxylgruppe am selben C-Atom).',
      'Falsch: Amine.',
      'Falsch: Ether.'
    ],
    solutionSteps: 'Carbonsäuren tragen immer die Carboxygruppe –COOH.'
  },
  {
    id: 'nat-phys-1', subtest: 'nat', subject: 'Physik', topic: 'Hagen-Poiseuille', difficulty: 'Schwer',
    stem: 'Halbiert sich der Innenradius eines Blutgefäßes bei konstanter Länge und Viskosität, um welchen Faktor steigt der Strömungswiderstand R?',
    options: ['Faktor 2', 'Faktor 4', 'Faktor 8', 'Faktor 16', 'Faktor 32'],
    correctIndex: 3,
    optionExplanations: [
      'Falsch.', 'Falsch.', 'Falsch.',
      'Richtig: R ~ 1/r^4 → 1 / (0,5)^4 = 16.',
      'Falsch.'
    ],
    solutionSteps: 'Nach dem Gesetz von Hagen-Poiseuille gilt R ~ 1/r^4. Halber Radius → 2^4 = 16-facher Widerstand.'
  },
  {
    id: 'nat-phys-2', subtest: 'nat', subject: 'Physik', topic: 'Optik & Auge', difficulty: 'Mittel',
    stem: 'Bei Kurzsichtigkeit (Myopie) liegt der Brennpunkt paralleler Lichtstrahlen vor der Netzhaut. Mit welcher Linse wird dies korrigiert?',
    options: [
      'Mit einer Sammellinse (positive Brechkraft in Dioptrien)',
      'Mit einer Zerstreuungslinse (negative Brechkraft in Dioptrien)',
      'Mit einer Planplatte ohne Brechkraft',
      'Ausschließlich mit einem Prisma',
      'Durch Erhöhung der Linsenkrümmung'
    ],
    correctIndex: 1,
    optionExplanations: [
      'Falsch: Sammellinsen (+) korrigieren Weitsichtigkeit (Hyperopie).',
      'Richtig: Zerstreuungslinsen (-) verschieben den Brennpunkt nach hinten auf die Netzhaut.',
      'Falsch.', 'Falsch.', 'Falsch: Würde die Brechkraft noch weiter erhöhen.'
    ],
    solutionSteps: 'Myopie = Augapfel zu lang / Brechkraft zu stark → Zerstreuungslinse (Minus-Dioptrien).'
  },
  {
    id: 'nat-phys-3', subtest: 'nat', subject: 'Physik', topic: 'Elektrizitätslehre', difficulty: 'Mittel',
    stem: 'Drei baugleiche Widerstände von je 12 Ω werden parallel geschaltet. Wie groß ist der Gesamtwiderstand?',
    options: ['36 Ω', '12 Ω', '6 Ω', '4 Ω', '0,25 Ω'],
    correctIndex: 3,
    optionExplanations: [
      'Falsch: Das wäre Reihenschaltung (12+12+12).',
      'Falsch.', 'Falsch: Das wären 2 Widerstände parallel.',
      'Richtig: 1/R = 1/12 + 1/12 + 1/12 = 3/12 → R = 4 Ω.',
      'Falsch: Kehrwert am Ende vergessen!'
    ],
    solutionSteps: 'Bei n gleichen parallelen Widerständen gilt R_ges = R / n = 12 Ω / 3 = 4 Ω.'
  },
  {
    id: 'nat-phys-4', subtest: 'nat', subject: 'Physik', topic: 'Radioaktivität', difficulty: 'Schwer', isHard: true,
    stem: 'Wie verändern sich Massenzahl A und Ordnungszahl Z eines Atomkerns bei einem Beta-Minus-Zerfall (β-)?',
    options: [
      'A sinkt um 4, Z sinkt um 2.',
      'A bleibt gleich, Z steigt um 1.',
      'A bleibt gleich, Z sinkt um 1.',
      'A steigt um 1, Z bleibt gleich.',
      'Beide bleiben unverändert.'
    ],
    correctIndex: 1,
    optionExplanations: [
      'Falsch: Das ist der Alpha-Zerfall.',
      'Richtig: Ein Neutron wandelt sich in ein Proton + Elektron + Antineutrino um → A konstant, Z + 1.',
      'Falsch: Das ist der Beta-Plus-Zerfall.',
      'Falsch.',
      'Falsch: Das gilt für reine Gamma-Strahlung.'
    ],
    solutionSteps: 'β--Zerfall: n → p+ + e- + ν̄. Nukleonenzahl A bleibt gleich, Protonenzahl Z steigt um +1.'
  },

  // --- MEDIZINISCH-NATURWISSENSCHAFTLICHES GRUNDVERSTÄNDNIS (MEDNAT) ---
  {
    id: 'mednat-1', subtest: 'mednat', subject: 'MedNat', topic: 'Wirkungsketten (I/II/III)', difficulty: 'Schwer', isHard: true,
    stem: 'Text: „Substanz X hemmt das Enzym E1. E1 spaltet normalerweise Vorstufe P in den aktiven Botenstoff B. Botenstoff B fördert die Ausschüttung von Hormon H, welches wiederum über negative Rückkopplung die Bildung von P drosselt.“ Bei Gabe von Substanz X folgt:\nI. Die Konzentration von Botenstoff B sinkt.\nII. Die Ausschüttung von Hormon H steigt.\nIII. Die negative Rückkopplung auf P nimmt ab.',
    options: ['Nur Aussage I ist richtig.', 'Nur Aussage II ist richtig.', 'Nur die Aussagen I und III sind richtig.', 'Nur die Aussagen II und III sind richtig.', 'Alle drei Aussagen sind richtig.'],
    correctIndex: 2,
    optionExplanations: [
      'Falsch: Auch III stimmt.',
      'Falsch: H sinkt, da B fehlt.',
      'Richtig: X (-) → E1 ↓ → B ↓ (I wahr) → H ↓ (II falsch) → weniger Bremse auf P (III wahr).',
      'Falsch: II ist falsch.',
      'Falsch: II ist falsch.'
    ],
    solutionSteps: 'Pfeilkette: X ↑ → E1 ↓ → B ↓ (I ✓) → H ↓ (II ✗) → Hemmung auf P ↓ (III ✓).'
  },
  {
    id: 'mednat-2', subtest: 'mednat', subject: 'MedNat', topic: 'Doppelte Negation', difficulty: 'Mittel',
    stem: 'Text: „Cholinesterase-Hemmer blockieren das Enzym Acetylcholinesterase, welches im synaptischen Spalt Acetylcholin abbaut.“ Welche unmittelbare Folge hat die Gabe dieses Medikaments?',
    options: [
      'Die Konzentration von Acetylcholin im synaptischen Spalt sinkt.',
      'Die Konzentration und Wirkdauer von Acetylcholin im synaptischen Spalt steigen.',
      'Die präsynaptische Neubildung von Acetylcholin wird vollständig gestoppt.',
      'Postsynaptische Rezeptoren werden irreversibel abgebaut.',
      'Acetylcholinesterase baut Acetylcholin doppelt so schnell ab.'
    ],
    correctIndex: 1,
    optionExplanations: [
      'Falsch.',
      'Richtig: Hemmung (-) eines Abbaus (-) ergibt einen Anstieg (+).',
      'Falsch: Steht nicht im Text.',
      'Falsch.',
      'Falsch: Gegenteil.'
    ],
    solutionSteps: 'Zwei Minuszeichen (Hemmer + Abbau) ergeben Plus → mehr Acetylcholin im Spalt.'
  },
  {
    id: 'mednat-3', subtest: 'mednat', subject: 'MedNat', topic: 'Säure-Base-Regulation', difficulty: 'Schwer', isHard: true,
    stem: 'Text: „Bei einer Hyperventilation wird vermehrt CO2 abgeatmet. Da CO2 im Blut im Gleichgewicht mit Kohlensäure (H2CO3) und H+-Ionen steht, verschiebt sich das Gleichgewicht Richtung CO2-Neubildung, wodurch H+-Ionen verbraucht werden. Niedrigere H+-Konzentrationen erhöhen die Bindung von freiem Ca2+ an Plasmaproteine.“ Was gilt bei akuter Hyperventilation?\nI. Der Blut-pH steigt (Alkalose).\nII. Die Konzentration an freiem, ionisiertem Ca2+ im Plasma sinkt.\nIII. Die Gesamtmenge an H+-Ionen im Blut steigt an.',
    options: ['Nur I', 'Nur II', 'Nur I und II', 'Nur II und III', 'I, II und III'],
    correctIndex: 2,
    optionExplanations: [
      'Falsch: Auch II folgt direkt aus dem letzten Satz.',
      'Falsch: Auch I ist korrekt.',
      'Richtig: Weniger H+ = höherer pH (I ✓) und stärkere Proteinbindung von Ca2+ = weniger freies Ca2+ (II ✓). III ist das Gegenteil.',
      'Falsch: III ist falsch.',
      'Falsch: III ist falsch.'
    ],
    solutionSteps: 'CO2 ↓ → H+ ↓ (III ✗) → pH ↑ (I ✓) → mehr Ca2+ an Proteine gebunden → freies Ca2+ ↓ (II ✓).'
  },

  // --- TEXTVERSTÄNDNIS (Längere medizinische Sachtexte) ---
  {
    id: 'text-1', subtest: 'text', subject: 'Textverständnis', topic: 'Blut-Hirn-Schranke', difficulty: 'Mittel',
    passage: [
      'Die Blut-Hirn-Schranke (BHS) schützt das zentrale Nervensystem vor schädlichen Substanzen und Erregern aus dem Blutkreislauf.',
      'Strukturell wird sie maßgeblich durch Hirnkapillar-Endothelzellen gebildet, die über extrem dichte Tight Junctions miteinander verbunden sind und von Astrozyten-Fortsätzen ummantelt werden.',
      'Während kleine, lipophile Moleküle wie Sauerstoff und Kohlendioxid die BHS weitgehend passiv passieren, werden große hydrophile Moleküle effektiv zurückgehalten.',
      'Für essenzielle wasserlösliche Nährstoffe wie D-Glukose existieren jedoch hochspezifische Transportproteine (insbesondere GLUT-1), die eine kontinuierliche Energieversorgung sichern.',
      'Bei entzündlichen Prozessen wie einer bakteriellen Meningitis kann die Integrität der Tight Junctions vorübergehend abnehmen, was den Übertritt bestimmter Antibiotika überhaupt erst ermöglicht.'
    ],
    stem: 'Welche der folgenden Aussagen lässt sich korrekt aus dem Text ableiten?',
    options: [
      'Da D-Glukose wasserlöslich ist, kann sie die Blut-Hirn-Schranke nicht überwinden.',
      'Eine bakterielle Meningitis führt zu einer dauerhaften, irreversiblen Zerstörung der BHS.',
      'Die vorübergehend erhöhte Durchlässigkeit bei einer Meningitis kann therapeutisch den Übertritt bestimmter Antibiotika begünstigen.',
      'GLUT-1 ist für den aktiven Transport von Sauerstoff in das zentrale Nervensystem zuständig.',
      'Alle lipophilen Medikamente passieren die BHS ohne Ausnahme.'
    ],
    correctIndex: 2,
    optionExplanations: [
      'Falsch: Satz 4 widerlegt dies (GLUT-1).',
      'Falsch: Im Text steht „vorübergehend“ (Übertreibungs-Falle).',
      'Richtig: Direkte Ableitung aus Satz 5.',
      'Falsch: Patchwork-Falle (GLUT-1 transportiert D-Glukose, nicht Sauerstoff).',
      'Falsch: Extremwort „Alle ... ohne Ausnahme“ steht nicht im Text.'
    ],
    solutionSteps: 'Satz 5 belegt Option C exakt. Alle anderen Optionen nutzen klassische TMS-Distraktoren.'
  },
  {
    id: 'text-2', subtest: 'text', subject: 'Textverständnis', topic: 'Mikrobiom & Darm-Hirn-Achse', difficulty: 'Schwer', isHard: true,
    passage: [
      'Das menschliche Darmmikrobiom umfasst Billionen von Mikroorganismen, die weit mehr leisten als die bloße Verdauung unverdaulicher Ballaststoffe.',
      'Bei der bakteriellen Fermentation von Ballaststoffen entstehen kurzkettige Fettsäuren (SCFA) wie Butyrat, die den Epithelzellen der Dickdarmschleimhaut als primäre Energiequelle dienen.',
      'Über den Nervus vagus sowie über immunologische Botenstoffe kommuniziert der Darm bidirektional mit dem zentralen Nervensystem (Darm-Hirn-Achse).',
      'Obwohl Beobachtungsstudien wiederholt eine veränderte Mikrobiom-Zusammensetzung bei Patienten mit Depressionen zeigten, ist bislang beim Menschen nicht abschließend geklärt, ob diese Veränderungen Ursache oder Folge der Erkrankung sind.'
    ],
    stem: 'Welche Aussage ist laut Text zutreffend?',
    options: [
      'Es ist beim Menschen eindeutig bewiesen, dass ein verändertes Darmmikrobiom Depressionen verursacht.',
      'Die Kommunikation zwischen Darm und Gehirn verläuft ausschließlich einseitig vom Gehirn zum Darm.',
      'Butyrat entsteht bei der bakteriellen Fermentation von Ballaststoffen und versorgt Dickdarm-Epithelzellen mit Energie.',
      'Der Nervus vagus ist für die direkte Produktion von Ballaststoffen im Dickdarm verantwortlich.',
      'Kurzkettige Fettsäuren werden ausschließlich durch menschliche Enzyme ohne Bakterien gebildet.'
    ],
    correctIndex: 2,
    optionExplanations: [
      'Falsch: Satz 4 betont ausdrücklich, dass Ursache vs. Folge noch nicht abschließend geklärt ist.',
      'Falsch: Satz 3 spricht von „bidirektional“ (beide Richtungen).',
      'Richtig: Satz 2 belegt dies wörtlich.',
      'Falsch: Patchwork-Falle.',
      'Falsch: Satz 2 nennt „bakterielle Fermentation“.'
    ],
    solutionSteps: 'Nur Option C entspricht direkt Satz 2. Option A ist die klassische Kausalitäts-Falle.'
  }
];

// ============================================================================
// 6. SMART-SESSION-BUILDER (Anti-Repeat + Hybrid-Mix + 1:1-TMSnat-Simulation)
// ============================================================================
export function buildSubtestSession(subtestId, count = 8, hardOnly = false) {
  const seen = getSeenIds();

  if (subtestId === 'arith') {
    return Array.from({ length: count }, (_, i) => generateArithQuestion(Date.now() + i * 37));
  }
  if (subtestId === 'quanti') {
    return Array.from({ length: count }, (_, i) => generateQuantiQuestion(Date.now() + i * 41));
  }
  if (subtestId === 'dia') {
    return Array.from({ length: count }, (_, i) => generateDiagramQuestion(Date.now() + i * 53));
  }

  let pool = CURATED_QUESTIONS.filter((q) => (subtestId === 'hard' ? q.isHard : q.subtest === subtestId));
  if (hardOnly) {
    const hardPool = pool.filter((q) => q.isHard || q.difficulty === 'Schwer');
    if (hardPool.length > 0) pool = hardPool;
  }

  // Anti-Repeat: Erst ungesehene Aufgaben, dann erst gesehene
  const unseen = shuffle(pool.filter((q) => !seen.has(q.id)));
  const alreadySeen = shuffle(pool.filter((q) => seen.has(q.id)));
  const selected = [...unseen, ...alreadySeen].slice(0, count);

  // Falls im Profi-Modus mehr Aufgaben gebraucht werden, mit schweren Generatoren auffüllen
  if (subtestId === 'hard' && selected.length < count) {
    while (selected.length < count) {
      selected.push(selected.length % 2 === 0 ? generateQuantiQuestion(Date.now() + selected.length * 19) : generateArithQuestion(Date.now() + selected.length * 23));
    }
  }
  return selected;
}

export function buildSimulationQuestions(tier = 'short') {
  // 3-Stufen-Simulationen: 'short' (12 Aufg.), 'medium' (24 Aufg.), 'full' (40+ Aufg. 1:1-Mix)
  const counts = tier === 'full'
    ? { nat: 12, mednat: 3, quanti: 8, text: 2, dia: 7, arith: 8 }
    : tier === 'medium'
      ? { nat: 6, mednat: 3, quanti: 5, text: 2, dia: 4, arith: 4 }
      : { nat: 3, mednat: 2, quanti: 2, text: 1, dia: 2, arith: 2 };

  return [
    ...buildSubtestSession('nat', counts.nat),
    ...buildSubtestSession('mednat', counts.mednat),
    ...buildSubtestSession('quanti', counts.quanti),
    ...buildSubtestSession('text', counts.text),
    ...buildSubtestSession('dia', counts.dia),
    ...buildSubtestSession('arith', counts.arith)
  ];
}
