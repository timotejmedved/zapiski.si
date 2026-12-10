export type LearningCategory =
  | "geometrija"
  | "logika"
  | "algebra"
  | "verjetnost"
  | "racunalnistvo";

export type LearningDifficulty = "osnovno" | "srednje" | "napredno";

export interface LearningLessonMeta {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: LearningCategory;
  categoryLabel: string;
  difficulty: LearningDifficulty;
  difficultyLabel: string;
  estimatedMinutes: number;
  stepsCount: number;
  xpReward: number;
  accent: "blue" | "violet" | "emerald" | "amber" | "rose";
  available: boolean;
  tags: string[];
  takeaways: string[];
}

export interface LessonProgressRecord {
  completedSteps: number[];
  highestStep: number;
  completed: boolean;
  xpEarned: number;
  updatedAt: number;
}

export type LearningProgressMap = Record<string, LessonProgressRecord>;

export const LEARNING_LESSONS: LearningLessonMeta[] = [
  {
    slug: "pitagorov-izrek",
    title: "Pitagorov izrek",
    subtitle: "Od vizualnega dokaza do koordinatne ravnine",
    description:
      "Odkrij, zakaj vedno velja a² + b² = c², premakni štiri trikotnike v interaktivnem dokazu, poišči pitagorejske trojice in izračunaj razdalje brez pomnjenja na pamet.",
    category: "geometrija",
    categoryLabel: "Geometrija",
    difficulty: "osnovno",
    difficultyLabel: "Osnovno",
    estimatedMinutes: 8,
    stepsCount: 6,
    xpReward: 150,
    accent: "blue",
    available: true,
    tags: ["Pravokotni trikotnik", "Vizualni dokaz", "Pitagorejske trojice"],
    takeaways: [
      "V vsakem pravokotnem trikotniku je ploščina kvadrata nad hipotenuzo enaka vsoti ploščin kvadratov nad katetama: a² + b² = c².",
      "Preureditev 4 skladnih trikotnikov znotraj kvadrata (a + b)² vizualno dokaže, zakaj se prazna ploščina c² razdeli na a² + b².",
      "Manjkajočo kateto vedno najdemo z odštevanjem: b = √(c² − a²).",
      "Razdalja med dvema točkama v koordinatnem sistemu je samo hipotenuza pravokotnega trikotnika s katetama Δx in Δy.",
    ],
  },
  {
    slug: "vennovi-diagrami",
    title: "Vennovi diagrami in množice",
    subtitle: "Preseki, unije, De Morganovi zakoni in 3 množice",
    description:
      "Razvrščaj elemente neposredno v diagram, barvaj regije za množične operacije, odpravi dvojno štetje in reši maturitetno uganko s tremi krogi.",
    category: "logika",
    categoryLabel: "Logika in množice",
    difficulty: "osnovno",
    difficultyLabel: "Osnovno",
    estimatedMinutes: 8,
    stepsCount: 6,
    xpReward: 150,
    accent: "violet",
    available: true,
    tags: ["Presek in unija", "De Morgan", "Vključitve in izključitve"],
    takeaways: [
      "Presek (A ∩ B) vsebuje elemente v obeh množicah, unija (A ∪ B) v vsaj eni, razlika (A \\ B) pa samo v A.",
      "Pri seštevanju velikosti dveh množic presek štejemo dvakrat, zato velja |A ∪ B| = |A| + |B| − |A ∩ B|.",
      "De Morganov zakon: (A ∪ B)' = A' ∩ B' — zunaj unije je natanko tisto, kar ni niti v A niti v B.",
      "Pri treh množicah vedno začni v samem središču (A ∩ B ∩ C) in se pomikaj navzven z odštevanjem.",
    ],
  },
  {
    slug: "kvadratna-funkcija",
    title: "Kvadratna funkcija in parabola",
    subtitle: "Temenska oblika, diskriminanta, ničle in met žoge",
    description:
      "Premikaj parametre a, p in q v živo na grafu, ujemi dotik parabole z x-osjo pri D = 0, odkrij os simetrije in izračunaj najvišjo točko leta košarkarske žoge.",
    category: "algebra",
    categoryLabel: "Algebra",
    difficulty: "srednje",
    difficultyLabel: "Srednje",
    estimatedMinutes: 9,
    stepsCount: 6,
    xpReward: 180,
    accent: "emerald",
    available: true,
    tags: ["Parabola", "Temenska oblika", "Diskriminanta"],
    takeaways: [
      "Vodilni koeficient a določa odprtost parabole (a > 0 navzgor, a < 0 navzdol) in njeno širino (večji |a| pomeni ožjo parabolo).",
      "V temenski obliki f(x) = a(x − p)² + q leži teme natanko v točki T(p, q) — pazi na predznak pri (x − p)!",
      "Diskriminanta D = b² − 4ac pove število realnih ničel: D > 0 (dve), D = 0 (ena dvojna / dotik), D < 0 (nobene).",
      "Os simetrije parabole vedno poteka natanko na sredini med ničlama: p = (x₁ + x₂) / 2.",
    ],
  },
  {
    slug: "verjetnost-in-drevesa",
    title: "Pogojna verjetnost in Bayes",
    subtitle: "Drevesni diagrami, paradoks testiranja in Monty Hall",
    description:
      "Zakaj pozitiven 90-odstoten test pogosto pomeni manj kot 10 % možnosti bolezni? Vizualiziraj pogojno verjetnost s 100-kvadratno mrežo, Bayesom in simulatorjem Monty Hall.",
    category: "verjetnost",
    categoryLabel: "Verjetnost",
    difficulty: "napredno",
    difficultyLabel: "Napredno",
    estimatedMinutes: 10,
    stepsCount: 6,
    xpReward: 200,
    accent: "amber",
    available: true,
    tags: ["Drevesni diagram", "Bayesov izrek", "Monty Hall"],
    takeaways: [
      "Pri žrebanju brez vračanja so dogodki odvisni: verjetnosti vzdolž veje drevesnega diagrama se množijo.",
      "Pogojna verjetnost P(A | B) zoži opazovani svet samo na tiste primere, kjer se je B že zgodil.",
      "Pri redkih boleznih število lažno pozitivnih med veliko množico zdravih zlahka preseže število resnično pozitivnih (Bayesov izrek).",
      "Pri problemu Monty Hall menjava vrat podvoji možnost zmage s 1/3 na 2/3.",
    ],
  },
  {
    slug: "trigonometricni-krog",
    title: "Trigonometrični krog (sin in cos)",
    subtitle: "Od enotske krožnice in radianov do sinusnega vala",
    description:
      "Zavrti točko po enotski krožnici, opazuj kako nastajata sin α in cos α, razumi predznake po kvadrantih, pretvori radiane in poglej, kako krog izriše sinusni val.",
    category: "geometrija",
    categoryLabel: "Geometrija",
    difficulty: "srednje",
    difficultyLabel: "Srednje",
    estimatedMinutes: 9,
    stepsCount: 6,
    xpReward: 180,
    accent: "blue",
    available: true,
    tags: ["Enotska krožnica", "Radiani", "Sinusni val"],
    takeaways: [
      "Na enotski krožnici (r = 1) ima točka pod kotom α koordinate (cos α, sin α): kosinus je vodoravna, sinus pa navpična koordinata.",
      "Predznaka sin α in cos α takoj prebereš iz kvadranta, v katerem leži točka.",
      "Radian meri dolžino loka na enotski krožnici: cel krog je 2π (360°), pol kroga pa π (180°).",
      "Iz Pitagorovega izreka na enotski krožnici neposredno sledi osnovna identiteta sin²α + cos²α = 1.",
    ],
  },
  {
    slug: "binarna-stevila",
    title: "Binarna števila in logična vrata",
    subtitle: "Kako računalnik šteje z ničlami, enicami in vezji",
    description:
      "Vklapljaj bitna stikala za sestavljanje števil, preizkusi živa logična vrata AND, OR in XOR ter poglej, kako polovični seštevalnik izračuna 1 + 1.",
    category: "racunalnistvo",
    categoryLabel: "Računalništvo",
    difficulty: "osnovno",
    difficultyLabel: "Osnovno",
    estimatedMinutes: 8,
    stepsCount: 6,
    xpReward: 160,
    accent: "rose",
    available: true,
    tags: ["Dvojiški sistem", "AND / OR / XOR", "Seštevalnik"],
    takeaways: [
      "Vsak bit v dvojiškem zapisu predstavlja potenco števila 2 (1, 2, 4, 8, 16, …); vrednost števila je vsota prižganih bitov.",
      "Z n biti lahko zapišemo natanko 2ⁿ različnih vrednosti (od 0 do 2ⁿ − 1).",
      "Vrata XOR vrnejo 1 natanko takrat, ko sta vhoda različna — zato izračunajo spodnji bit binarne vsote.",
      "Polovični seštevalnik združi vrata XOR (vsota S) in AND (prenos C), da lahko računalnik sešteva bite.",
    ],
  },
];

export const AVAILABLE_LESSONS = LEARNING_LESSONS.filter((l) => l.available);

export function getLessonBySlug(slug: string): LearningLessonMeta | undefined {
  return LEARNING_LESSONS.find((l) => l.slug === slug);
}

export function getNextAvailableLesson(
  currentSlug: string
): LearningLessonMeta | undefined {
  const idx = AVAILABLE_LESSONS.findIndex((l) => l.slug === currentSlug);
  if (idx === -1) return AVAILABLE_LESSONS[0];
  return AVAILABLE_LESSONS[(idx + 1) % AVAILABLE_LESSONS.length];
}

const PROGRESS_STORAGE_KEY = "zapiski_learning_progress_v1";

export function loadLearningProgress(): LearningProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as LearningProgressMap)
      : {};
  } catch {
    return {};
  }
}

export function saveLearningProgress(progress: LearningProgressMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota issues
  }
}

export function markLessonStepCompleted(
  slug: string,
  stepIndex: number,
  totalSteps: number,
  xpReward: number
): LearningProgressMap {
  const current = loadLearningProgress();
  const existing = current[slug] ?? {
    completedSteps: [],
    highestStep: 0,
    completed: false,
    xpEarned: 0,
    updatedAt: Date.now(),
  };

  const completedSteps = existing.completedSteps.includes(stepIndex)
    ? existing.completedSteps
    : [...existing.completedSteps, stepIndex].sort((a, b) => a - b);

  const completed = completedSteps.length >= totalSteps || existing.completed;
  const perStepXp = Math.round(xpReward / totalSteps);
  const xpEarned = completed
    ? xpReward
    : Math.min(xpReward, completedSteps.length * perStepXp);

  const next: LearningProgressMap = {
    ...current,
    [slug]: {
      completedSteps,
      highestStep: Math.max(existing.highestStep, stepIndex + 1),
      completed,
      xpEarned: Math.max(existing.xpEarned, xpEarned),
      updatedAt: Date.now(),
    },
  };

  saveLearningProgress(next);
  return next;
}

export function resetLessonProgress(slug: string): LearningProgressMap {
  const current = loadLearningProgress();
  const next = { ...current };
  delete next[slug];
  saveLearningProgress(next);
  return next;
}
