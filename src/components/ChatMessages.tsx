import React, { useEffect, useRef } from 'react';
import { MessageBubble } from './MessageBubble';
import { useChat } from './ChatContext';

export function ChatMessages() {
  const { messages, loading, currentSessionId } = useChat();
  const endRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!currentSessionId) {
    return (
      <div className="flex-1 min-h-0 overflow-y-auto flex items-center justify-center p-4 sm:p-6">
        <p className="text-stone-500 text-center">Создайте новый чат, чтобы начать</p>
      </div>
    );
  }

  if (messages.length === 0 && !loading) {
    return (
      <div className="flex-1 min-h-0 overflow-y-auto flex items-center justify-center p-4 sm:p-6">
        <p className="text-stone-500 text-center leading-relaxed">
          Здравствуйте! Задайте вопрос по учебнику или немецкому языку.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
      {messages.map(message => (
        <MessageBubble key={message.id} message={message} />
      ))}
      {loading && (
        <div className="flex justify-start mb-4">
          <div className="bg-stone-100 text-slate-900 px-4 py-3 rounded-2xl rounded-bl-none">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-stone-400 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-stone-400 rounded-full animate-bounce delay-100" />
              <div className="w-2 h-2 bg-stone-400 rounded-full animate-bounce delay-200" />
            </div>
          </div>
        </div>
      )}
      <div ref={endRef} />
    </div>
  );
}
