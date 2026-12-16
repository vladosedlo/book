import React, { useEffect, useState } from 'react';
import {
  GraduationCap,
  Users,
  Heart,
  Palette,
  Headphones,
  Trophy,
  Gamepad2,
  Compass,
  PartyPopper,
  Share2,
  Volume2,
  Sparkles,
  Search,
  ExternalLink
} from 'lucide-react';
import { BOOK_TOPICS, speakGerman } from '../data/bookData';
import { BookTopic } from '../types';

// Ссылки на интерактивные задания по каждой теме.
const TOPIC_TASK_LINKS: Record<string, string[]> = {
  schule: ['https://learningapps.org/display?v=ppqcqasrc26'], // Школа (Schule)
  freunde: ['https://learngerman.dw.com/de/deutsch-lernen/s-9095'], // Друзья (Freunde)
  familie: ['https://learngerman.dw.com/de/deutsch-lernen/s-9095'], // Семья (Familie)
  hobbys: [
      'https://learningapps.org/display?v=pjsp9wi5526',
      '/pdf/Quiz_Hobbys.pdf',
    ], // Хобби (Hobbys)
  musik: ['https://learngerman.dw.com/de/deutsch-lernen/s-9095'], // Музыка (Musik)
  sport: ['https://learngerman.dw.com/de/deutsch-lernen/s-9095'], // Спорт (Sport)
  spiele: ['https://learngerman.dw.com/de/deutsch-lernen/s-9095'], // Игры (Spiele)
  reisen: ['/pdf/Travel.pdf',
  ], // Путешествия (Reisen)
  feiertage: [
    'https://interboard.online/board/6afef44279c96a5c8f3b292b/',
    'https://www.learningsnacks.de/share/601651/d55a02302c468daf1ca73527049fcf5610e5a70b',
    'https://view.genially.com/6b1165857dbf35ab85bc2b0f',
    '/silvester',
  ], // Праздники (Feste & Feiertage)
  socialmedia: ['https://learngerman.dw.com/de/deutsch-lernen/s-9095'], // Социальные сети (Social Media)
};

export const TopicsSection: React.FC = () => {
  const [selectedTopic, setSelectedTopic] = useState<BookTopic>(BOOK_TOPICS[0]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showMultipleLinks, setShowMultipleLinks] = useState<boolean>(false);

  useEffect(() => {
    setShowMultipleLinks(false);
  }, [selectedTopic.id]);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'GraduationCap': return <GraduationCap className="w-5 h-5" />;
      case 'Users': return <Users className="w-5 h-5" />;
      case 'Heart': return <Heart className="w-5 h-5" />;
      case 'Palette': return <Palette className="w-5 h-5" />;
      case 'Headphones': return <Headphones className="w-5 h-5" />;
      case 'Trophy': return <Trophy className="w-5 h-5" />;
      case 'Gamepad2': return <Gamepad2 className="w-5 h-5" />;
      case 'Compass': return <Compass className="w-5 h-5" />;
      case 'PartyPopper': return <PartyPopper className="w-5 h-5" />;
      case 'Share2': return <Share2 className="w-5 h-5" />;
      default: return <Sparkles className="w-5 h-5" />;
    }
  };

  const currentLinks = TOPIC_TASK_LINKS[selectedTopic.id] || [];

  const handleTaskButtonClick = () => {
    if (currentLinks.length === 0) return;

    if (currentLinks.length === 1) {
      window.open(currentLinks[0], '_blank', 'noopener,noreferrer');
      return;
    }

    setShowMultipleLinks((prev) => !prev);
  };

  const filteredTopics = BOOK_TOPICS.filter(t =>
    t.titleRu.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.titleDe.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <section id="topics-section" className="scroll-mt-24 bg-white rounded-3xl p-4 sm:p-8 lg:p-12 shadow-sm border border-stone-200/90">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-100">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold mb-2">
            <span>📚 Темы из аннотации</span>
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span>{BOOK_TOPICS.length} ключевых разделов</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 font-display tracking-tight">
            Темы, близкие и понятные школьникам
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Школа, друзья, семья, хобби, музыка, спорт, игры, путешествия, праздники и социальные сети
          </p>
        </div>

        {/* Quick filter */}
        <div className="relative">
          <input
            type="text"
            placeholder="Найти тему или слово..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 py-3 text-base sm:text-sm rounded-xl bg-stone-100 border border-stone-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400 w-full sm:w-64"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Topic Grid List */}
        <div className="lg:col-span-5 space-y-2 max-h-[620px] overflow-y-auto pr-1">
          {filteredTopics.map((topic) => {
            const isSelected = selectedTopic.id === topic.id;
            return (
              <button
                key={topic.id}
                onClick={() => setSelectedTopic(topic)}
                className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-amber-50 border-amber-400 text-slate-950 shadow-xs'
                    : 'bg-stone-50/70 border-stone-200/70 hover:bg-stone-100 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${isSelected ? 'bg-amber-400 text-slate-950' : 'bg-white text-slate-600 border border-stone-200'}`}>
                    {getIcon(topic.icon)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 font-display">
                      {topic.titleRu}
                    </h4>
                    <span className="text-[11px] text-slate-500 font-medium">
                      {topic.titleDe}
                    </span>
                  </div>
                </div>

                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-stone-200/60 text-slate-600">
                  {topic.sampleWords.length} сл.
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Topic Detailed Showcase */}
        <div className="lg:col-span-7 bg-stone-50 rounded-3xl p-6 sm:p-8 border border-stone-200/80 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                  {selectedTopic.titleDe}
                </span>
                <h4 className="text-2xl font-black text-slate-900 font-display mt-0.5">
                  {selectedTopic.titleRu}
                </h4>
              </div>

              <div className="p-3 bg-white rounded-2xl border border-stone-200 text-amber-600 shadow-xs">
                {getIcon(selectedTopic.icon)}
              </div>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">
              {selectedTopic.description}
            </p>

            {/* Fun Fact */}
            <div className="p-4 rounded-2xl bg-amber-100/60 border border-amber-200/80 text-xs text-amber-950 leading-relaxed">
              💡 <strong>Забавный факт из учебника:</strong> {selectedTopic.funFact}
            </div>

            {/* Vocabulary Mini-Pills with German Audio */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2.5">
                Слова и фразы для школьников (нажмите, чтобы услышать)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {selectedTopic.sampleWords.map((word, wIdx) => (
                  <div
                    key={wIdx}
                    onClick={() => speakGerman(word.de)}
                    className="p-3 bg-white rounded-xl border border-stone-200 hover:border-amber-400 hover:shadow-xs cursor-pointer transition-all flex items-center justify-between group"
                  >
                    <div>
                      <span className="text-sm font-bold text-slate-900 block group-hover:text-amber-800 transition-colors">
                        {word.de}
                      </span>
                      {word.phonetic && (
                        <span className="text-[10px] text-amber-700 font-medium block">
                          [{word.phonetic}]
                        </span>
                      )}
                      <span className="text-xs text-slate-500">
                        {word.ru}
                      </span>
                    </div>

                    <Volume2 className="w-4 h-4 text-slate-300 group-hover:text-amber-600 shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-5 mt-6 border-t border-stone-200/80 space-y-3">
            <div className="text-xs text-slate-400 flex justify-between items-center">
              <span>Учебный блок A1–A2</span>
              <span>Comics & Games Inside</span>
            </div>

            <button
              type="button"
              id="topic-interactive-task-btn"
              onClick={handleTaskButtonClick}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              <Sparkles className="w-5 h-5" />
              <span>
                {currentLinks.length > 1
                  ? `Выбрать задание по теме (${currentLinks.length})`
                  : 'Пройти интерактивное задание по теме'}
              </span>
            </button>

            {currentLinks.length > 1 && showMultipleLinks && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {currentLinks.map((url, idx) => {
                  const isPdf = url.toLowerCase().endsWith('.pdf');
                  return (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-white border border-amber-300 hover:border-amber-500 hover:bg-amber-50/60 text-xs sm:text-sm font-semibold text-slate-800 transition-colors"
                    >
                      <span>
                        {url === '/silvester' ? 'Silvester & Neujahr' : isPdf ? 'Открыть PDF-квиз' : `Задание ${idx + 1}`}
                      </span>
                      <ExternalLink className="w-4 h-4 text-amber-600 shrink-0" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>
    </section>
  );
};
