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
    let isMounted = true;

    fetch('/api/contact-options')
      .then(response => response.ok ? response.json() : emptyContactOptions)
      .then((options: ContactOptions) => {
        if (isMounted) setContactOptions(options);
      })
      .catch(() => {
        if (isMounted) setContactOptions(emptyContactOptions);
      });

    return () => {
      isMounted = false;
    };
  }, []);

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
          className="fixed bottom-22 right-4 z-50 flex w-[min(92vw,380px)] flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl"
          style={{ height: 'min(620px, calc(100dvh - 120px))' }}
        >
          <header className="flex items-center justify-between gap-3 bg-slate-950 px-4 py-3 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-400 text-slate-950">
                <MessageCircle size={20} />
              </div>
              <div className="min-w-0">
                <h2 id="site-chat-title" className="truncate font-bold">Обратная связь</h2>
                <p className="text-xs text-slate-300">Вопросы по немецкому и материалам</p>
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
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-rose-500 text-white shadow-xl transition-transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-amber-200"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </>
  );
}
