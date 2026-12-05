import { speechManifest } from './speechManifest';

export function normalizeSpeechText(text: string): string {
  return text.normalize('NFC').replace(/\s+/gu, ' ').trim();
}

export function resolveVoiceId(id: string | null | undefined): 'kerstin' | 'thorsten' {
  return ['kerstin', 'frau_weber', 'weber', 'emma'].includes(id || '')
    ? 'kerstin'
    : 'thorsten';
}

export function getSpeechAudioPath(text: string, voice: 'kerstin' | 'thorsten'): string | undefined {
  const entry = speechManifest[normalizeSpeechText(text)];
  return entry?.[voice];
}
