export type GameDifficulty = "easy" | "medium" | "hard";
export type GameMode = "classic" | "daily";

export interface SlovenianTown {
  id: string;
  name: string;
  region: string;
  latitude: number;
  longitude: number;
  tier: GameDifficulty;
  fact: string;
}

export const ROUNDS_PER_GAME = 10;
export const MAX_POINTS_PER_ROUND = 1000;
export const MAX_TOTAL_SCORE = ROUNDS_PER_GAME * MAX_POINTS_PER_ROUND;
export const PERFECT_HIT_THRESHOLD_KM = 3.0;

/**
 * Curated dataset of Slovenian cities and towns across all 12 statistical regions.
 * Coordinates are WGS84 (EPSG:4326) town-center coordinates.
 */
export const SLOVENIAN_TOWNS: SlovenianTown[] = [
  // === EASY: Major & widely recognized cities (24) ===
  {
    id: "ljubljana",
    name: "Ljubljana",
    region: "Osrednjeslovenska",
    latitude: 46.0569,
    longitude: 14.5058,
    tier: "easy",
    fact: "Glavno mesto Slovenije in največje univerzitetno središče v državi.",
  },
  {
    id: "maribor",
    name: "Maribor",
    region: "Podravska",
    latitude: 46.5547,
    longitude: 15.6459,
    tier: "easy",
    fact: "Drugo največje slovensko mesto ob reki Dravi z najstarejšo trto na svetu.",
  },
  {
    id: "celje",
    name: "Celje",
    region: "Savinjska",
    latitude: 46.2309,
    longitude: 15.2604,
    tier: "easy",
    fact: "Knežje mesto ob sotočju Savinje in Voglajne pod Starim gradom.",
  },
  {
    id: "kranj",
    name: "Kranj",
    region: "Gorenjska",
    latitude: 46.2389,
    longitude: 14.3556,
    tier: "easy",
    fact: "Središče Gorenjske nad kanjonom reke Kokre, kjer je ustvarjal France Prešeren.",
  },
  {
    id: "koper",
    name: "Koper",
    region: "Obalno-kraška",
    latitude: 45.5481,
    longitude: 13.7302,
    tier: "easy",
    fact: "Največje obalno mesto, sedež Univerze na Primorskem in edino slovensko tovorno pristanišče.",
  },
  {
    id: "velenje",
    name: "Velenje",
    region: "Savinjska",
    latitude: 46.3592,
    longitude: 15.1103,
    tier: "easy",
    fact: "Mlado modernistično mesto v Šaleški dolini ob Velenjskem jezeru.",
  },
  {
    id: "novo-mesto",
    name: "Novo mesto",
    region: "Jugovzhodna Slovenija",
    latitude: 45.804,
    longitude: 15.1689,
    tier: "easy",
    fact: "Dolenjska prestolnica v objemu zanke reke Krke, znana po situlah.",
  },
  {
    id: "ptuj",
    name: "Ptuj",
    region: "Podravska",
    latitude: 46.42,
    longitude: 15.8702,
    tier: "easy",
    fact: "Najstarejše slovensko mesto, poznano po Kurentovanju in rimski Poetovioni.",
  },
  {
    id: "nova-gorica",
    name: "Nova Gorica",
    region: "Goriška",
    latitude: 45.956,
    longitude: 13.6484,
    tier: "easy",
    fact: "Mesto vrtnic na zahodu Slovenije, Evropska prestolnica kulture 2025.",
  },
  {
    id: "murska-sobota",
    name: "Murska Sobota",
    region: "Pomurska",
    latitude: 46.6625,
    longitude: 16.1664,
    tier: "easy",
    fact: "Središče Prekmurja in Pomurske regije na severovzhodu države.",
  },
  {
    id: "kamnik",
    name: "Kamnik",
    region: "Osrednjeslovenska",
    latitude: 46.2259,
    longitude: 14.6121,
    tier: "easy",
    fact: "Srednjeveško mesto pod Kamniško-Savinjskimi Alpami in Veliko planino.",
  },
  {
    id: "jesenice",
    name: "Jesenice",
    region: "Gorenjska",
    latitude: 46.4306,
    longitude: 14.0669,
    tier: "easy",
    fact: "Mesto jekla in hokeja v Zgornjesavski dolini pod Karavankami.",
  },
  {
    id: "domzale",
    name: "Domžale",
    region: "Osrednjeslovenska",
    latitude: 46.1377,
    longitude: 14.5937,
    tier: "easy",
    fact: "Živahno mesto ob Kamniški Bistrici, zgodovinsko znano po slamnikarstvu.",
  },
  {
    id: "skofja-loka",
    name: "Škofja Loka",
    region: "Gorenjska",
    latitude: 46.1655,
    longitude: 14.3063,
    tier: "easy",
    fact: "Eno najbolje ohranjenih srednjeveških mest v Sloveniji, dom Škofjeloškega pasijona.",
  },
  {
    id: "trbovlje",
    name: "Trbovlje",
    region: "Zasavska",
    latitude: 46.155,
    longitude: 15.0533,
    tier: "easy",
    fact: "Osrednje zasavsko mesto z bogato rudarsko in industrijsko dediščino.",
  },
  {
    id: "izola",
    name: "Izola",
    region: "Obalno-kraška",
    latitude: 45.5369,
    longitude: 13.6619,
    tier: "easy",
    fact: "Nekdanje ribiško otoško mesto med Koprom in Piranom.",
  },
  {
    id: "piran",
    name: "Piran",
    region: "Obalno-kraška",
    latitude: 45.5283,
    longitude: 13.5683,
    tier: "easy",
    fact: "Beneški biser na rtu polotoka, rojstni kraj violinista Giuseppeja Tartinija.",
  },
  {
    id: "postojna",
    name: "Postojna",
    region: "Primorsko-notranjska",
    latitude: 45.7744,
    longitude: 14.2153,
    tier: "easy",
    fact: "Svetovno znana po Postojnski jami in človeški ribici.",
  },
  {
    id: "bled",
    name: "Bled",
    region: "Gorenjska",
    latitude: 46.3683,
    longitude: 14.1146,
    tier: "easy",
    fact: "Alpski biser z znamenitim otokom sredi jezera in gradom na pečini.",
  },
  {
    id: "kocevje",
    name: "Kočevje",
    region: "Jugovzhodna Slovenija",
    latitude: 45.6433,
    longitude: 14.8633,
    tier: "easy",
    fact: "Središče prostranih kočevskih gozdov in ena največjih občin po površini.",
  },
  {
    id: "slovenj-gradec",
    name: "Slovenj Gradec",
    region: "Koroška",
    latitude: 46.5103,
    longitude: 15.0806,
    tier: "easy",
    fact: "Kulturno središče Koroške in mesto glasnik miru ZN.",
  },
  {
    id: "krsko",
    name: "Krško",
    region: "Posavska",
    latitude: 45.9592,
    longitude: 15.4917,
    tier: "easy",
    fact: "Posavsko središče ob Savi, znano po energetiki in Juriju Dalmatinu.",
  },
  {
    id: "brezice",
    name: "Brežice",
    region: "Posavska",
    latitude: 45.9033,
    longitude: 15.5911,
    tier: "easy",
    fact: "Mesto ob sotočju Save in Krke z znamenitim vodovodnim stolpom in gradom.",
  },
  {
    id: "lendava",
    name: "Lendava",
    region: "Pomurska",
    latitude: 46.5649,
    longitude: 16.4509,
    tier: "easy",
    fact: "Najbolj vzhodno slovensko mesto pod vinorodnimi Lendavskimi goricami.",
  },

  // === MEDIUM: Well-known regional towns (30) ===
  {
    id: "ajdovscina",
    name: "Ajdovščina",
    region: "Goriška",
    latitude: 45.886,
    longitude: 13.9095,
    tier: "medium",
    fact: "Središče Vipavske doline, znano po burji in rimski trdnjavi Castra.",
  },
  {
    id: "idrija",
    name: "Idrija",
    region: "Goriška",
    latitude: 46.0028,
    longitude: 14.0306,
    tier: "medium",
    fact: "Unescovo mesto z bogato dediščino rudnika živega srebra in idrijske čipke.",
  },
  {
    id: "tolmin",
    name: "Tolmin",
    region: "Goriška",
    latitude: 46.183,
    longitude: 13.7332,
    tier: "medium",
    fact: "Središče Posočja ob sotočju Soče in Tolminke, blizu Tolminskih korit.",
  },
  {
    id: "bovec",
    name: "Bovec",
    region: "Goriška",
    latitude: 46.3379,
    longitude: 13.5524,
    tier: "medium",
    fact: "Prestolnica adrenalinskih športov v Zgornjem Posočju pod Kaninom.",
  },
  {
    id: "kranjska-gora",
    name: "Kranjska Gora",
    region: "Gorenjska",
    latitude: 46.4845,
    longitude: 13.7857,
    tier: "medium",
    fact: "Znano alpsko smučarsko središče blizu tromeje z Avstrijo in Italijo.",
  },
  {
    id: "radovljica",
    name: "Radovljica",
    region: "Gorenjska",
    latitude: 46.3444,
    longitude: 14.1744,
    tier: "medium",
    fact: "Mesto čebelarstva in čokolade s slikovitim Linhartovim trgom.",
  },
  {
    id: "bohinjska-bistrica",
    name: "Bohinjska Bistrica",
    region: "Gorenjska",
    latitude: 46.2722,
    longitude: 13.9533,
    tier: "medium",
    fact: "Glavno naselje Bohinja, vhod v dolino Bohinjskega jezera.",
  },
  {
    id: "sezana",
    name: "Sežana",
    region: "Obalno-kraška",
    latitude: 45.7092,
    longitude: 13.8733,
    tier: "medium",
    fact: "Središče Krasa, povezano s pesnikom Srečkom Kosovelom in kobilarno Lipica.",
  },
  {
    id: "ilirska-bistrica",
    name: "Ilirska Bistrica",
    region: "Primorsko-notranjska",
    latitude: 45.5676,
    longitude: 14.2457,
    tier: "medium",
    fact: "Mesto pod Snežnikom na južnem robu Notranjske.",
  },
  {
    id: "cerknica",
    name: "Cerknica",
    region: "Primorsko-notranjska",
    latitude: 45.7931,
    longitude: 14.3625,
    tier: "medium",
    fact: "Znana po presihajočem Cerkniškem jezeru in pustnih Butalcih.",
  },
  {
    id: "ribnica",
    name: "Ribnica",
    region: "Jugovzhodna Slovenija",
    latitude: 45.7389,
    longitude: 14.7275,
    tier: "medium",
    fact: "Zibelka slovenske suhe robe in lončarstva na Dolenjskem.",
  },
  {
    id: "crnomelj",
    name: "Črnomelj",
    region: "Jugovzhodna Slovenija",
    latitude: 45.5711,
    longitude: 15.1889,
    tier: "medium",
    fact: "Največje mesto Bele krajine ob sotočju Lahinje in Dobličice.",
  },
  {
    id: "metlika",
    name: "Metlika",
    region: "Jugovzhodna Slovenija",
    latitude: 45.6472,
    longitude: 15.3142,
    tier: "medium",
    fact: "Belokranjsko mesto ob Kolpi, dom prve slovenske gasilske čete.",
  },
  {
    id: "trebnje",
    name: "Trebnje",
    region: "Jugovzhodna Slovenija",
    latitude: 45.9042,
    longitude: 15.0217,
    tier: "medium",
    fact: "Dolenjsko mesto ob reki Temenici, znano po Galeriji likovnih samorastnikov.",
  },
  {
    id: "litija",
    name: "Litija",
    region: "Zasavska",
    latitude: 46.0586,
    longitude: 14.8225,
    tier: "medium",
    fact: "Mesto ob Savi v bližini geometričnega središča Slovenije (GEOSS).",
  },
  {
    id: "grosuplje",
    name: "Grosuplje",
    region: "Osrednjeslovenska",
    latitude: 45.9556,
    longitude: 14.6589,
    tier: "medium",
    fact: "Hitro rastoče mesto jugovzhodno od Ljubljane blizu Županove jame.",
  },
  {
    id: "vrhnika",
    name: "Vrhnika",
    region: "Osrednjeslovenska",
    latitude: 45.9635,
    longitude: 14.2948,
    tier: "medium",
    fact: "Rojstni kraj pisatelja Ivana Cankarja pri izvirih reke Ljubljanice.",
  },
  {
    id: "logatec",
    name: "Logatec",
    region: "Osrednjeslovenska",
    latitude: 45.9144,
    longitude: 14.2258,
    tier: "medium",
    fact: "Staro prometno križišče med Ljubljansko kotlino in Notranjsko.",
  },
  {
    id: "zagorje-ob-savi",
    name: "Zagorje ob Savi",
    region: "Zasavska",
    latitude: 46.1318,
    longitude: 14.9969,
    tier: "medium",
    fact: "Zasavsko mesto z bogato rudarsko in športno tradicijo.",
  },
  {
    id: "hrastnik",
    name: "Hrastnik",
    region: "Zasavska",
    latitude: 46.1461,
    longitude: 15.0814,
    tier: "medium",
    fact: "Zasavski kraj, daleč naokoli znan po Steklarni Hrastnik.",
  },
  {
    id: "lasko",
    name: "Laško",
    region: "Savinjska",
    latitude: 46.1544,
    longitude: 15.2356,
    tier: "medium",
    fact: "Zdraviliško mesto ob Savinji s skoraj 200-letno pivovarsko tradicijo.",
  },
  {
    id: "zalec",
    name: "Žalec",
    region: "Savinjska",
    latitude: 46.2515,
    longitude: 15.1639,
    tier: "medium",
    fact: "Središče Spodnje Savinjske doline in hmeljarstva s prvo pivsko fontano na svetu.",
  },
  {
    id: "slovenska-bistrica",
    name: "Slovenska Bistrica",
    region: "Podravska",
    latitude: 46.3928,
    longitude: 15.5744,
    tier: "medium",
    fact: "Mesto na južnem vznožju Pohorja z renesančnim gradom.",
  },
  {
    id: "slovenske-konjice",
    name: "Slovenske Konjice",
    region: "Savinjska",
    latitude: 46.3367,
    longitude: 15.4258,
    tier: "medium",
    fact: "Slikovito mesto pod Konjiško goro blizu Žičke kartuzije.",
  },
  {
    id: "rogaska-slatina",
    name: "Rogaška Slatina",
    region: "Savinjska",
    latitude: 46.2375,
    longitude: 15.6397,
    tier: "medium",
    fact: "Znamenito zdravilišče z mineralno vodo Donat Mg in kristalno steklarno.",
  },
  {
    id: "sevnica",
    name: "Sevnica",
    region: "Posavska",
    latitude: 46.0078,
    longitude: 15.3156,
    tier: "medium",
    fact: "Posavsko mesto ob Savi s slikovitim gradom na vzpetini.",
  },
  {
    id: "ravne-na-koroskem",
    name: "Ravne na Koroškem",
    region: "Koroška",
    latitude: 46.5431,
    longitude: 14.9692,
    tier: "medium",
    fact: "Največje mesto v Mežiški dolini z dolgo železarsko tradicijo.",
  },
  {
    id: "dravograd",
    name: "Dravograd",
    region: "Koroška",
    latitude: 46.5881,
    longitude: 15.0192,
    tier: "medium",
    fact: "Stičišče treh koroških dolin ob sotočju Drave, Meže in Mislinje.",
  },
  {
    id: "ormoz",
    name: "Ormož",
    region: "Podravska",
    latitude: 46.4114,
    longitude: 16.1544,
    tier: "medium",
    fact: "Vinorodno mesto nad Dravo na stiku Prlekije in Slovenskih goric.",
  },
  {
    id: "ljutomer",
    name: "Ljutomer",
    region: "Pomurska",
    latitude: 46.5208,
    longitude: 16.1975,
    tier: "medium",
    fact: "Srce Prlekije, kraj prvega slovenskega tabora in kasaškega športa.",
  },
  {
    id: "gornja-radgona",
    name: "Gornja Radgona",
    region: "Pomurska",
    latitude: 46.6733,
    longitude: 15.9922,
    tier: "medium",
    fact: "Mesto sejmov in penine ob reki Muri na meji z Avstrijo.",
  },
  {
    id: "sentjur",
    name: "Šentjur",
    region: "Savinjska",
    latitude: 46.2172,
    longitude: 15.3975,
    tier: "medium",
    fact: "Mesto vzhodno od Celja, povezano s skladateljsko družino Ipavec.",
  },

  // === HARD: Smaller towns & municipalities across all regions (30) ===
  {
    id: "kobarid",
    name: "Kobarid",
    region: "Goriška",
    latitude: 46.2475,
    longitude: 13.5792,
    tier: "hard",
    fact: "Posoški kraj, znan po Kobariškem muzeju 1. svetovne vojne in vrhunski kulinariki.",
  },
  {
    id: "kanal-ob-soci",
    name: "Kanal ob Soči",
    region: "Goriška",
    latitude: 46.0886,
    longitude: 13.6397,
    tier: "hard",
    fact: "Znamenit po visokem mostu čez smaragdno reko Sočo in skokih z njega.",
  },
  {
    id: "vipava",
    name: "Vipava",
    region: "Goriška",
    latitude: 45.8467,
    longitude: 13.9631,
    tier: "hard",
    fact: "Kraj z edinim deltastim kraškim izvirom v Evropi in številnimi mostički.",
  },
  {
    id: "divaca",
    name: "Divača",
    region: "Obalno-kraška",
    latitude: 45.6822,
    longitude: 13.9703,
    tier: "hard",
    fact: "Kraško železniško vozlišče v neposredni bližini Škocjanskih jam.",
  },
  {
    id: "pivka",
    name: "Pivka",
    region: "Primorsko-notranjska",
    latitude: 45.6828,
    longitude: 14.1958,
    tier: "hard",
    fact: "Notranjsko središče s Parkom vojaške zgodovine in presihajočimi jezeri.",
  },
  {
    id: "trzic",
    name: "Tržič",
    region: "Gorenjska",
    latitude: 46.3636,
    longitude: 14.3106,
    tier: "hard",
    fact: "Gorenjsko mesto pod Ljubeljem, tradicionalno znano po čevljarstvu.",
  },
  {
    id: "zelezniki",
    name: "Železniki",
    region: "Gorenjska",
    latitude: 46.2256,
    longitude: 14.1706,
    tier: "hard",
    fact: "Mesto v Selški dolini s starim plavžem in tradicijo klekljanja.",
  },
  {
    id: "ziri",
    name: "Žiri",
    region: "Gorenjska",
    latitude: 46.0481,
    longitude: 14.1072,
    tier: "hard",
    fact: "Kraj na stiku Gorenjske, Primorske in Notranjske, znan po Alpini in čipkah.",
  },
  {
    id: "cerkno",
    name: "Cerkno",
    region: "Goriška",
    latitude: 46.1289,
    longitude: 13.9894,
    tier: "hard",
    fact: "Znano po pustni Laufariji, Partizanski bolnici Franja in smučišču.",
  },
  {
    id: "ivancna-gorica",
    name: "Ivančna Gorica",
    region: "Osrednjeslovenska",
    latitude: 45.9383,
    longitude: 14.8044,
    tier: "hard",
    fact: "Dolenjsko-osrednjeslovensko središče blizu cistercijanskega samostana Stična.",
  },
  {
    id: "medvode",
    name: "Medvode",
    region: "Osrednjeslovenska",
    latitude: 46.1422,
    longitude: 14.4111,
    tier: "hard",
    fact: "Kraj ob sotočju Save in Sore severozahodno od Ljubljane.",
  },
  {
    id: "zuzemberk",
    name: "Žužemberk",
    region: "Jugovzhodna Slovenija",
    latitude: 45.8339,
    longitude: 14.9292,
    tier: "hard",
    fact: "Središče Suhe krajine z mogočnim gradom nad lehnjakovimi pragovi Krke.",
  },
  {
    id: "sentjernej",
    name: "Šentjernej",
    region: "Jugovzhodna Slovenija",
    latitude: 45.8431,
    longitude: 15.3378,
    tier: "hard",
    fact: "Dolenjski kraj pod Gorjanci, znan po petelinu in kartuziji Pleterje.",
  },
  {
    id: "semic",
    name: "Semič",
    region: "Jugovzhodna Slovenija",
    latitude: 45.6542,
    longitude: 15.1822,
    tier: "hard",
    fact: "Vinorodni kraj na severozahodu Bele krajine pod Semiško goro.",
  },
  {
    id: "radece",
    name: "Radeče",
    region: "Posavska",
    latitude: 46.0672,
    longitude: 15.1844,
    tier: "hard",
    fact: "Kraj ob Savi z bogato tradicijo splavarstva in papirništva.",
  },
  {
    id: "mozirje",
    name: "Mozirje",
    region: "Savinjska",
    latitude: 46.3394,
    longitude: 14.9633,
    tier: "hard",
    fact: "Vstop v Zgornjo Savinjsko dolino, znano po cvetličnem parku Mozirski gaj.",
  },
  {
    id: "solcava",
    name: "Solčava",
    region: "Savinjska",
    latitude: 46.42,
    longitude: 14.6928,
    tier: "hard",
    fact: "Gorska občina v objemu Logarske doline in Kamniško-Savinjskih Alp.",
  },
  {
    id: "sostanj",
    name: "Šoštanj",
    region: "Savinjska",
    latitude: 46.3794,
    longitude: 15.0489,
    tier: "hard",
    fact: "Nekdanje usnjarsko mesto v Šaleški dolini ob Termoelektrarni Šoštanj.",
  },
  {
    id: "zrece",
    name: "Zreče",
    region: "Savinjska",
    latitude: 46.3742,
    longitude: 15.3858,
    tier: "hard",
    fact: "Zdraviliško mesto pod smučarskim središčem Rogla.",
  },
  {
    id: "podcetrtek",
    name: "Podčetrtek",
    region: "Savinjska",
    latitude: 46.1569,
    longitude: 15.5986,
    tier: "hard",
    fact: "Obsoteljski kraj s Termami Olimia in enim najstarejših lekarniških samostanov.",
  },
  {
    id: "crna-na-koroskem",
    name: "Črna na Koroškem",
    region: "Koroška",
    latitude: 46.4706,
    longitude: 14.85,
    tier: "hard",
    fact: "Koroški kraj pod Peco, dom številnih vrhunskih alpskih smučarjev.",
  },
  {
    id: "radlje-ob-dravi",
    name: "Radlje ob Dravi",
    region: "Koroška",
    latitude: 46.6142,
    longitude: 15.2264,
    tier: "hard",
    fact: "Središče Dravske doline z vodnim parkom in biološkim bazenom.",
  },
  {
    id: "ruse",
    name: "Ruše",
    region: "Podravska",
    latitude: 46.5394,
    longitude: 15.5158,
    tier: "hard",
    fact: "Mesto ob vznožju Pohorja zahodno od Maribora z letnim gledališčem.",
  },
  {
    id: "lenart",
    name: "Lenart",
    region: "Podravska",
    latitude: 46.5761,
    longitude: 15.8314,
    tier: "hard",
    fact: "Osrednje naselje Slovenskih goric severovzhodno od Maribora.",
  },
  {
    id: "radenci",
    name: "Radenci",
    region: "Pomurska",
    latitude: 46.642,
    longitude: 16.0378,
    tier: "hard",
    fact: "Znameniti po mineralni vodi Radenska s tremi srci in maratonu.",
  },
  {
    id: "beltinci",
    name: "Beltinci",
    region: "Pomurska",
    latitude: 46.6053,
    longitude: 16.2406,
    tier: "hard",
    fact: "Prekmurski kraj z baročnim gradom in tradicijo folklornega festivala.",
  },
  {
    id: "moravske-toplice",
    name: "Moravske Toplice",
    region: "Pomurska",
    latitude: 46.6833,
    longitude: 16.2208,
    tier: "hard",
    fact: "Priljubljeno prekmursko termalno središče s črno termo-mineralno vodo.",
  },
  {
    id: "jezersko",
    name: "Jezersko",
    region: "Gorenjska",
    latitude: 46.3944,
    longitude: 14.5064,
    tier: "hard",
    fact: "Idilična alpska dolina s Planšarskim jezerom ob meji z Avstrijo.",
  },
  {
    id: "borovnica",
    name: "Borovnica",
    region: "Osrednjeslovenska",
    latitude: 45.9158,
    longitude: 14.3631,
    tier: "hard",
    fact: "Kraj na robu Ljubljanskega barja, znan po borovnicah in nekdanjem viaduktu.",
  },
  {
    id: "polzela",
    name: "Polzela",
    region: "Savinjska",
    latitude: 46.2806,
    longitude: 15.0736,
    tier: "hard",
    fact: "Savinjski kraj pod gradom Komenda, znan po bogati nogavičarski zgodovini.",
  },
];

export function getTownPool(difficulty: GameDifficulty): SlovenianTown[] {
  if (difficulty === "easy") {
    return SLOVENIAN_TOWNS.filter((t) => t.tier === "easy");
  }
  if (difficulty === "medium") {
    return SLOVENIAN_TOWNS.filter((t) => t.tier === "easy" || t.tier === "medium");
  }
  return SLOVENIAN_TOWNS;
}

/** Deterministic PRNG (Mulberry32) for daily challenges */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getTodayDailyKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function pickTownsForGame(
  mode: GameMode,
  difficulty: GameDifficulty,
  count = ROUNDS_PER_GAME,
  dailyKey?: string
): SlovenianTown[] {
  const pool =
    mode === "daily" ? [...SLOVENIAN_TOWNS] : [...getTownPool(difficulty)];
  const rng =
    mode === "daily"
      ? mulberry32(hashString(`zapiski-slovenija-${dailyKey ?? getTodayDailyKey()}`))
      : Math.random;

  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, Math.min(count, pool.length));
}

export function calculateRoundScore(distanceKm: number): number {
  if (distanceKm <= PERFECT_HIT_THRESHOLD_KM) {
    return MAX_POINTS_PER_ROUND;
  }
  const adjusted = distanceKm - PERFECT_HIT_THRESHOLD_KM;
  const raw = MAX_POINTS_PER_ROUND * Math.exp(-adjusted / 32);
  return Math.max(0, Math.min(MAX_POINTS_PER_ROUND, Math.round(raw)));
}

export function getAccuracyFeedback(distanceKm: number): {
  label: string;
  tone: "perfect" | "great" | "good" | "ok" | "far";
  emoji: string;
} {
  if (distanceKm <= PERFECT_HIT_THRESHOLD_KM) {
    return { label: "Zadetek v polno!", tone: "perfect", emoji: "🎯" };
  }
  if (distanceKm <= 10) {
    return { label: "Odlično!", tone: "great", emoji: "🟩" };
  }
  if (distanceKm <= 25) {
    return { label: "Zelo blizu!", tone: "good", emoji: "🟨" };
  }
  if (distanceKm <= 50) {
    return { label: "Solidno", tone: "ok", emoji: "🟧" };
  }
  return { label: "Malo mimo", tone: "far", emoji: "🟥" };
}

export function formatKm(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1).replace(".", ",")} km`;
}

export const DIFFICULTY_META: Record<
  GameDifficulty,
  { label: string; shortDesc: string; badgeClass: string }
> = {
  easy: {
    label: "Lahko",
    shortDesc: "24 največjih in najbolj znanih mest · z imeni regij",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  medium: {
    label: "Srednje",
    shortDesc: "56 večjih in regionalnih krajev · obrisi regij",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  hard: {
    label: "Težko",
    shortDesc: "86 krajev po vsej Sloveniji · slepa karta brez imen",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
};
