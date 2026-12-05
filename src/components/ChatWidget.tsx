import { useEffect, useState } from 'react';
import { MessageCircle, Plus, X } from 'lucide-react';
import { ChatProvider, useChat } from './ChatContext';
import { ChatInput } from './ChatInput';
import { ChatMessages } from './ChatMessages';
import { ContactIcons } from './ContactIcons';

interface ContactOptions {
  telegramUrl: string | null;
  gmailUrl: string | null;
}

const emptyContactOptions: ContactOptions = {
  telegramUrl: null,
  gmailUrl: null,
};

export function ChatWidget() {
  return (
    <ChatProvider>
      <ChatWidgetContent />
    </ChatProvider>
  );
}

function ChatWidgetContent() {
  const { currentSessionId, loading, messages, createSession } = useChat();
  const [isOpen, setIsOpen] = useState(false);
  const [chatNotice, setChatNotice] = useState('');
  const [contactOptions, setContactOptions] = useState(emptyContactOptions);

  useEffect(() => {
    if (!isOpen) return;
    let controller: AbortController | undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let retryDelay = 1000;

    const refresh = async () => {
      clearTimeout(retryTimer);
      controller?.abort();
      if (document.visibilityState === 'hidden') return;
      const request = new AbortController();
      controller = request;
      try {
        const response = await fetch('/api/contact-options', {
          cache: 'no-store',
          signal: request.signal,
        });
        if (!response.ok) throw new Error('Contact options unavailable');
        const options: ContactOptions = await response.json();
        if (!request.signal.aborted) {
          setContactOptions(options);
          retryDelay = 1000;
        }
      } catch {
        if (request.signal.aborted) return;
        // Recover from a temporarily unavailable server while the chat is open.
        retryTimer = setTimeout(refresh, retryDelay);
        retryDelay = Math.min(retryDelay * 2, 30000);
      }
    };

    void refresh();
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);

    return () => {
      controller?.abort();
      clearTimeout(retryTimer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [isOpen]);

  const toggleChat = () => {
    if (!isOpen && !currentSessionId) createSession();
    setIsOpen(open => !open);
  };

  const startNewChat = () => {
    if (messages.length === 0) {
      setChatNotice('Вы уже в новом чате. Напишите сообщение, чтобы начать.');
      return;
    }

    createSession();
    setChatNotice('Начат новый чат.');
  };

  useEffect(() => {
    if (messages.length > 0) setChatNotice('');
  }, [messages.length]);

  return (
    <>
      {isOpen && (
        <section
          id="site-chat-window"
          role="dialog"
          aria-modal="false"
          aria-labelledby="site-chat-title"
          className="fixed right-4 z-50 flex w-[min(calc(100vw-2rem),380px)] flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl"
          style={{ bottom: 'calc(88px + env(safe-area-inset-bottom, 0px))', height: 'min(620px, calc(100dvh - 120px - env(safe-area-inset-bottom, 0px)))' }}
        >
          <header className="flex shrink-0 items-center justify-between gap-2 bg-slate-950 px-3 sm:px-4 py-3 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <div className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-400 text-slate-950">
                <MessageCircle size={20} />
              </div>
              <div className="min-w-0">
                <h2 id="site-chat-title" className="font-bold text-sm sm:text-base leading-tight">Обратная связь</h2>
                <p className="hidden min-[400px]:block text-xs text-slate-300">Вопросы по немецкому и материалам</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <ContactIcons
                telegramUrl={contactOptions.telegramUrl}
                gmailUrl={contactOptions.gmailUrl}
              />
              <button
                type="button"
                onClick={startNewChat}
                disabled={loading}
                className="rounded-lg p-2 text-slate-200 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                title="Начать новый чат"
                aria-label="Начать новый чат"
              >
                <Plus size={19} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-2 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
                title="Закрыть чат"
                aria-label="Закрыть чат"
              >
                <X size={19} />
              </button>
            </div>
          </header>

          {chatNotice && (
            <div role="status" className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
              {chatNotice}
            </div>
          )}

          <ChatMessages />
          <ChatInput />
        </section>
      )}

      <button
        type="button"
        onClick={toggleChat}
        aria-label={isOpen ? 'Закрыть чат' : 'Открыть чат'}
        aria-expanded={isOpen}
        aria-controls={isOpen ? 'site-chat-window' : undefined}
        className="fixed right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-rose-500 text-white shadow-xl transition-transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-amber-200"
        style={{ bottom: 'calc(20px + env(safe-area-inset-bottom, 0px))' }}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </>
  );
}
