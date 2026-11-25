import React from 'react';
import { Mail, Send } from 'lucide-react';

interface ContactIconsProps {
  telegramUrl: string | null;
  gmailUrl: string | null;
}

export function ContactIcons({ telegramUrl, gmailUrl }: ContactIconsProps) {
  return (
    <div className="flex items-center gap-1">
      {telegramUrl && (
        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors"
          title="Написать в Telegram"
          aria-label="Написать в Telegram"
        >
          <Send size={18} />
        </a>
      )}
      {!telegramUrl && (
        <button
          type="button"
          disabled
          className="cursor-not-allowed rounded-lg bg-white/10 p-2 text-slate-400"
          title="Telegram пока не подключён"
          aria-label="Telegram пока не подключён"
        >
          <Send size={18} />
        </button>
      )}
      {gmailUrl && (
        <a
          href={gmailUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors"
          title="Написать на почту через Gmail"
          aria-label="Написать на почту через Gmail"
        >
          <Mail size={18} />
        </a>
      )}
      {!gmailUrl && (
        <button
          type="button"
          disabled
          className="cursor-not-allowed rounded-lg bg-white/10 p-2 text-slate-400"
          title="Gmail пока не подключён"
          aria-label="Gmail пока не подключён"
        >
          <Mail size={18} />
        </button>
      )}
    </div>
  );
}
