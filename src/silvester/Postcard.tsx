import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';

const wishes = ['viel Glück', 'viel Spaß', 'gute Freunde', 'viel Erfolg', 'Gesundheit'];

export default function Postcard() {
  const [name, setName] = useState('');
  const [wish, setWish] = useState(wishes[0]);
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  function draw() {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx || !image.current?.naturalWidth) return;
    ctx.drawImage(image.current, 0, 0, 1280, 720);
    ctx.fillStyle = '#fff9ed';
    ctx.font = '1000 86px "Nunito Variable", sans-serif';
    ctx.fillText('Frohes', 70, 154);
    ctx.fillStyle = '#ffd25b';
    ctx.fillText('neues Jahr!', 70, 244);
    ctx.fillStyle = 'white';
    ctx.font = '800 43px "Nunito Variable", sans-serif';
    ctx.fillText(name.trim() ? `Hallo ${name.trim()}!` : 'Hallo!', 70, 350, 520);
    ctx.fillText('Ich wünsche dir', 70, 415);
    ctx.fillStyle = '#ffd25b';
    ctx.fillText(wish + '!', 70, 475);
  }
  useEffect(draw, [name, wish]);

  function download() {
    const link = document.createElement('a');
    link.download = 'Neujahrskarte.png';
    link.href = canvas.current!.toDataURL('image/png');
    link.click();
  }

  return <div className="ny-card">
    <img hidden ref={image} src="/silvester/fips.webp" alt="" onLoad={draw} />
    <canvas ref={canvas} width="1280" height="720" aria-label={`Frohes neues Jahr! Hallo ${name}! Ich wünsche dir ${wish}!`} />
    <label>Für wen?
      <input maxLength={24} placeholder="Name" value={name} onChange={event => setName(event.target.value)} />
    </label>
    <label>Ich wünsche dir …
      <select value={wish} onChange={event => setWish(event.target.value)}>
        {wishes.map(word => <option key={word}>{word}</option>)}
      </select>
    </label>
    <button className="ny-primary" onClick={download}><Download /> Karte speichern</button>
  </div>;
}
