"""Extract a small, reproducible listening corpus from the existing book."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
data = (ROOT / 'src/data/bookData.ts').read_text()
reader = (ROOT / 'src/components/BookReader.tsx').read_text()
samples = []


def add(sample_id, category, text, source, role='narrator'):
    assert text in (data if source.endswith('bookData.ts') else reader), text
    samples.append(dict(id=sample_id, category=category, text=text, source=source, role=role))


for i, word in enumerate(['das Lieblingsfach', 'die Geschwister', 'die Kopfhörer', 'das Würfelspiel'], 1):
    add(f'word-{i}', 'Отдельное слово', word, 'src/data/bookData.ts')
for i, phrase in enumerate(['Lerne Deutsch mit einem Lächeln! Keine Angst vor Fehlern!',
                           'Was hast du in der Brotdose? Einen Apfel und ein leckeres Käsebrot!',
                           'Sehr gut! Genau richtig!'], 1):
    add(f'phrase-{i}', 'Фраза', phrase, 'src/components/BookReader.tsx')
for i, (role, phrase) in enumerate([
    ('lukas', 'Hi! Ich heiße Lukas. Und wie heißt du?'),
    ('emma', 'Hallo Lukas! Ich bin Emma. Alles klar bei dir?'),
    ('lukas', 'Klaro! Deutsch ist heute echt kein Quatsch!'),
], 1):
    add(f'dialogue-{i}', 'Диалог', phrase, 'src/components/BookReader.tsx', role)
agents = data.split('export const VOICE_AGENTS: VoiceAgent[] = [', 1)[1].split('];', 1)[0]
for role, phrase in re.findall(r"id: '([^']+)'.*?sampleText: '([^']+)'", agents, re.S):
    add(f'agent-{role}', 'Проба персонажа', phrase, 'src/data/bookData.ts', role)
long_text = re.findall(r"textToRead = '([^']+)'", reader)[5]
add('page-dach', 'Чтение страницы', long_text, 'src/components/BookReader.tsx')
assert len(samples) == 15
out = ROOT / '.local/tts/pilot'
out.mkdir(parents=True, exist_ok=True)
(out / 'samples.json').write_text(json.dumps(samples, ensure_ascii=False, indent=2) + '\n')
print(f'Prepared {len(samples)} samples: {out / "samples.json"}')
