import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import fs from 'node:fs';
import {
  BOOK_TOPICS, VOICE_AGENTS, getSelectedVoiceAgentId, setSelectedVoiceAgent, speakGerman, stopSpeaking,
} from '../../src/data/bookData';
import { speechManifest } from '../../src/data/speechManifest';

const stored = new Map<string, string>();
const storageKey = 'deutsch_selected_voice_agent';
let events: EventTarget;
let audios: FakeAudio[];
let rejectNextPlay = false;

class FakeAudio {
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  paused = false;
  reject: ((reason: Error) => void) | undefined;
  constructor(public src: string) { audios.push(this); }
  play() {
    if (rejectNextPlay) {
      rejectNextPlay = false;
      return new Promise<void>((_, reject) => { this.reject = reject; });
    }
    return Promise.resolve();
  }
  pause() { this.paused = true; }
  removeAttribute(name: string) { if (name === 'src') this.src = ''; }
  load() {}
}

beforeEach(() => {
  stopSpeaking();
  stored.clear();
  events = new EventTarget();
  audios = [];
  rejectNextPlay = false;
  Object.assign(globalThis, {
    window: events,
    localStorage: {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => stored.set(key, value),
    },
    Audio: FakeAudio,
  });
});

test('only two voices remain; stored character choices migrate by gender', () => {
  assert.deepEqual(VOICE_AGENTS.map(voice => voice.name), ['Thorsten', 'Kerstin']);
  for (const [old, expected] of [
    ['frau_weber', 'kerstin'], ['emma', 'kerstin'], ['lukas', 'thorsten'], ['herr_mueller', 'thorsten'],
  ]) {
    stored.set(storageKey, old);
    assert.equal(getSelectedVoiceAgentId(), expected);
    assert.equal(stored.get(storageKey), expected);
  }
});

test('Thorsten is the default while an explicit Kerstin choice is preserved', () => {
  assert.equal(getSelectedVoiceAgentId(), 'thorsten');
  stored.set(storageKey, 'invalid-old-choice');
  assert.equal(getSelectedVoiceAgentId(), 'thorsten');
  setSelectedVoiceAgent('kerstin');
  assert.equal(getSelectedVoiceAgentId(), 'kerstin');
});

test('selected voice resolves a normalized text to its packaged recording', () => {
  setSelectedVoiceAgent('thorsten');
  const text = VOICE_AGENTS[0].sampleText;
  speakGerman(`  ${text.replaceAll(' ', '  ')}  `);
  assert.equal(audios[0].src, speechManifest[text].thorsten);
  assert.match(audios[0].src, /^\/audio\/de\/thorsten\/.+\.mp3$/);
});

test('replaced audio cannot stop the new recording through a late end or play rejection', async () => {
  const text = VOICE_AGENTS[0].sampleText;
  let firstEnded = 0;
  let secondEnded = 0;
  let errors = 0;
  events.addEventListener('speechError', () => errors++);
  rejectNextPlay = true;
  speakGerman(text, 'kerstin', () => firstEnded++);
  const first = audios[0];
  const lateEnd = first.onended!;
  speakGerman(text, 'thorsten', () => secondEnded++);
  const second = audios[1];
  assert.equal(first.paused, true);
  assert.equal(firstEnded, 1);
  lateEnd();
  first.reject!(new Error('late rejection'));
  await Promise.resolve();
  assert.equal(second.paused, false);
  assert.equal(secondEnded, 0);
  assert.equal(errors, 0);
  second.onended!();
  assert.equal(secondEnded, 1);
  assert.equal(second.paused, true);
});

test('changing voice stops ongoing audio and notifies listeners of the new choice', () => {
  let changed: unknown;
  let ended = 0;
  events.addEventListener('voiceAgentChanged', event => { changed = (event as CustomEvent).detail; });
  speakGerman(VOICE_AGENTS[0].sampleText, 'kerstin', () => ended++);
  setSelectedVoiceAgent('thorsten');
  assert.equal(audios[0].paused, true);
  assert.equal(ended, 1);
  assert.equal(changed, 'thorsten');
  stopSpeaking();
  assert.equal(ended, 1);
});

test('missing files and playback errors reset controls with an actionable error', () => {
  let ended = 0;
  let errors = 0;
  events.addEventListener('speechError', () => errors++);
  speakGerman('This text has no recording', 'kerstin', () => ended++);
  assert.equal(audios.length, 0);
  assert.equal(ended, 1);
  assert.equal(errors, 1);
  speakGerman(VOICE_AGENTS[0].sampleText, 'kerstin', () => ended++);
  audios[0].onerror!();
  assert.equal(ended, 2);
  assert.equal(errors, 2);
});

test('every catalog entry ships non-empty audio in both selected voices', () => {
  assert.ok(Object.keys(speechManifest).length >= 80);
  for (const [text, voices] of Object.entries(speechManifest)) {
    assert.ok(text.trim());
    assert.deepEqual(Object.keys(voices).sort(), ['kerstin', 'thorsten']);
    for (const audioPath of Object.values(voices)) {
      assert.match(audioPath, /^\/audio\/de\/(kerstin|thorsten)\/[a-f0-9]+\.mp3$/);
      assert.ok(fs.statSync(`public${audioPath}`).size > 1000);
    }
  }
  assert.ok(speechManifest['die Schulpause'], 'matching game vocabulary is covered');
  assert.ok(speechManifest['Mein Lieblingsfach ist die Biologie'], 'computed subject phrases are covered');
  assert.ok(speechManifest['Deutschland'], 'country names are spoken in German');
  for (const topic of BOOK_TOPICS) {
    for (const word of topic.sampleWords) {
      assert.ok(speechManifest[word.de], `${topic.titleRu}: recording exists for ${word.de}`);
    }
  }
});
