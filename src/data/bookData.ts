import { getSpeechAudioPath, normalizeSpeechText, resolveVoiceId } from './speechAssets';
import { BookTopic, HatCard, QuizQuestion, DachCountryFact, TextbookPage } from '../types';

export const BOOK_METADATA = {
  title: 'Deutsch mit Spaß und Quatsch',
  subtitle: 'Современный интерактивный учебник немецкого языка для школьников',
  authors: ['Alina Wlasowa', 'Ekaterina Rabogoschwili'],
  authorsDisplay: 'Alina Wlasowa & Ekaterina Rabogoschwili',
  targetAudience: 'Для школьников 5–9 классов (11–16 лет)',
  level: 'A1 – A2.1 (GERS / CEFR)',
  motto: 'Lerne Deutsch mit einem Lächeln! (Учи немецкий с улыбкой!)',
  publisher: 'Junior Deutsch Verlag (Berlin — Wien — Zürich)',
  year: '2026',
  isbn: '978-3-948821-04-2',
  bbk: '81.2Нем-922',
  udk: '811.112.2(075.3)',
  pageCount: 120,
  fullAnnotationParagraphs: [
    '„Deutsch mit Spaß und Quatsch“ — это современный, интерактивный и методически выверенный учебник немецкого языка для школьников средней школы. Он разработан с целью сделать процесс овладения иностранным языком естественным, увлекательным и свободным от психологических барьеров («Keine Angst vor Fehlern!»).',
    'Тематическое наполнение курса точно созвучно реальным интересам современного подростка: школьная жизнь и перемены, друзья и компании, семья и домашние питомцы, любимая музыка, видеоигры, блогинг, спорт, уличная еда и праздники в немецкоязычных странах (DACH).',
    'Лексический и грамматический материал подается через живые ситуативные диалоги, иллюстрированные комиксы, молодежные мемы, мини-расследования и игровые механики. Каждая глава включает практический разговорный модуль («Wortschatzkiste»), наглядные правила-схемы без заумной терминологии, а также задания для парной и групповой работы.',
    'Особое внимание уделено подлинной разговорной речи сверстников из Германии, Австрии и Швейцарии — школьники учатся не книжным архаизмам, а живому языку, на котором говорят в Берлине, Мюнхене, Вене и Цюрихе. В учебник интегрирован удобный фонетический практикум с аудио-озвучкой носителями языка.',
    'Издание соответствует требованиям общеевропейских компетенций владения иностранным языком (CEFR / GERS уровня A1–A2) и может использоваться как основной учебник для 5–9 классов, в качестве элективного курса, а также для самостоятельного изучения с родителями или репетитором.'
  ],
  keyFeatures: [
    {
      title: 'Без страха ошибаться',
      subtitle: 'Keine Angst vor Fehlern!',
      description: 'Игровая подача снимает психологический барьер: ошибки — это просто весёлая часть учебного процесса.',
      icon: 'Smile'
    },
    {
      title: 'Темы подростковой жизни',
      subtitle: 'Echte Schulthemen',
      description: 'Музыка, игры, мемы, соцсети, дружба и школьные будни вместо скучных академических текстов.',
      icon: 'Sparkles'
    },
    {
      title: 'Живая разговорная речь',
      subtitle: 'Sprechen wie echte Teenies',
      description: 'Диалоги, комиксы и фразы, которые реально используются в повседневном общении сверстников в DACH-странах.',
      icon: 'MessageCircle'
    },
    {
      title: 'Страноведение DACH',
      subtitle: 'Deutschland, Österreich, Schweiz',
      description: 'Любопытные и забавные факты о культуре, традициях и городах трёх немецкоязычных стран.',
      icon: 'Globe2'
    }
  ]
};

export const BOOK_TOPICS: BookTopic[] = [
  {
    id: 'schule',
    titleRu: 'Школа',
    titleDe: 'Die Schule & Schulalltag',
    icon: 'GraduationCap',
    description: 'Школьное расписание, любимые и нелюбимые предметы, забавные перемены и школьный сленг.',
    funFact: 'В Германии лучшая школьная оценка — это 1 (sehr gut), а худшая — 6 (ungenügend)!',
    sampleWords: [
      { de: 'die Pause', ru: 'перемена', phonetic: 'ди пáузэ' },
      { de: 'das Lieblingsfach', ru: 'любимый предмет', phonetic: 'дас ли́блингсфах' },
      { de: 'die Hausaufgaben', ru: 'домашние задания', phonetic: 'ди хáусауфгабэн' },
      { de: 'keine Lust!', ru: 'неохота / лень!', phonetic: 'кáйнэ луст' }
    ]
  },
  {
    id: 'freunde',
    titleRu: 'Друзья',
    titleDe: 'Freunde & Meine Clique',
    icon: 'Users',
    description: 'Как познакомиться, договориться о встрече, пошутить и рассказать о лучшем друге.',
    funFact: 'Немцы часто называют близкого друга "Kumpel" (приятель) или "bester Freund".',
    sampleWords: [
      { de: 'der Kumpel', ru: 'приятель, бро', phonetic: 'дэр кýмпель' },
      { de: 'zusammen abhängen', ru: 'тусить вместе', phonetic: 'цузáмен áбхенген' },
      { de: 'Wie geht’s?', ru: 'Как дела?', phonetic: 'ви гейтс' },
      { de: 'Alles klar!', ru: 'Всё ясно / порядок!', phonetic: 'áллес кляр' }
    ]
  },
  {
    id: 'familie',
    titleRu: 'Семья',
    titleDe: 'Familie & Haustiere',
    icon: 'Heart',
    description: 'Родители, братья, сёстры и любимые питомцы: от забавных котиков до лающих собак.',
    funFact: 'Самая популярная кличка собак в Германии — Bello или Luna!',
    sampleWords: [
      { de: 'die Geschwister', ru: 'братья и сестры', phonetic: 'ди гешви́стэр' },
      { de: 'das Haustier', ru: 'домашний питомец', phonetic: 'дас хáустир' },
      { de: 'nervig', ru: 'раздражающий / бесячий', phonetic: 'нéрвих' },
      { de: 'lieb haben', ru: 'любить / обожать', phonetic: 'либ хáбэн' }
    ]
  },
  {
    id: 'hobbys',
    titleRu: 'Хобби',
    titleDe: 'Hobbys & Freizeit',
    icon: 'Palette',
    description: 'Чем заняться после уроков: рисование, скейты, кулинария и творчество.',
    funFact: 'Слово "Freizeitstress" (стресс от слишком большого числа кружков и хобби) придумали именно в Германии.',
    sampleWords: [
      { de: 'Spaß machen', ru: 'доставлять удовольствие', phonetic: 'шпас мáхен' },
      { de: 'chillen', ru: 'отдыхать, чилить', phonetic: 'чи́лен' },
      { de: 'zeichnen', ru: 'рисовать', phonetic: 'цáйхнен' },
      { de: 'Skateboard fahren', ru: 'кататься на скейте', phonetic: 'скéйтборд фáрен' }
    ]
  },
  {
    id: 'musik',
    titleRu: 'Музыка',
    titleDe: 'Musik & Beat',
    icon: 'Headphones',
    description: 'Немецкий поп, рэп, инди, фестивали и плейлисты для учебы с отличным настроением.',
    funFact: 'Песня "99 Luftballons" Нелли — один из самых известных немецких хитов во всём мире.',
    sampleWords: [
      { de: 'der Ohrwurm', ru: 'навязчивая мелодия (букв. ушной червь)', phonetic: 'дэр óрвурм' },
      { de: 'die Kopfhörer', ru: 'наушники', phonetic: 'ди кóпфхёрэр' },
      { de: 'laut aufdrehen', ru: 'врубить на полную громкость', phonetic: 'лáут áуфдрейен' },
      { de: 'das Lied', ru: 'песня', phonetic: 'дас лид' }
    ]
  },
  {
    id: 'sport',
    titleRu: 'Спорт',
    titleDe: 'Sport & Action',
    icon: 'Trophy',
    description: 'Футбол (Бундеслига!), плавание, велосипедные прогулки и командные турниры.',
    funFact: 'В Германии зарегистрировано более 24 000 футбольных клубов!',
    sampleWords: [
      { de: 'der Fußball', ru: 'футбол', phonetic: 'дэр фýсбаль' },
      { de: 'das Tor schießen', ru: 'забить гол', phonetic: 'дас тор ши́сэн' },
      { de: 'gewinnen', ru: 'побеждать', phonetic: 'геви́нен' },
      { de: 'trainieren', ru: 'тренироваться', phonetic: 'трени́рен' }
    ]
  },
  {
    id: 'spiele',
    titleRu: 'Игры',
    titleDe: 'Gaming & Zocken',
    icon: 'Gamepad2',
    description: 'Видеоигры, настолки ("Brettspiele") и квесты для изучения лексики без скуки.',
    funFact: 'В Кёльне каждый год проходит крупнейшая в мире выставка видеоигр Gamescom!',
    sampleWords: [
      { de: 'zocken', ru: 'рубиться в видеоигры', phonetic: 'цóкэн' },
      { de: 'das Level schaffen', ru: 'пройти уровень', phonetic: 'дас лéвел шáфен' },
      { de: 'das Würfelspiel', ru: 'игра в кости / настолка', phonetic: 'дас вю́рфельшпиль' },
      { de: 'der Highscore', ru: 'рекорд очков', phonetic: 'дэр хáйскор' }
    ]
  },
  {
    id: 'reisen',
    titleRu: 'Путешествия',
    titleDe: 'Reisen & Abenteuer',
    icon: 'Compass',
    description: 'Путешествия на поезде ICE по Альпам, замки Баварии и поездка в Берлин.',
    funFact: 'В Германии более 25 000 замков и крепостей!',
    sampleWords: [
      { de: 'der Rucksack', ru: 'рюкзак', phonetic: 'дэр рýкзак' },
      { de: 'die Fahrkarte', ru: 'билет на проезд', phonetic: 'ди фáркарте' },
      { de: 'Gute Reise!', ru: 'Счастливого пути!', phonetic: 'гýтэ рáйзэ' },
      { de: 'das Abenteuer', ru: 'приключение', phonetic: 'дас áбентойер' }
    ]
  },
  {
    id: 'feiertage',
    titleRu: 'Праздники',
    titleDe: 'Feste & Feiertage',
    icon: 'PartyPopper',
    description: 'Дни рождения, Рождество, Пасха и Новый год: поздравления, подарки и праздничные традиции немецкоязычных стран.',
    funFact: 'Немецкое «Alles Gute!» буквально означает «Всего хорошего!» — добавь «zum Geburtstag!», и получится поздравление с днём рождения.',
    sampleWords: [
      { de: 'der Geburtstag', ru: 'день рождения', phonetic: 'дэр гебýртстак' },
      { de: 'das Geschenk', ru: 'подарок', phonetic: 'дас гешéнк' },
      { de: 'Frohe Weihnachten!', ru: 'Счастливого Рождества!', phonetic: 'фрóэ вáйнахтэн' },
      { de: 'Frohes neues Jahr!', ru: 'С Новым годом!', phonetic: 'фрóэс нóйэс яр' }
    ]
  },
  {
    id: 'socialmedia',
    titleRu: 'Социальные сети',
    titleDe: 'Social Media & Chats',
    icon: 'Share2',
    description: 'Смайлики, чат-сокращения на немецком, мемы и как общаться в директе.',
    funFact: 'Немецкие подростки сокращают слова в чате, например: "LG" = Liebe Grüße, "kA" = keine Ahnung!',
    sampleWords: [
      { de: 'das Foto posten', ru: 'выложить фото', phonetic: 'дас фóто пóстэн' },
      { de: 'die Sprachnachricht', ru: 'голосовое сообщение', phonetic: 'ди шпрáхнахрихт' },
      { de: 'keine Ahnung (kA)', ru: 'без понятия', phonetic: 'кáйнэ áнунг' },
      { de: 'Gefällt mir!', ru: 'Мне нравится! (лайк)', phonetic: 'гефéльт мир' }
    ]
  }
];

export const DACH_FACTS: DachCountryFact[] = [
  {
    country: 'Германия (Deutschland)',
    countryDe: 'Deutschland',
    flag: '🇩🇪',
    capital: 'Берлин',
    fact: 'Более 300 сортов хлеба и 1 000 видов колбасок, а также страна изобретения мармеладных мишек Haribo!',
    teenCultureFact: 'В первый день учебного года немецким первоклассникам дарят гигантский конус с конфетами — Schultüte!'
  },
  {
    country: 'Австрия (Österreich)',
    countryDe: 'Österreich',
    flag: '🇦🇹',
    capital: 'Вена',
    fact: 'Родина Моцарта, альпийских лыжных курортов и венского шницеля размером с целую тарелку.',
    teenCultureFact: 'В австрийском немецком картошку называют "Erdäpfel" (земляные яблоки), а помидор — "Paradeiser"!'
  },
  {
    country: 'Швейцария (Die Schweiz)',
    countryDe: 'Die Schweiz',
    flag: '🇨🇭',
    capital: 'Берн',
    fact: 'Здесь 4 официальных языка, самый вкусный шоколад в мире и более 1 500 кристально чистых горных озёр.',
    teenCultureFact: 'Швейцарский немецкий (Schwyzerdütsch) звучит так забавно и самобытно, что немцы иногда включают субтитры!'
  }
];

// Cards for the Interactive Hat ("Интерактивная шляпа")
export const HAT_CARDS: HatCard[] = [
  {
    id: 'hat-1',
    type: 'word',
    german: 'der Quatsch',
    russian: 'Чепуха, ерунда, шуточные шалости',
    pronunciation: 'дэр кватч',
    exampleDe: 'Mach doch keinen Quatsch!',
    exampleRu: 'Не занимайся ерундой! / Хватит шалить!',
    humorNote: 'Главное слово нашего учебника: учимся играючи!',
    category: 'Школьный сленг'
  },
  {
    id: 'hat-2',
    type: 'phrase',
    german: 'Das macht Spaß!',
    russian: 'Это весело! / Это доставляет удовольствие!',
    pronunciation: 'дас махт шпас',
    exampleDe: 'Deutsch lernen macht richtig Spaß!',
    exampleRu: 'Учить немецкий — это по-настоящему весело!',
    humorNote: 'Фраза, которую вы будете говорить на каждом уроке.',
    category: 'Эмоции'
  },
  {
    id: 'hat-3',
    type: 'word',
    german: 'der Kummerspeck',
    russian: 'Лишний вес от заедания грусти (букв. «жирок печали»)',
    pronunciation: 'дэр кýммершпек',
    exampleDe: 'Ich habe heute Schokolade gegessen gegen Kummerspeck.',
    exampleRu: 'Я сегодня ел шоколад против печали.',
    humorNote: 'Одно из самых смешных непереводимых немецких слов!',
    category: 'Забавные слова'
  },
  {
    id: 'hat-4',
    type: 'phrase',
    german: 'Ich verstehe nur Bahnhof',
    russian: 'Я ничегошеньки не понимаю (букв. «понимаю только вокзал»)',
    pronunciation: 'их фэрштéэ нур бáнхоф',
    exampleDe: 'Was meinst du? Ich verstehe nur Bahnhof!',
    exampleRu: 'О чём ты? Я вообще ничего не догоняю!',
    humorNote: 'Немецкий аналог нашей фразы "это для меня китайская грамота".',
    category: 'Идиомы'
  },
  {
    id: 'hat-5',
    type: 'phrase',
    german: 'Na, alles fit?',
    russian: 'Ну что, как сам? Всё в порядке?',
    pronunciation: 'на, áллес фит?',
    exampleDe: 'Hallo Lukas! Na, alles fit im Schritt?',
    exampleRu: 'Привет, Лукас! Ну что, бодрячком?',
    humorNote: 'Идеальное приветствие для школьного коридора.',
    category: 'Общение'
  },
  {
    id: 'hat-6',
    type: 'word',
    german: 'der Ohrwurm',
    russian: 'Песня, которая засела в голове (букв. «ушной червь»)',
    pronunciation: 'дэр óрвурм',
    exampleDe: 'Dieses Lied ist ein totaler Ohrwurm!',
    exampleRu: 'Эта песня прямо въелась в голову!',
    humorNote: 'Не пугайтесь, никаких червяков, только классный бит!',
    category: 'Музыка'
  },
  {
    id: 'hat-7',
    type: 'word',
    german: 'die Schnapsidee',
    russian: 'Сумасбродная безумная идея, которая пришла спонтанно',
    pronunciation: 'ди шнáпсиде',
    exampleDe: 'Um Mitternacht Vokabeln lernen war eine Schnapsidee.',
    exampleRu: 'Учить слова в полночь было безумной затеей.',
    humorNote: 'Школьники часто называют так идеи сбежать с урока физкультуры.',
    category: 'Забавные слова'
  },
  {
    id: 'hat-8',
    type: 'phrase',
    german: 'Daumen drücken!',
    russian: 'Держать кулачки! / Удачи!',
    pronunciation: 'дáумэн дрю́кэн!',
    exampleDe: 'Morgen habe ich einen Test. Drück mir die Daumen!',
    exampleRu: 'Завтра у меня контрольная. Держи за меня кулачки!',
    humorNote: 'В Германии сжимают не кулаки, а прижимают именно большие пальцы!',
    category: 'Школьные будни'
  }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    questionDe: 'Was bedeutet das Wort „Quatsch“?',
    questionRu: 'Что означает ключевое слово из названия нашего учебника „Quatsch“?',
    options: ['Серьёзная лекция', 'Чепуха, забавные шалости', 'Строгий экзамен', 'Тяжёлый рюкзак'],
    correctIndex: 1,
    explanation: '„Quatsch“ — это чепуха, шутка и весёлые проказы. Наш учебник именно про учёбу со смехом!'
  },
  {
    id: 'q2',
    questionDe: 'Welche Note ist in Deutschland die BESTE Note in der Schule?',
    questionRu: 'Какая оценка в немецкой школе является самой высшей и лучшей?',
    options: ['Оценка 5', 'Оценка 10', 'Оценка 1 (Eins / sehr gut)', 'Оценка A+'],
    correctIndex: 2,
    explanation: 'В Германии шкала перевёрнута: 1 — отлично (sehr gut), а 6 — совсем плохо (ungenügend)!'
  },
  {
    id: 'q3',
    questionDe: 'Was sagt man, wenn man überhaupt nichts versteht?',
    questionRu: 'Какую идиому используют немцы, если совсем ничего не поняли?',
    options: [
      'Ich verstehe nur Bahnhof (Понимаю только вокзал)',
      'Ich kaufe eine Wurst (Покупаю колбасу)',
      'Mein Hund hat die Hausaufgabe gegessen',
      'Der Kuckuck ruft im Wald'
    ],
    correctIndex: 0,
    explanation: 'Выражение «Ich verstehe nur Bahnhof» зародилось в Первую мировую войну: солдаты так хотели домой, что думали только о вокзале!'
  },
  {
    id: 'q4',
    questionDe: 'Wie heißen die drei Länder im DACH-Raum?',
    questionRu: 'Какие 3 страны скрываются за аббревиатурой DACH, о которых рассказывает учебник?',
    options: [
      'Дания, Англия, Хорватия',
      'Германия (D), Австрия (A), Швейцария (CH)',
      'Дюссельдорф, Амстердам, Хельсинки',
      'Доминикана, Аргентина, Чили'
    ],
    correctIndex: 1,
    explanation: 'D = Deutschland, A = Österreich (Austria), CH = Confoederatio Helvetica (Швейцария).'
  },
  {
    id: 'q5',
    questionDe: 'Was bedeutet das Wort „chillen“ in der Jugendsprache?',
    questionRu: 'Что означает популярное среди школьников слово „chillen“?',
    options: [
      'Отдыхать и расслабляться с друзьями',
      'Быстро бежать на первый урок',
      'Зубрить сложные таблицы падежей',
      'Покупать школьную форму'
    ],
    correctIndex: 0,
    explanation: '„Chillen“ — любимое слово школьников: отдыхать, слушать музыку и общаться без лишней спешки!'
  }
];

export const SAMPLE_PAGES: TextbookPage[] = [
  {
    pageNumber: 1,
    section: 'Einheit 1: Hallo Welt!',
    title: 'Wie heißt du? — Знакомство без стресса',
    summary: 'Первые фразы приветствия, школьные смайлы, комикс о первом дне в международной школе в Мюнхене.',
    germanHighlights: ['Hallo! / Guten Tag!', 'Ich heiße Max. Und wer bist du?', 'Freut mich!', 'Tschüss! Auf Wiedersehen!']
  },
  {
    pageNumber: 2,
    section: 'Einheit 2: Meine Clique',
    title: 'Freunde, Hobbys & Quatsch in der Pause',
    summary: 'Диалог на школьном дворе, мем-комикс про забытую сменку и любимые видеоигры.',
    germanHighlights: ['Was machst du in der Freizeit?', 'Ich zocke gern Minecraft.', 'Komm, wir chillen zusammen!', 'Kein Problem!']
  },
  {
    pageNumber: 3,
    section: 'Einheit 3: Schule mal anders',
    title: 'Der Stundenplan: Lieblingsfächer & Pausensnacks',
    summary: 'Сравниваем немецкие и наши школы, разбираемся с оценками от 1 до 6 и собираем правильный ланчбокс.',
    germanHighlights: ['Mein Lieblingsfach ist Kunst.', 'Mathe finde ich anstrengend.', 'Hast du ein Brötchen dabei?', 'Die Glocke läutet!']
  },
  {
    pageNumber: 4,
    section: 'Einheit 4: DACH-Entdecker',
    title: 'Wien, Berlin, Zürich — Виртуальный тур',
    summary: 'Интересные факты для тинейджеров: венские сладости, граффити в Берлине и швейцарские альпийские подъёмники.',
    germanHighlights: ['Die Hauptstadt von Österreich ist Wien.', 'Schau mal, das Brandenburger Tor!', 'Das Schokoladenmuseum ist cool.']
  }
];

// Helper to shuffle arrays randomly on refresh / component mount
export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Two consistent Piper voices, played from pre-generated local audio files.
export type VoiceAgentId = 'kerstin' | 'thorsten';

export interface VoiceAgent {
  id: VoiceAgentId;
  name: string;
  titleRu: string;
  role: string;
  avatar: string;
  gender: 'female' | 'male';
  sampleText: string;
  badge: string;
}

export const VOICE_AGENTS: VoiceAgent[] = [
  {
    id: 'thorsten',
    name: 'Thorsten',
    titleRu: 'Мужской голос',
    role: 'Немецкий мужской голос для слов, примеров, диалогов и чтения учебника.',
    avatar: '👨',
    gender: 'male',
    sampleText: 'Guten Tag! Ich bin Thorsten. Deutsch ist eine wunderschöne Sprache. Wir beginnen ganz in Ruhe.',
    badge: 'Немецкий'
  },
  {
    id: 'kerstin',
    name: 'Kerstin',
    titleRu: 'Женский голос',
    role: 'Немецкий женский голос для слов, примеров, диалогов и чтения учебника.',
    avatar: '👩',
    gender: 'female',
    sampleText: 'Hallo! Ich bin Kerstin. Wir lernen Deutsch mit Freude und ohne Stress! Alles ist ganz einfach.',
    badge: 'Немецкий'
  }
];

const AGENT_STORAGE_KEY = 'deutsch_selected_voice_agent';

export function getSelectedVoiceAgentId(): VoiceAgentId {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(AGENT_STORAGE_KEY);
      const id = resolveVoiceId(saved);
      if (saved && saved !== id) localStorage.setItem(AGENT_STORAGE_KEY, id);
      return id;
    } catch { /* Playback also works when storage is disabled. */ }
  }
  return 'thorsten';
}

export function getSelectedVoiceAgent(): VoiceAgent {
  return VOICE_AGENTS.find(agent => agent.id === getSelectedVoiceAgentId()) || VOICE_AGENTS.find(agent => agent.id === 'thorsten')!;
}

export function setSelectedVoiceAgent(id: VoiceAgentId) {
  if (typeof window === 'undefined') return;
  stopSpeaking();
  const selected = resolveVoiceId(id);
  try { localStorage.setItem(AGENT_STORAGE_KEY, selected); } catch {}
  window.dispatchEvent(new CustomEvent('voiceAgentChanged', { detail: selected }));
}

let currentAudio: HTMLAudioElement | null = null;
let currentOnEndCallback: (() => void) | null = null;
let speechRequest = 0;

function clearPlayback() {
  speechRequest++;
  if (currentAudio) {
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.pause();
    currentAudio.removeAttribute('src');
    currentAudio.load();
    currentAudio = null;
  }
}

export function stopSpeaking() {
  if (typeof window === 'undefined') return;
  const callback = currentOnEndCallback;
  currentOnEndCallback = null;
  clearPlayback();
  try { callback?.(); } catch { /* A UI callback must not prevent playback cleanup. */ }
  window.dispatchEvent(new CustomEvent('speechEnded'));
}

function finishSpeech(request: number, error?: string) {
  if (request !== speechRequest) return;
  stopSpeaking();
  if (error) window.dispatchEvent(new CustomEvent('speechError', { detail: error }));
}

/** Play an existing Piper recording. No inference server or device voice is used. */
export function speakGerman(text: string, customAgentId?: VoiceAgentId, onEnd?: () => void): void {
  if (typeof window === 'undefined') return;
  if (currentAudio || currentOnEndCallback) stopSpeaking();
  const cleanText = normalizeSpeechText(text);
  if (!cleanText) {
    onEnd?.();
    window.dispatchEvent(new CustomEvent('speechEnded'));
    return;
  }
  const agentId = customAgentId ? resolveVoiceId(customAgentId) : getSelectedVoiceAgentId();
  const path = getSpeechAudioPath(cleanText, agentId);
  currentOnEndCallback = onEnd || null;
  const request = ++speechRequest;
  if (!path) {
    finishSpeech(request, 'Для этого фрагмента пока нет записи. Попробуйте другой пример.');
    return;
  }
  const audio = new Audio(path);
  currentAudio = audio;
  audio.onended = () => finishSpeech(request);
  audio.onerror = () => finishSpeech(request, 'Не удалось загрузить запись. Попробуйте ещё раз.');
  window.dispatchEvent(new CustomEvent('speechStarted', { detail: { text: cleanText, agentId } }));
  audio.play().catch(() => finishSpeech(request, 'Не удалось воспроизвести запись. Нажмите «Слушать» ещё раз.'));
}

export function previewVoiceAgent(agentId: VoiceAgentId, onEnd?: () => void) {
  const agent = VOICE_AGENTS.find(item => item.id === agentId) || VOICE_AGENTS[0];
  speakGerman(agent.sampleText, agent.id, onEnd);
}
