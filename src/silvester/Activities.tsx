import { useState } from 'react';
import { ArrowRight, Check, Clock3, Lightbulb, MailOpen, Star, Undo2 } from 'lucide-react';

type ActivityProps = { onSolve: () => void };

function Success({ children }: { children: React.ReactNode }) {
  return <div className="ny-success" role="status">
    <Star size={52} fill="currentColor" />
    <h2>Super gemacht!</h2>
    <p>{children}</p>
  </div>;
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p className="ny-hint" role="status"><Lightbulb size={21} />{children}</p>;
}

const invitation = [
  { question: 'Wann ist die Party?', answers: ['Am 1. Januar', 'Am 31. Dezember', 'Am 24. Dezember'], correct: 1, hint: 'Silvester ist der letzte Tag im Jahr.' },
  { question: 'Um wie viel Uhr geht es los?', answers: ['Um acht Uhr abends', 'Um acht Uhr morgens', 'Um Mitternacht'], correct: 0, hint: '20 Uhr ist am Abend.' },
  { question: 'Was bringst du mit?', answers: ['Einen Kuchen', 'Ein Spiel', 'Eine Flasche Saft'], correct: 2, hint: 'Fips hat Durst. Was kann er trinken?' },
];

const greetings = [
  { time: '31. Dezember · 18:00', text: 'Mia geht nach Hause. Du siehst sie erst im neuen Jahr wieder.', question: 'Was sagst du zu Mia?', answers: ['Guten Appetit!', 'Gute Besserung!', 'Guten Rutsch!'], correct: 2, hint: 'Du wünschst Mia einen guten Start ins neue Jahr.' },
  { time: '1. Januar · 00:00', text: 'Es ist Mitternacht. Das neue Jahr beginnt. Ben ruft dich an.', question: 'Was wünschst du Ben?', answers: ['Frohes neues Jahr!', 'Frohe Weihnachten!', 'Alles Gute zum Geburtstag!'], correct: 0, hint: 'Heute ist Neujahr. Ein neues Jahr fängt an.' },
  { time: '1. Januar · 10:00', text: 'Am Morgen bekommst du eine Nachricht von Fips. „Viel Glück im neuen Jahr!“', question: 'Was antwortest du?', answers: ['Gute Nacht!', 'Danke, dir auch!', 'Gute Reise!'], correct: 1, hint: 'Du möchtest Fips auch Glück wünschen.' },
];

function Quiz({ onSolve, questions }: ActivityProps & { questions: typeof invitation | typeof greetings }) {
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<number>();
  const item = questions[step];
  const right = choice === item.correct;
  const last = step === questions.length - 1;

  return <div className="ny-pair">
    {'time' in item ? (
      <div className="ny-moment" key={step}>
        <Clock3 size={48} />
        <strong>{item.time}</strong>
        <p>{item.text}</p>
      </div>
    ) : (
      <article className="ny-letter">
        <MailOpen size={35} />
        <h2>Einladung</h2>
        <p>Hallo! Am 31. Dezember ist Silvester. Ich mache eine Party bei mir zu Hause.</p>
        <p>Wir feiern ab 20 Uhr. Bring bitte eine Flasche Saft mit! Kommst du?</p>
        <strong>Dein Fips</strong>
      </article>
    )}
    <div className="ny-task">
      <small>Frage {step + 1} von {questions.length}</small>
      <h2>{item.question}</h2>
      <div className="ny-options">
        {item.answers.map((answer, i) => <button key={answer}
          className={choice === i ? right ? 'is-right' : 'is-wrong' : ''}
          disabled={right}
          onClick={() => {
            setChoice(i);
            if (i === item.correct && last) onSolve();
          }}>
          <b>{String.fromCharCode(65 + i)}</b>{answer}
          {choice === i && right && <Check />}
        </button>)}
      </div>
      <div className="ny-result">
        {choice !== undefined && !right && <Hint>{item.hint}</Hint>}
        {right && (last
          ? <p role="status"><Star fill="currentColor" /> Super! Du hast einen Stern!</p>
          : <button className="ny-link" onClick={() => { setChoice(undefined); setStep(step + 1); }}>
              Richtig! Nächste Frage <ArrowRight />
            </button>)}
      </div>
    </div>
  </div>;
}

export function Invitation(props: ActivityProps) {
  return <Quiz {...props} questions={invitation} />;
}

export function Greetings(props: ActivityProps) {
  return <Quiz {...props} questions={greetings} />;
}

// The position in this list matches the two rows in the room illustration.
const objects = [
  { name: 'die Uhr', hint: 'Sie zeigt die Zeit.' },
  { name: 'das Feuerwerk', hint: 'Es leuchtet am Himmel.' },
  { name: 'die Luftballons', hint: 'Sie sind rot, gelb und blau.' },
  { name: 'das Geschenk', hint: 'Es hat eine gelbe Schleife.' },
  { name: 'der Kuchen', hint: 'Er ist süß und hat Beeren.' },
  { name: 'der Saft', hint: 'Du kannst ihn trinken.' },
];
const searchOrder = [4, 2, 0, 3, 5, 1];

export function SearchRoom({ onSolve }: ActivityProps) {
  const [found, setFound] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number>();
  const target = objects[searchOrder[found.length]];
  function pick(index: number) {
    if (index !== searchOrder[found.length]) return setWrong(index);
    setWrong(undefined);
    setFound([...found, index]);
    if (found.length + 1 === objects.length) onSolve();
  }

  return <div className="ny-pair ny-picture-task">
    <div className="ny-photo">
      <img src="/silvester/zimmer.webp" alt="Das Zimmer von Fips" />
      <div className="ny-hotspots">
        {objects.map(({ name }, i) => <button key={name} aria-label={name}
          disabled={found.includes(i)} onClick={() => pick(i)}>
          <span>{found.includes(i) ? <><Check size={16} />{name}</> : '+'}</span>
        </button>)}
      </div>
    </div>
    {!target ? <Success>Du hast alle sechs Wörter gefunden!</Success> :
      <div className="ny-task">
        <small>Wort {found.length + 1} von {objects.length}</small>
        <h2>Was passt zum Wort?</h2>
        <p className="ny-word" aria-live="polite">{target.name}</p>
        <p>Klicke auf die richtige Stelle im Bild.</p>
        <div className="ny-result">{wrong !== undefined &&
          <Hint>Du hast „{objects[wrong].name}“ gewählt. Tipp für „{target.name}“ – {target.hint}</Hint>}
        </div>
      </div>}
  </div>;
}

const sentences = [
  { name: 'Mia', words: ['Mia', 'isst', 'ein Stück', 'Kuchen.'], order: [3, 2, 0, 1] },
  { name: 'Fips', words: ['Fips', 'tanzt', 'zur', 'Musik.'], order: [1, 3, 2, 0] },
  { name: 'Ben', words: ['Ben', 'trinkt', 'ein Glas', 'Saft.'], order: [2, 0, 3, 1] },
];

export function Friends({ onSolve }: ActivityProps) {
  const [step, setStep] = useState(0);
  const [parts, setParts] = useState<number[]>([]);
  const item = sentences[step];
  const full = parts.length === item.words.length;
  const right = full && parts.every((id, i) => id === i);
  const last = step === sentences.length - 1;
  function changeParts(next: number[]) {
    setParts(next);
    if (last && next.length === item.words.length && next.every((id, i) => id === i)) onSolve();
  }

  return <div className="ny-pair ny-picture-task">
    <div className="ny-photo">
      <img src="/silvester/freunde.webp" alt="Mia, Fips und Ben feiern zusammen." />
      <div className="ny-names">{sentences.map(({ name }) => <b key={name} className={name === item.name ? 'active' : ''}>{name}</b>)}</div>
    </div>
    <div className="ny-task">
      <small>Satz {step + 1} von {sentences.length}</small>
      <h2>Was macht {item.name}?</h2>
      <p>Klicke die Wörter in der richtigen Reihenfolge an. Beginne mit „{item.name}“.</p>
      <div className={`ny-sentence ${right ? 'is-right' : ''}`}>
        <span aria-live="polite">{parts.map(i => item.words[i]).join(' ') || '…'}</span>
        {!right && <button className="ny-icon" aria-label="Letztes Wort zurücknehmen" disabled={!parts.length}
          onClick={() => changeParts(parts.slice(0, -1))}><Undo2 /></button>}
      </div>
      <div className="ny-tiles">
        {item.order.map(id => <button key={item.words[id]} disabled={parts.includes(id)}
          onClick={() => changeParts([...parts, id])}>{item.words[id]}</button>)}
      </div>
      <div className="ny-result">
        {full && !right && <Hint>Erst der Name, dann das Verb. Versuch es noch einmal!</Hint>}
        {right && (last ? <p role="status"><Star fill="currentColor" /> Alle drei Sätze sind richtig!</p> :
          <button className="ny-link" onClick={() => { setParts([]); setStep(step + 1); }}>
            Richtig! Nächster Satz <ArrowRight />
          </button>)}
      </div>
    </div>
  </div>;
}

const numbers = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'];
const numberOrder = [6, 2, 9, 5, 1, 8, 10, 4, 7, 3];

export function Countdown({ onSolve }: ActivityProps) {
  const [count, setCount] = useState(10);
  const [wrong, setWrong] = useState<number>();
  if (count === 0) return <Success>Es ist Mitternacht. Heute ist der 1. Januar!</Success>;

  return <div className="ny-count">
    <small>31. Dezember · Fast Mitternacht!</small>
    <h2>Zähl mit Fips von zehn bis eins!</h2>
    <div key={count} className="ny-number" aria-live="polite">{count}</div>
    <div className="ny-tiles">
      {numberOrder.map(n => <button key={n} disabled={n > count} className={wrong === n ? 'is-wrong' : ''}
        onClick={() => {
          if (n !== count) return setWrong(n);
          setWrong(undefined);
          setCount(count - 1);
          if (count === 1) onSolve();
        }}>{numbers[n]}</button>)}
    </div>
    <div className="ny-result">{wrong && <Hint>„{numbers[wrong]}“ ist {wrong}. Such die {count}!</Hint>}</div>
  </div>;
}
