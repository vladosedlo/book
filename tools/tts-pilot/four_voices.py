"""Audition four German Piper voices, without changing the site's narration."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import html
import json
import os
from pathlib import Path
import subprocess
import time
import wave

from run import BASE, MODELS, ROOT, download, load_piper_voice, metadata

OUT = BASE / 'four-voices'
VOICES = [
    dict(id='kerstin', model='de_DE-kerstin-low', name='Kerstin', quality='low', role='frau_weber', character='Frau Weber'),
    dict(id='ramona', model='de_DE-ramona-low', name='Ramona', quality='low', role='emma', character='Emma'),
    dict(id='karlsson', model='de_DE-karlsson-low', name='Karlsson', quality='low', role='lukas', character='Lukas'),
    dict(id='thorsten', model='de_DE-thorsten-high', name='Thorsten', quality='high', role='herr_mueller', character='Herr Müller'),
]
COMMON_IDS = ['phrase-1', 'phrase-2', 'dialogue-1']


def download_voice(voice):
    language, name, quality = voice['model'].split('-')
    url = f'https://huggingface.co/rhasspy/piper-voices/resolve/main/de/{language}/{name}/{quality}'
    for filename in [f'{voice["model"]}.onnx', f'{voice["model"]}.onnx.json', 'MODEL_CARD']:
        download(f'{url}/{filename}', MODELS / 'piper' / voice['model'] / filename)


def corpus():
    samples = json.loads((BASE / 'pilot/samples.json').read_text())
    for sample in samples:
        assert sample['text'] in (ROOT / sample['source']).read_text(), sample['id']
    return {sample['id']: sample for sample in samples}


def report(results, samples):
    esc = html.escape
    cards = []
    for voice in VOICES:
        result = results[voice['id']]
        cards.append(f'<article><h2>{esc(voice["name"])}</h2><p>Кандидат для {esc(voice["character"])}</p>'
                     f'<small>Модель {esc(voice["quality"])} · {result["sample_rate"]} Гц</small>'
                     f'<audio controls preload="none" src="{voice["id"]}/preview.wav"></audio></article>')
    rows = []
    for sample_id in COMMON_IDS:
        sample = samples[sample_id]
        cells = ''.join(f'<td><audio controls preload="none" src="{voice["id"]}/{sample_id}.wav"></audio></td>' for voice in VOICES)
        rows.append(f'<tr><th lang="de">{esc(sample["text"])}</th>{cells}</tr>')
    headers = ''.join(f'<th>{esc(v["name"])}</th>' for v in VOICES)
    roles = ''.join(f'<article><h2>{esc(v["character"])} · {esc(v["name"])}</h2>'
                    f'<p lang="de">{esc(samples["agent-" + v["role"]]["text"])}</p>'
                    f'<audio controls preload="none" src="{v["id"]}/agent-{v["role"]}.wav"></audio></article>' for v in VOICES)
    page = '''<!doctype html><html lang="ru"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Четыре голоса Piper</title>
<style>body{font:17px/1.5 system-ui,sans-serif;background:#f7f5ef;color:#242321;max-width:1250px;margin:36px auto;padding:0 20px}
h1{line-height:1.2}h2{font-size:21px;margin:0 0 8px}article{background:white;border:1px solid #e1ddd2;border-radius:16px;padding:20px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}audio{display:block;width:100%;min-width:220px;margin:16px 0 0}
small{display:block;color:#65615b}table{border-collapse:collapse;background:white;width:100%}td,th{padding:16px;text-align:left;border-bottom:1px solid #ddd;vertical-align:top}
th[lang]{min-width:240px;font-weight:500}.scroll{overflow:auto}td audio{margin:0}section{margin:32px 0}</style>
<h1>Четыре голоса Piper</h1><p>Сначала послушайте одну и ту же фразу четырьмя голосами.
Затем сравните вопросы, умлауты и окончания в таблице ниже.</p>
<p>Все записи созданы локально. Высота и скорость голоса не менялись.
Назначение персонажам пробное: возраст и соответствие роли предстоит оценить на слух.</p>
<p>Thorsten использует модель high; Kerstin, Ramona и Karlsson — low. Это обозначения вариантов моделей,
а не оценка того, какой голос вам понравится. Громкость коротких проб и реплик персонажей приведена к -18 LUFS;
в таблице находятся исходные записи.</p><section><h2>Одна фраза — четыре голоса</h2>'''
    page += f'<p lang="de">{esc(samples["phrase-1"]["text"])}</p><div class="cards">' + ''.join(cards) + '</div></section>'
    page += '<section><h2>Сравнение одинаковых текстов</h2><div class="scroll"><table><thead><tr><th>Текст</th>' + headers
    page += '</tr></thead><tbody>' + ''.join(rows) + '</tbody></table></div></section>'
    page += '<section><h2>Пример назначения персонажам</h2><div class="cards">' + roles + '</div></section>'
    page += '''<p>Полные карточки моделей сохранены вместе с весами в папке models/piper.
Для Ramona и Karlsson карточки ссылаются на условия датасета M-AILABS; возможность коммерческой публикации этих голосов в этой пробе не подтверждена.</p><p>
<a href="../pilot/index.html">Первая проба Piper и XTTS</a></p>
<script>document.addEventListener('play',e=>{if(e.target.tagName==='AUDIO')document.querySelectorAll('audio').forEach(a=>{if(a!==e.target)a.pause()})},true)</script></html>'''
    (OUT / 'index.html').write_text(page)


def normalize(source, target):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(source), '-af',
                    'loudnorm=I=-18:TP=-2:LRA=11', '-ar', '24000', str(target)], check=True)


def generate():
    os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1', DO_NOT_TRACK='1',
                      HF_HUB_DISABLE_TELEMETRY='1', XDG_CACHE_HOME=str(BASE / 'runtime-cache'))
    OUT.mkdir(parents=True, exist_ok=True)
    samples = corpus()
    results = {}
    for info in VOICES:
        folder = OUT / info['id']
        folder.mkdir(parents=True, exist_ok=True)
        model_path = MODELS / 'piper' / info['model'] / f'{info["model"]}.onnx'
        start = time.perf_counter()
        voice = load_piper_voice(model_path)
        results[info['id']] = dict(**info, sample_rate=voice.config.sample_rate,
                                  model_sha256=hashlib.sha256(model_path.read_bytes()).hexdigest(),
                                  model_load_s=round(time.perf_counter()-start, 3), samples=[])
        for sample_id in COMMON_IDS + [f'agent-{info["role"]}']:
            sample = samples[sample_id]
            path = folder / f'{sample_id}.wav'
            start = time.perf_counter()
            with wave.open(str(path), 'wb') as wav:
                voice.synthesize_wav(sample['text'], wav)
            elapsed = round(time.perf_counter() - start, 3)
            result = dict(id=sample_id, text=sample['text'], source=sample['source'],
                          generation_s=elapsed, file=str(path.relative_to(OUT)),
                          sha256=hashlib.sha256(path.read_bytes()).hexdigest(), **metadata(path))
            results[info['id']]['samples'].append(result)
            print(f'{info["name"]}: {sample_id}: {elapsed}s generation / {result["duration_s"]}s audio', flush=True)
        normalize(folder / 'phrase-1.wav', folder / 'preview.wav')
        # Keep raw synthesis for measurement; expose a volume-matched role sample.
        role_file = folder / f'agent-{info["role"]}.wav'
        role_raw = folder / f'agent-{info["role"]}-raw.wav'
        role_file.replace(role_raw)
        results[info['id']]['samples'][-1]['file'] = str(role_raw.relative_to(OUT))
        normalize(role_raw, role_file)
        del voice
    (OUT / 'results.json').write_text(json.dumps(results, ensure_ascii=False, indent=2) + '\n')
    report(results, samples)
    print(f'Ready: {OUT / "index.html"}', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['download', 'generate'])
    args = parser.parse_args()
    if args.action == 'download':
        with ThreadPoolExecutor(max_workers=2) as pool:
            list(pool.map(download_voice, VOICES))
    else:
        generate()
