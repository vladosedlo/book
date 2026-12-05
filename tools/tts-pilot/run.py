"""Download models explicitly, then synthesize the book corpus entirely offline."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import html
import json
import os
from pathlib import Path
import subprocess
import time
import unicodedata
import wave

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / '.local/tts'
OUT = BASE / 'pilot'
MODELS = BASE / 'models'
PIPER_VOICES = {'male': 'de_DE-thorsten-high', 'female': 'de_DE-kerstin-low'}
XTTS_VOICES = {'male': 'Andrew Chipper', 'female': 'Claribel Dervla'}
PIPELINE_VERSION = 2


def download(url, target):
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.exists():
        return
    print(f'Downloading {target.name}', flush=True)
    if target.name == 'model.pth':
        # Fixed revision and checksum; independent ranges allow resumable chunks
        # without the Xet client, which stalls on this network.
        url = 'https://huggingface.co/coqui/XTTS-v2/resolve/6c2b0d75eae4b7047358e3b6bd9325f857d43f77/model.pth'
        total_size, count = 1867929118, 8
        chunk_size = (total_size + count - 1) // count

        def part(i):
            start = i * chunk_size
            end = min(total_size, start + chunk_size) - 1
            path = target.with_name(f'model.pth.chunk-{i}')
            failures = 0
            while (size := path.stat().st_size if path.exists() else 0) < end - start + 1:
                offset = start + size
                tail = path.with_suffix(path.suffix + '.tail')
                headers = path.with_suffix(path.suffix + '.headers')
                result = subprocess.run(['curl', '--fail', '--location', '--connect-timeout', '20',
                                         '--max-time', '120', '--speed-time', '20', '--speed-limit', '50000',
                                         '--silent', '--show-error', '--dump-header', str(headers),
                                         '--range', f'{offset}-{end}', url, '-o', str(tail)], capture_output=True)
                valid_range = f'content-range: bytes {offset}-' in headers.read_text().lower() if headers.exists() else False
                received = tail.stat().st_size if tail.exists() else 0
                if valid_range and 0 < received <= end - offset + 1:
                    with path.open('ab') as merged, tail.open('rb') as source:
                        while block := source.read(1024 * 1024):
                            merged.write(block)
                    failures = 0
                else:
                    failures += 1
                    if failures >= 5:
                        raise RuntimeError(f'Could not download range {i}: {result.stderr.decode()}')
                if tail.exists():
                    tail.unlink()
                if headers.exists():
                    headers.unlink()
            assert path.stat().st_size == end - start + 1, f'Invalid range response: {path}'
            print(f'XTTS weight chunk {i + 1}/{count} ready', flush=True)
            return path

        with ThreadPoolExecutor(max_workers=count) as pool:
            parts = list(pool.map(part, range(count)))
        digest = hashlib.sha256()
        temp = target.with_suffix('.pth.part')
        with temp.open('wb') as merged:
            for path in parts:
                with path.open('rb') as source:
                    while block := source.read(1024 * 1024):
                        digest.update(block)
                        merged.write(block)
        assert digest.hexdigest() == 'c7ea20001c6a0a841c77e252d8409f6a74fb423e79b3206a0771ba5989776187'
        temp.replace(target)
        for path in parts:
            path.unlink()
        return
    temp = target.with_suffix(target.suffix + '.part')
    subprocess.run(['curl', '--fail', '--location', '--retry', '3', '--connect-timeout', '20',
                    '--max-time', '1800', '--silent', '--show-error', url, '-o', str(temp)], check=True)
    temp.replace(target)


def download_models(engine):
    if engine in ('piper', 'all'):
        for voice in PIPER_VOICES.values():
            language, name, quality = voice.split('-')
            base_url = f'https://huggingface.co/rhasspy/piper-voices/resolve/main/de/{language}/{name}/{quality}'
            for name in (f'{voice}.onnx', f'{voice}.onnx.json', 'MODEL_CARD'):
                download(f'{base_url}/{name}', MODELS / 'piper' / voice / name)
    if engine in ('xtts', 'all'):
        for name in ['config.json', 'vocab.json', 'speakers_xtts.pth', 'LICENSE.txt', 'model.pth']:
            download(f'https://huggingface.co/coqui/XTTS-v2/resolve/6c2b0d75eae4b7047358e3b6bd9325f857d43f77/{name}', MODELS / 'xtts' / name)
    print('Downloads complete. Generation can now run without network access.', flush=True)


def gender(sample):
    return 'female' if sample['role'] in ('emma', 'frau_weber') else 'male'


def metadata(path):
    import numpy as np
    with wave.open(str(path)) as wav:
        assert wav.getsampwidth() == 2 and wav.getnchannels() == 1, path
        duration = wav.getnframes() / wav.getframerate()
        audio = np.frombuffer(wav.readframes(wav.getnframes()), dtype='<i2').astype(float) / 32768
        assert duration > 0 and np.isfinite(audio).all() and np.max(np.abs(audio)) > 0.001, path
        return dict(duration_s=round(duration, 3), sample_rate=wav.getframerate(),
                    peak=round(float(np.max(np.abs(audio))), 4),
                    clipping_fraction=round(float(np.mean(np.abs(audio) >= 0.999)), 6))


def load_piper_voice(model_path):
    import onnxruntime
    onnxruntime.disable_telemetry_events()
    try:
        from piper_tts import PiperVoice
    except ImportError:
        from piper import PiperVoice
    voice = PiperVoice.load(str(model_path))
    original = voice.phonemize

    def compatible_phonemes(text):
        sentences = original(text)
        for i, sentence in enumerate(sentences):
            if all(p in voice.config.phoneme_id_map for p in sentence):
                continue
            # Modern eSpeak decomposes ç to c + combining cedilla; older models
            # were trained on the composed ç ID. Preserve all supported symbols.
            composed = list(unicodedata.normalize('NFC', ''.join(sentence)))
            missing = set(composed) - voice.config.phoneme_id_map.keys()
            if missing:
                raise ValueError(f'Unsupported phonemes for {text!r}: {missing}')
            sentences[i] = composed
        return sentences

    voice.phonemize = compatible_phonemes
    return voice


def render_report():
    samples = json.loads((OUT / 'samples.json').read_text())
    engines = {engine: json.loads((OUT / f'{engine}.json').read_text())
               for engine in ['piper', 'xtts'] if (OUT / f'{engine}.json').exists()}
    rows = []
    for sample in samples:
        cells = []
        for engine, results in engines.items():
            result = next((r for r in results['samples'] if r['id'] == sample['id']), None)
            if result:
                cells.append(f'<td><audio controls preload="none" src="{html.escape(result["file"])}"></audio>'
                             f'<small>{html.escape(result["voice"])} · генерация {result["generation_s"]} с · '
                             f'запись {result["duration_s"]} с</small></td>')
            else:
                cells.append('<td>Не создано</td>')
        rows.append(f'<tr><td><small>{html.escape(sample["category"])} · {html.escape(sample["role"])}</small>'
                    f'<p lang="de">{html.escape(sample["text"])}</p></td>{"".join(cells)}</tr>')
    headers = ''.join(f'<th>{engine.upper()}</th>' for engine in engines)
    previews = ''.join(f'<p><b>{engine.upper()} — диалог</b><br>'
                       f'<audio controls preload="none" src="{engine}-dialogue.wav"></audio></p>'
                       for engine in engines)
    document = '''<!doctype html><html lang="ru"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Проба локальной озвучки</title><style>
body{font:17px/1.5 system-ui,sans-serif;background:#f7f5ef;color:#242321;max-width:1180px;margin:40px auto;padding:0 20px}
table{width:100%;border-collapse:collapse;background:white}td,th{padding:18px;text-align:left;border-bottom:1px solid #ddd;vertical-align:top}
small{display:block;color:#65615b;font-size:13px}audio{width:280px;max-width:100%}p{margin:8px 0}.scroll{overflow:auto}
</style><h1>Проба локальной озвучки</h1>
<p>15 фрагментов из учебника. Модели создавали записи на этом Mac; проигрывание использует готовые файлы.</p>
<p>Оцените ударения, умлауты, окончания слов, интонацию вопроса и паузы. Голоса персонажей пока пробные;
использованы два тембра на движок, возраст персонажа не моделируется.</p>
<p><b>Условия сравнения:</b> Piper — Thorsten high и Kerstin low (разное качество исходных моделей);
XTTS — встроенные Andrew Chipper и Claribel Dervla. Скорость обычная, высота голоса не менялась.
Громкость исходная. Время первой записи включает прогрев; загрузка модели учитывается отдельно в JSON.</p>
<p>XTTS: только тестовая оценка, аудио не подготовлено для коммерческой публикации.
<a href="https://huggingface.co/coqui/XTTS-v2/blob/main/LICENSE.txt">Лицензия XTTS</a>.
Карточки голосов Piper сохранены рядом с моделями.</p><div class="scroll"><table><thead><tr><th>Текст</th>'''
    document = document.replace('<div class="scroll">', previews + '<div class="scroll">')
    document += headers + '</tr></thead><tbody>' + ''.join(rows) + '</tbody></table></div>'
    document += '''<script>document.addEventListener('play',e=>{if(e.target.tagName==='AUDIO')
document.querySelectorAll('audio').forEach(a=>{if(a!==e.target)a.pause()})},true)</script></html>'''
    (OUT / 'index.html').write_text(document)


def build_preview(engine):
    """Make a short dialogue preview; the source WAVs remain unchanged."""
    paths = [OUT / engine / f'dialogue-{i}.wav' for i in range(1, 4)]
    if not all(path.exists() for path in paths):
        return
    audio = bytearray()
    for path in paths:
        audio.extend(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 's16le',
                                     '-ar', '24000', '-ac', '1', 'pipe:1'], check=True,
                                    capture_output=True).stdout)
        audio.extend(b'\0' * (24000 * 2 // 2))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', '24000', '-ac', '1',
                    '-i', 'pipe:0', '-af', 'loudnorm=I=-18:TP=-2:LRA=11', '-ar', '24000',
                    str(OUT / f'{engine}-dialogue.wav')], input=audio, check=True)


def generate(engine, limit, device):
    # Keep every runtime cache in the ignored local directory. These flags prevent
    # synthesis from downloading anything or contacting hosted inference services.
    for key, value in {'HF_HUB_OFFLINE': '1', 'TRANSFORMERS_OFFLINE': '1',
                       'HF_HUB_DISABLE_TELEMETRY': '1', 'DO_NOT_TRACK': '1',
                       'HF_HOME': str(BASE / 'hf'), 'TTS_HOME': str(BASE / 'coqui'),
                       'XDG_CACHE_HOME': str(BASE / 'runtime-cache'),
                       'MPLCONFIGDIR': str(BASE / 'matplotlib'),
                       'NUMBA_CACHE_DIR': str(BASE / 'numba')}.items():
        os.environ[key] = value
    samples = json.loads((OUT / 'samples.json').read_text())
    if limit:
        samples = samples[:limit]
    folder = OUT / engine
    folder.mkdir(parents=True, exist_ok=True)
    start = time.perf_counter()
    if engine == 'piper':
        voices = {key: load_piper_voice(MODELS / 'piper' / name / f'{name}.onnx')
                  for key, name in PIPER_VOICES.items()}
    else:
        import torch
        torch.set_num_threads(6)
        torch.manual_seed(42)
        from TTS.tts.configs.xtts_config import XttsConfig
        from TTS.tts.models.xtts import Xtts
        config = XttsConfig()
        config.load_json(str(MODELS / 'xtts/config.json'))
        model = Xtts.init_from_config(config)
        model.load_checkpoint(config, checkpoint_dir=str(MODELS / 'xtts'), eval=True)
        model.to(device)
        assert all(name in model.speaker_manager.speakers for name in XTTS_VOICES.values())
    load_s = round(time.perf_counter() - start, 3)
    print(f'{engine}: model loaded in {load_s}s', flush=True)
    result_path = OUT / f'{engine}.json'
    results = json.loads(result_path.read_text()) if result_path.exists() else {'samples': []}
    results.update(engine=engine, device='cpu' if engine == 'piper' else device, model_load_s=load_s)
    for sample in samples:
        output = folder / f'{sample["id"]}.wav'
        sex = gender(sample)
        expected_voice = (PIPER_VOICES if engine == 'piper' else XTTS_VOICES)[sex]
        expected_device = 'cpu' if engine == 'piper' else device
        if output.exists() and any(r['id'] == sample['id'] and r['text'] == sample['text']
                                   and r['role'] == sample['role'] and r['voice'] == expected_voice
                                   and r.get('device', 'cpu') == expected_device
                                   and r.get('pipeline_version') == PIPELINE_VERSION
                                   for r in results['samples']):
            continue
        start = time.perf_counter()
        if engine == 'piper':
            voice_name = PIPER_VOICES[sex]
            with wave.open(str(output), 'wb') as wav:
                voices[sex].synthesize_wav(sample['text'], wav)
        else:
            import soundfile as sf
            voice_name = XTTS_VOICES[sex]
            with torch.inference_mode():
                generated = model.synthesize(sample['text'], speaker=voice_name,
                                             language='de', enable_text_splitting=True)
            sf.write(str(output), generated['wav'], config.audio.output_sample_rate, subtype='PCM_16')
        elapsed = round(time.perf_counter() - start, 3)
        info = metadata(output)
        result = dict(id=sample['id'], text=sample['text'], role=sample['role'], voice=voice_name,
                      pipeline_version=PIPELINE_VERSION, device=expected_device,
                      file=f'{engine}/{output.name}', generation_s=elapsed,
                      sha256=hashlib.sha256(output.read_bytes()).hexdigest(), **info)
        results['samples'] = [r for r in results['samples'] if r['id'] != sample['id']] + [result]
        result_path.write_text(json.dumps(results, ensure_ascii=False, indent=2) + '\n')
        render_report()
        print(f'{engine}: {sample["id"]}: {elapsed}s generation / {info["duration_s"]}s audio', flush=True)
    render_report()
    build_preview(engine)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['download', 'generate', 'report'])
    parser.add_argument('--engine', choices=['piper', 'xtts', 'all'], default='all')
    parser.add_argument('--limit', type=int)
    parser.add_argument('--device', choices=['cpu', 'mps'], default='cpu')
    args = parser.parse_args()
    if args.action == 'download':
        download_models(args.engine)
    elif args.action == 'report':
        render_report()
    else:
        for engine in (['piper', 'xtts'] if args.engine == 'all' else [args.engine]):
            generate(engine, args.limit, args.device)
