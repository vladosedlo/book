import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, Home, LayoutGrid, Mail, Maximize,
  MessageCircle, Minimize, PartyPopper, RotateCcw, Search, Sparkles, Star, Users, Volume2, X,
} from 'lucide-react';
import { speakGerman, stopSpeaking } from '../data/bookData';
import { Countdown, Friends, Greetings, Invitation, SearchRoom } from './Activities';
import Postcard from './Postcard';
import '@fontsource-variable/nunito';
import './silvester.css';

const activities = [
  { title: 'Die Einladung', icon: Mail, Activity: Invitation },
  { title: 'Im Partyzimmer', icon: Search, Activity: SearchRoom },
  { title: 'Die Freunde', icon: Users, Activity: Friends },
  { title: 'Was sagst du?', icon: MessageCircle, Activity: Greetings },
  { title: 'Der Countdown', icon: Clock3, Activity: Countdown },
];
const slides = [
  { title: 'Start', icon: Home },
  ...activities,
  { title: 'Frohes neues Jahr!', icon: PartyPopper },
];
const end = slides.length - 1;

function Celebration() {
  return <div className="ny-fireworks" aria-hidden="true">
    {[0, 1, 2, 3].map(i => <div key={i}>
      {Array.from({ length: 20 }, (_, j) =>
        <i key={j} style={{ transform: `rotate(${j * 18}deg) translateY(${j % 2 ? 8 : 11}vmin)` }} />)}
    </div>)}
  </div>;
}

export default function Silvester() {
  const [page, setPage] = useState(0);
  const [stars, setStars] = useState<number[]>([]);
  const [round, setRound] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const isEnd = page === end;
  const cover = page === 0 || isEnd;
  const complete = stars.length === activities.length;

  function go(next: number) {
    menu.current?.close();
    setPage(Math.max(0, Math.min(end, next)));
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (menu.current?.open || card.current?.open || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowLeft') go(page - 1);
      if (event.key === 'ArrowRight') go(page + 1);
    }
    function onFullscreen() { setFullscreen(!!document.fullscreenElement); }
    function onError() { setAudioError(true); }
    window.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFullscreen);
    window.addEventListener('speechError', onError);
    window.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFullscreen);
      window.removeEventListener('speechError', onError);
      stopSpeaking();
    };
  }, [page]);

  function solve(id: number) {
    setStars(prev => prev.includes(id) ? prev : [...prev, id]);
    if (id === end - 1) go(end);
  }

  function restart() {
    setStars([]);
    setRound(round + 1);
    go(0);
  }

  return <main className={`ny ${cover ? 'ny-cover' : 'ny-game'}`}>
    <div className="ny-sky" aria-hidden="true" />
    {isEnd && <Celebration />}
    <header>
      <div className="ny-brand"><Sparkles fill="currentColor" /> Deutsch <span>A1–A2</span></div>
      <div className="ny-actions">
        {page > 0 && <span className="ny-score" key={stars.length} aria-label={`${stars.length} von ${activities.length} Sternen`}>
          <Star fill="currentColor" /> {stars.length} / {activities.length}
        </span>}
        <button className="ny-icon" aria-label="Übersicht" title="Übersicht" onClick={() => menu.current?.showModal()}>
          <LayoutGrid />
        </button>
        {document.fullscreenEnabled && <button className="ny-icon" title={fullscreen ? 'Vollbild beenden' : 'Vollbild'}
          aria-label={fullscreen ? 'Vollbild beenden' : 'Vollbild'}
          onClick={() => fullscreen ? document.exitFullscreen() : document.documentElement.requestFullscreen()}>
          {fullscreen ? <Minimize /> : <Maximize />}
        </button>}
      </div>
    </header>

    <h1 className="sr-only" ref={title} tabIndex={-1}>{cover ? isEnd ? slides[end].title : 'Silvester mit Fips' : slides[page].title}</h1>
    {cover && <div className="ny-hero">
      <div className="ny-date"><CalendarDays /> {isEnd ? 'Neujahr · 1. Januar · 00:00 Uhr' : '31. Dezember'}</div>
      <div className={isEnd ? 'ny-heading ny-final' : 'ny-heading'} aria-hidden="true">
        {isEnd ? 'Frohes' : 'Silvester'}<br />
        <span>{isEnd ? 'neues Jahr!' : 'mit Fips'}
          <svg viewBox="0 0 360 28" preserveAspectRatio="none">
            <path d="M4 23 Q146 -7 355 15 Q160 6 6 27 Z" fill="currentColor" />
          </svg>
        </span>
      </div>
      {isEnd ? <>
        <p>{complete ? 'Du hast alle fünf Sterne gesammelt!' : `Du hast ${stars.length} von ${activities.length} Sternen. Spiel weiter!`}</p>
        <div className="ny-actions">
          <button className="ny-primary" onClick={() => card.current?.showModal()}><Mail /> Karte schreiben</button>
          <button className="ny-icon" aria-label="Gruß anhören" title="Gruß anhören"
            onClick={() => { setAudioError(false); speakGerman('Frohes neues Jahr!'); }}><Volume2 /></button>
        </div>
        {audioError && <p role="status">Der Ton ist leider nicht verfügbar.</p>}
        {complete
          ? <button className="ny-link" onClick={restart}><RotateCcw /> Noch einmal spielen</button>
          : <button className="ny-link" onClick={() => go(activities.findIndex((_, i) => !stars.includes(i + 1)) + 1)}>
              <Star /> Fehlende Sterne sammeln
            </button>}
      </> : <>
        <p>Feiere mit Fips und sammle fünf Sterne!</p>
        <button className="ny-primary" onClick={() => go(1)}>Los geht’s <ArrowRight /></button>
      </>}
    </div>}

    <div className="ny-stage" hidden={cover} key={round}>
      {activities.map(({ Activity, title }, i) => (
        <section key={title} aria-label={title} hidden={page !== i + 1}>
          <Activity onSolve={() => solve(i + 1)} />
        </section>
      ))}
    </div>

    {!cover && <nav aria-label="Folien">
      <button className="ny-back" aria-label="Zurück" onClick={() => go(page - 1)}><ArrowLeft /><span>Zurück</span></button>
      <div className="ny-steps">
        {activities.map(({ title }, i) =>
          <button key={title} title={title} aria-label={title} aria-current={page === i + 1 ? 'step' : undefined}
            onClick={() => go(i + 1)}>
            {stars.includes(i + 1) ? <Star fill="currentColor" /> : <i />}
          </button>)}
      </div>
      <button className={stars.includes(page) ? 'ny-primary' : 'ny-next'} onClick={() => go(page + 1)}>
        {stars.includes(page) ? 'Weiter' : 'Überspringen'} <ArrowRight />
      </button>
    </nav>}

    <dialog ref={menu} aria-label="Übersicht">
      <div className="ny-dialog-title"><h2>Übersicht</h2>
        <button className="ny-icon" aria-label="Schließen" onClick={() => menu.current?.close()}><X /></button>
      </div>
      {slides.map(({ title, icon: Icon }, i) => <button key={title} className="ny-menu-item"
        aria-current={page === i ? 'page' : undefined} onClick={() => go(i)}>
        <Icon />{title}{stars.includes(i) ? <Star fill="currentColor" /> : i === page && <Check />}
      </button>)}
    </dialog>
    <dialog ref={card} aria-label="Neujahrskarte">
      <div className="ny-dialog-title"><h2>Meine Neujahrskarte</h2>
        <button className="ny-icon" aria-label="Schließen" onClick={() => card.current?.close()}><X /></button>
      </div>
      <Postcard key={round} />
    </dialog>
  </main>;
}
