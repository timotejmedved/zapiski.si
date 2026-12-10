import type { Institution, NoteComment, NoteItem, Subject } from "./types";
import { SLOVENIAN_INSTITUTIONS } from "./slovenian-institutions";

export const SEED_INSTITUTIONS: Institution[] = SLOVENIAN_INSTITUTIONS;

export const SEED_SUBJECTS: Subject[] = [
  // Srednja šola
  { id: "sub-mat-ss", slug: "matematika", name: "Matematika", level: "high_school" },
  { id: "sub-slo-ss", slug: "slovenscina", name: "Slovenščina", level: "high_school" },
  { id: "sub-ang-ss", slug: "anglescina", name: "Angleščina", level: "high_school" },
  { id: "sub-fiz-ss", slug: "fizika", name: "Fizika", level: "high_school" },
  { id: "sub-kem-ss", slug: "kemija", name: "Kemija", level: "high_school" },
  { id: "sub-bio-ss", slug: "biologija", name: "Biologija", level: "high_school" },
  { id: "sub-zgo-ss", slug: "zgodovina", name: "Zgodovina", level: "high_school" },
  { id: "sub-geo-ss", slug: "geografija", name: "Geografija", level: "high_school" },
  { id: "sub-inf-ss", slug: "informatika", name: "Informatika", level: "high_school" },
  // Fakulteta
  { id: "sub-p1", slug: "programiranje-1", name: "Programiranje 1", level: "university", institutionSlug: "ul-fri" },
  { id: "sub-aps1", slug: "algoritmi-in-podatkovne-strukture-1", name: "Algoritmi in podatkovne strukture 1", level: "university", institutionSlug: "ul-fri" },
  { id: "sub-ds", slug: "diskretne-strukture", name: "Diskretne strukture", level: "university", institutionSlug: "ul-fri" },
  { id: "sub-mikro", slug: "mikroekonomija-1", name: "Mikroekonomija 1", level: "university", institutionSlug: "ul-ef" },
  { id: "sub-racunovodstvo", slug: "osnove-racunovodstva", name: "Osnove računovodstva", level: "university", institutionSlug: "ul-ef" },
  { id: "sub-rimsko", slug: "rimsko-pravo", name: "Rimsko pravo", level: "university", institutionSlug: "ul-pf" },
  { id: "sub-anatomija", slug: "anatomija", name: "Anatomija", level: "university", institutionSlug: "ul-mf" },
  { id: "sub-analiza1", slug: "analiza-1", name: "Analiza 1", level: "university", institutionSlug: "ul-fmf" },
  { id: "sub-oe", slug: "osnove-elektrotehnike", name: "Osnove elektrotehnike", level: "university", institutionSlug: "ul-fe" },
];

const DAY = 1000 * 60 * 60 * 24;
const BASE_TIMESTAMP = Date.UTC(2026, 11, 8, 12, 0, 0);
const NOW = BASE_TIMESTAMP;

export const SEED_NOTES: NoteItem[] = [
  {
    id: "note-1",
    slug: "matura-matematika-odvodi-in-integrali-povzetek",
    title: "Splošna matura Matematika: Odvodi, integrali in potek funkcije",
    description:
      "Strnjen pregled vseh pravil odvajanja, osnovnih integralov, izračuna ploščin ter korakov za risanje grafa funkcije s tipičnimi maturitetnimi primeri.",
    level: "high_school",
    category: "matura",
    institutionSlug: "gimnazija-bezigrad",
    institutionName: "Gimnazija Bežigrad",
    institutionShortName: "GimBež",
    subjectSlug: "matematika",
    subjectName: "Matematika",
    yearLevel: "Matura",
    academicYear: "2025/26",
    authorId: "usr-nina",
    authorName: "Nina Kovač",
    authorUsername: "ninakovac",
    fileType: "pdf",
    fileName: "matura-matematika-odvodi-integrali.pdf",
    fileSizeBytes: 1_840_000,
    pageCount: 14,
    previewMarkdown: `## 1. Pravila odvajanja
- **Vsota/razlika:** $(f \\pm g)' = f' \\pm g'$
- **Produkt:** $(f \\cdot g)' = f'g + fg'$
- **Kvocient:** $(f / g)' = (f'g - fg') / g^2$
- **Sestavljena funkcija:** $(f(g(x)))' = f'(g(x)) \\cdot g'(x)$

## 2. Potek funkcije (6 korakov za maturo)
1. **Definicijsko območje ($D_f$):** pazi na imenovalce ($\\neq 0$), sode korene ($\\ge 0$) in logaritme ($> 0$).
2. **Ničle in začetna vrednost:** $f(x) = 0$ in $f(0)$.
3. **Asimptote:** navpične (poli), vodoravne ($\\lim_{x\\to\\pm\\infty} f(x)$) in poševne ($y = kx + n$).
4. **Stacionarne točke in ekstremi:** reši $f'(x) = 0$ in preveri predznak $f'(x)$ ali $f''(x)$.
5. **Prevoji in ukrivljenost:** $f''(x) = 0$.
6. **Skica grafa** z jasno označenimi ekstremi, prevoji in asimptotami.

## 3. Določeni integral in ploščina
- Newton-Leibnizova formula: $\\int_a^b f(x)\\,dx = F(b) - F(a)$.
- Pri računanju ploščine med grafom in osjo $x$ vedno razbij interval v ničlah, kjer funkcija spremeni predznak!`,
    extractedText:
      "odvodi integrali potek funkcije matura matematika pravila odvajanja newton leibniz asimptote ekstremi prevoji",
    upvotesCount: 142,
    downloadsCount: 894,
    commentsCount: 2,
    status: "published",
    createdAt: NOW - 4 * DAY,
  },
  {
    id: "note-2",
    slug: "ul-fri-aps1-drevesa-grafi-casovna-zahtevnost",
    title: "APS 1: Binarna drevesa, AVL, kopice in algoritmi na grafih",
    description:
      "Kompletni zapiski s predavanj in vaj na UL FRI. Vključuje tabelo časovnih zahtevnosti, rotacije AVL dreves, Dijkstrov algoritem in BFS/DFS primere.",
    level: "university",
    category: "notes",
    institutionSlug: "ul-fri",
    institutionName: "Fakulteta za računalništvo in informatiko (UL FRI)",
    institutionShortName: "UL FRI",
    subjectSlug: "algoritmi-in-podatkovne-strukture-1",
    subjectName: "Algoritmi in podatkovne strukture 1",
    yearLevel: "2. letnik",
    academicYear: "2025/26",
    authorId: "usr-luka",
    authorName: "Luka Horvat",
    authorUsername: "lukahorvat",
    fileType: "pdf",
    fileName: "fri-aps1-drevesa-grafi-zapiski.pdf",
    fileSizeBytes: 3_120_000,
    pageCount: 28,
    previewMarkdown: `## Primerjava podatkovnih struktur
- **Dinamično polje:** dostop $O(1)$, vstavljanje na konec amortizirano $O(1)$, iskanje $O(n)$.
- **AVL drevo:** iskanje, vstavljanje in brisanje vedno $O(\\log n)$ (faktor ravnovesja $\\in \\{-1, 0, 1\\}$).
- **Dvojiška kopica (Heap):** \`peek\` $O(1)$, \`push\` in \`pop\` $O(\\log n)$, \`buildHeap\` $O(n)$.

## Rotacije pri AVL drevesih
1. **LL primer** → enojna desna rotacija.
2. **RR primer** → enojna leva rotacija.
3. **LR primer** → leva rotacija levega poddrevesa, nato desna rotacija korena.
4. **RL primer** → desna rotacija desnega poddrevesa, nato leva rotacija korena.

## Pregled algoritmov na grafih
- **BFS (iskanje v širino):** vrsta (Queue), najkrajša pot v neuteženem grafu, $O(V + E)$.
- **DFS (iskanje v globino):** sklad / rekurzija, topološko urejanje, iskanje ciklov, $O(V + E)$.
- **Dijkstra:** prioritetna vrsta, nenegativne uteži, $O((V + E) \\log V)$.`,
    extractedText:
      "aps1 algoritmi podatkovne strukture fri binarna drevesa avl rotacije kopica heap bfs dfs dijkstra casovna zahtevnost",
    upvotesCount: 118,
    downloadsCount: 731,
    commentsCount: 1,
    status: "published",
    createdAt: NOW - 7 * DAY,
  },
  {
    id: "note-3",
    slug: "matura-biologija-celicno-dihanje-fotosinteza-genetika",
    title: "Biologija za maturo: Celično dihanje, fotosinteza in molekularna genetika",
    description:
      "Pregledni barvni zapiski z razlago glikolize, Krebsovega cikla, Calvinovega cikla, podvojevanja DNK ter sinteze beljakovin (transkripcija in translacija).",
    level: "high_school",
    category: "summary",
    institutionSlug: "ii-gimnazija-maribor",
    institutionName: "II. gimnazija Maribor",
    institutionShortName: "Druga MB",
    subjectSlug: "biologija",
    subjectName: "Biologija",
    yearLevel: "Matura",
    academicYear: "2025/26",
    authorId: "usr-maja",
    authorName: "Maja Vidmar",
    authorUsername: "majavidmar",
    fileType: "pdf",
    fileName: "matura-biologija-metabolizem-genetika.pdf",
    fileSizeBytes: 2_450_000,
    pageCount: 19,
    previewMarkdown: `## Celično dihanje (aerobno)
1. **Glikoliza (citoplazma):** glukoza → 2 piruvata + 2 ATP (neto) + 2 NADH.
2. **Povezovalna reakcija (matriks mitohondrija):** piruvat → acetil-CoA + $CO_2$ + NADH.
3. **Krebsov cikel (matriks):** na 1 glukozo nastaneta 2 ATP, 6 NADH, 2 $FADH_2$ in 4 $CO_2$.
4. **Dihalna veriga (notranja membrana mitohondrija):** oksidativna fosforilacija, končni prejemnik elektronov je $O_2$ (nastane $H_2O$).

## Sinteza beljakovin
- **Transkripcija (jedro):** RNA-polimeraza prepiše kodirajočo verigo DNK v mRNK (T → U). Pri evkariontih sledi izrezovanje intronov.
- **Translacija (ribosomi):** tRNK z antikodonom prinaša aminokisline glede na kodone mRNK (začetni kodon AUG).`,
    extractedText:
      "biologija matura celicno dihanje glikoliza krebsov cikel dihalna veriga fotosinteza calvinov cikel dnk rnk transkripcija translacija",
    upvotesCount: 96,
    downloadsCount: 615,
    commentsCount: 1,
    status: "published",
    createdAt: NOW - 11 * DAY,
  },
  {
    id: "note-4",
    slug: "ul-ef-mikroekonomija-1-kolokviji-in-resene-naloge",
    title: "Mikroekonomija 1: Rešeni stari kolokviji in izpitne naloge",
    description:
      "Zbirka 35 rešenih računskih nalog iz teorije potrošnika, elastičnosti, stroškovnih funkcij, popolne konkurence in monopola s postopki.",
    level: "university",
    category: "exam",
    institutionSlug: "ul-ef",
    institutionName: "Ekonomska fakulteta (UL EF)",
    institutionShortName: "UL EF",
    subjectSlug: "mikroekonomija-1",
    subjectName: "Mikroekonomija 1",
    yearLevel: "1. letnik",
    academicYear: "2024/25",
    authorId: "usr-jan",
    authorName: "Jan Zupančič",
    authorUsername: "janzupancic",
    fileType: "pdf",
    fileName: "ef-mikroekonomija-1-resene-naloge.pdf",
    fileSizeBytes: 1_520_000,
    pageCount: 22,
    previewMarkdown: `## Ključne formule za izpit
- **Optimalna košarica potrošnika:** $MRS = \\frac{MU_x}{MU_y} = \\frac{P_x}{P_y}$ ob proračunski omejitvi $P_x X + P_y Y = I$.
- **Cenovna elastičnost povpraševanja:** $E_p = \\frac{dQ}{dP} \\cdot \\frac{P}{Q}$.
- **Popolna konkurenca:** podjetje maksimira dobiček pri $P = MC$ (če $P \\ge AVC$ na kratki rok).
- **Monopol:** maksimizacija dobička pri $MR = MC$; Lernerjev indeks tržne moči $L = \\frac{P - MC}{P} = -\\frac{1}{E_p}$.

## Tipična napaka na kolokviju
Vedno preveri, ali naloga podaja **inverzno funkcijo povpraševanja** $P(Q)$ ali navadno $Q(P)$ — pri monopolu moraš za izračun $TR = P(Q) \\cdot Q$ izraziti $P$ s $Q$.`,
    extractedText:
      "mikroekonomija ekonomska fakulteta ul ef kolokvij izpit naloge elasticnost monopol popolna konkurenca potrosnik mrs mc mr",
    upvotesCount: 84,
    downloadsCount: 540,
    commentsCount: 0,
    status: "published",
    createdAt: NOW - 15 * DAY,
  },
  {
    id: "note-5",
    slug: "slovenscina-matura-esej-in-knjizevna-obdobja",
    title: "Slovenščina: Pregled književnih obdobij in struktura maturitetnega eseja",
    description:
      "Časovnica od antike do sodobne slovenske književnosti, ključni avtorji in dela ter preverjen okvir za pisanje razpravljalnega in interpretativnega eseja.",
    level: "high_school",
    category: "matura",
    institutionSlug: "gimnazija-poljane",
    institutionName: "Gimnazija Poljane",
    institutionShortName: "GimPoljane",
    subjectSlug: "slovenscina",
    subjectName: "Slovenščina",
    yearLevel: "Matura",
    academicYear: "2025/26",
    authorId: "usr-eva",
    authorName: "Eva Mlakar",
    authorUsername: "evamlakar",
    fileType: "pdf",
    fileName: "slovenscina-knjizevna-obdobja-esej.pdf",
    fileSizeBytes: 1_190_000,
    pageCount: 16,
    previewMarkdown: `## Časovnica slovenskih književnih obdobij
1. **Srednji vek:** Brižinski spomeniki (~1000), Celovški in Stiški rokopis.
2. **Reformacija (16. st.):** Primož Trubar (*Katekizem, Abecednik* 1550), Jurij Dalmatin (*Biblija* 1584), Adam Bohorič.
3. **Razsvetljenstvo:** Anton Tomaž Linhart (*Županova Micka*), Valentin Vodnik.
4. **Romantika:** France Prešeren (*Poezije*, *Krst pri Savici*, *Sonetni venec*).
5. **Realizem & naturalizem:** Fran Levstik, Josip Jurčič (*Deseti brat*), Janko Kersnik, Ivan Tavčar.
6. **Moderna:** Ivan Cankar, Oton Župančič, Dragotin Kette, Josip Murn.

## Struktura eseja
- **Uvod (10–15 %):** umestitev del/avtorjev in jasna teza.
- **Jedro (70–75 %):** smiselno razčlenjeni odstavki po smernicah, podprti s konkretnimi dokazi iz besedila (ne obnavljaj vsebine!).
- **Zaključek (10–15 %):** sinteza ugotovitev in navezava na uvodno tezo.`,
    extractedText:
      "slovenscina matura esej knjizevna obdobja preseren cankar trubar linhart romantika realizem moderna",
    upvotesCount: 109,
    downloadsCount: 688,
    commentsCount: 1,
    status: "published",
    createdAt: NOW - 2 * DAY,
  },
  {
    id: "note-6",
    slug: "ul-pf-rimsko-pravo-stvarno-in-obligacijsko-pravo",
    title: "Rimsko pravo: Sistematični povzetek stvarnega in obligacijskega prava",
    description:
      "Skripta po predavanjih prof. Kranjca z latinskimi reki, razlikami med posestjo in lastninsko pravico ter pregledom vseh kontraktov in deliktov.",
    level: "university",
    category: "summary",
    institutionSlug: "ul-pf",
    institutionName: "Pravna fakulteta (UL PF)",
    institutionShortName: "UL PF",
    subjectSlug: "rimsko-pravo",
    subjectName: "Rimsko pravo",
    yearLevel: "1. letnik",
    academicYear: "2025/26",
    authorId: "usr-tim",
    authorName: "Tine Novak",
    authorUsername: "tinenovak",
    fileType: "pdf",
    fileName: "ul-pf-rimsko-pravo-stvarno-obligacijsko.pdf",
    fileSizeBytes: 2_890_000,
    pageCount: 34,
    previewMarkdown: `## Stvarno pravo – temeljne delitve
- **Posest (*possessio*):** dejanska oblast nad stvarjo (*corpus* + *animus possidendi*). Varovana z interdiktno zaščito.
- **Lastninska pravica (*dominium*):** popolna pravna oblast (*uti, frui, abuti*). Pridobitev: originarna (okupacija, priposestvovanje – *usucapio*) ali derivativna (*mancipatio*, *in iure cessio*, *traditio*).

## Obligacijsko pravo – štiri skupine kontraktov
1. **Realni:** *mutuum* (posojilna), *commodatum* (posodbena), *depositum* (shranjevalna), *pignus* (zastavna).
2. **Verbalni:** *stipulatio*.
3. **Literalni:** vpis v gospodarsko knjigo.
4. **Konsenzualni:** *emptio venditio* (kupoprodajna), *locatio conductio*, *societas*, *mandatum*.`,
    extractedText:
      "rimsko pravo pravna fakulteta ul pf stvarno obligacijsko posest lastnina usucapio traditio kontrakti stipulatio emptio venditio",
    upvotesCount: 73,
    downloadsCount: 412,
    commentsCount: 0,
    status: "published",
    createdAt: NOW - 19 * DAY,
  },
  {
    id: "note-7",
    slug: "fizika-gimnazija-mehanika-elektrika-formule",
    title: "Fizika 1.–4. letnik: Zbirka formul in razlag (mehanika, termodinamika, elektrika)",
    description:
      "Vse ključne enačbe za srednješolsko fiziko z enotami SI, razlago pomenov spremenljivk in opozorili na najpogostejše napake pri pretvorbah.",
    level: "high_school",
    category: "notes",
    institutionSlug: "gimnazija-vic",
    institutionName: "Gimnazija Vič",
    institutionShortName: "GimVič",
    subjectSlug: "fizika",
    subjectName: "Fizika",
    yearLevel: "3. letnik",
    academicYear: "2025/26",
    authorId: "usr-matej",
    authorName: "Matej Kos",
    authorUsername: "matejkos",
    fileType: "pdf",
    fileName: "fizika-gimnazija-zbirka-formul.pdf",
    fileSizeBytes: 980_000,
    pageCount: 11,
    previewMarkdown: `## Mehanika
- Enakomerno pospešeno gibanje: $v = v_0 + at$, $s = v_0 t + \\frac{1}{2}at^2$, $v^2 = v_0^2 + 2as$.
- 2. Newtonov zakon: $\\vec{F} = m\\vec{a}$.
- Delo in energija: $A = F s \\cos\\alpha$, $W_k = \\frac{1}{2}mv^2$, $W_p = mgh$.

## Električni tok in vezja
- Ohmov zakon: $I = U / R$, električna moč $P = U \\cdot I = I^2 R$.
- Zaporedna vezava uporov: $R = R_1 + R_2 + \\dots$
- Vzporedna vezava uporov: $\\frac{1}{R} = \\frac{1}{R_1} + \\frac{1}{R_2} + \\dots$`,
    extractedText:
      "fizika gimnazija mehanika newtonov zakon energija elektrika ohmov zakon upori formule",
    upvotesCount: 67,
    downloadsCount: 495,
    commentsCount: 0,
    status: "published",
    createdAt: NOW - 9 * DAY,
  },
  {
    id: "note-8",
    slug: "ul-fe-osnove-elektrotehnike-kirchhoff-thevenin-izmenicni-tok",
    title: "Osnove elektrotehnike: Kirchhoffovi izreki, Thevenin in fazorski račun",
    description:
      "Zapiski in rešeni primeri analize enosmernih ter izmeničnih vezij za 1. letnik UL FE in UM FERI.",
    level: "university",
    category: "notes",
    institutionSlug: "ul-fe",
    institutionName: "Fakulteta za elektrotehniko (UL FE)",
    institutionShortName: "UL FE",
    subjectSlug: "osnove-elektrotehnike",
    subjectName: "Osnove elektrotehnike",
    yearLevel: "1. letnik",
    academicYear: "2025/26",
    authorId: "usr-rok",
    authorName: "Rok Krajnc",
    authorUsername: "rokkrajnc",
    fileType: "pdf",
    fileName: "ul-fe-osnove-elektrotehnike.pdf",
    fileSizeBytes: 2_150_000,
    pageCount: 24,
    previewMarkdown: `## Metoda zank in vozliščnih potencialov
- **1. Kirchhoffov izrek (KZI):** algebrska vsota tokov v vozlišču je 0 ($\\sum I = 0$).
- **2. Kirchhoffov izrek (KNI):** vsota napetosti vzdolž zaključene zanke je 0 ($\\sum U = 0$).

## Theveninov nadomestni vir
1. Odklopi breme na sponkah A–B.
2. Izračunaj napetost prostega teka $U_{Th} = U_{AB0}$.
3. Kratkostiči neodvisne napetostne vire in odpri tokovne vire ter izračunaj nadomestno upornost $R_{Th}$.

## Fazorski račun (izmenična vezja)
- Upor: $\\underline{Z}_R = R$
- Tuljava: $\\underline{Z}_L = j\\omega L$
- Kondenzator: $\\underline{Z}_C = \\frac{1}{j\\omega C} = -\\frac{j}{\\omega C}$`,
    extractedText:
      "osnove elektrotehnike ul fe kirchhoff thevenin fazorji izmenicni tok impedanca tuljava kondenzator",
    upvotesCount: 59,
    downloadsCount: 368,
    commentsCount: 0,
    status: "published",
    createdAt: NOW - 13 * DAY,
  },
];

export const SEED_COMMENTS: NoteComment[] = [
  {
    id: "com-1",
    noteId: "note-1",
    authorId: "usr-marko",
    authorName: "Marko P.",
    authorUsername: "markop",
    body: "Pregled 6 korakov za potek funkcije mi je rešil predmaturitetni test, hvala!",
    createdAt: NOW - 2 * DAY,
  },
  {
    id: "com-2",
    noteId: "note-1",
    authorId: "usr-sara",
    authorName: "Sara L.",
    authorUsername: "saral",
    body: "Super pregledno, še posebej opozorilo pri določenem integralu in spremembi predznaka.",
    createdAt: NOW - 1 * DAY,
  },
  {
    id: "com-3",
    noteId: "note-2",
    authorId: "usr-anže",
    authorName: "Anže B.",
    authorUsername: "anzeb",
    body: "Končno razumem LR in RL rotacije pri AVL drevesih. Odlični zapiski!",
    createdAt: NOW - 3 * DAY,
  },
  {
    id: "com-4",
    noteId: "note-3",
    authorId: "usr-klara",
    authorName: "Klara M.",
    authorUsername: "klaram",
    body: "Zelo lepo ločeni koraki celičnega dihanja po lokacijah v celici.",
    createdAt: NOW - 5 * DAY,
  },
  {
    id: "com-5",
    noteId: "note-5",
    authorId: "usr-david",
    authorName: "David R.",
    authorUsername: "davidr",
    body: "Super časovnica za hitro ponavljanje dan pred ustnim delom mature.",
    createdAt: NOW - 1 * DAY,
  },
];
