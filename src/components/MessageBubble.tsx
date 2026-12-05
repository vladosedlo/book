import React from 'react';
import { ChatMessage } from '../types';

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`min-w-0 max-w-[85%] break-words [overflow-wrap:anywhere] px-4 py-3 rounded-2xl ${
          isUser
            ? 'bg-amber-500 text-white rounded-br-none'
            : 'bg-stone-100 text-slate-900 rounded-bl-none'
        }`}
      >
        <p className="text-sm leading-relaxed">{message.content}</p>
        {message.error && (
          <p className="text-xs mt-2 opacity-75">⚠️ {message.error}</p>
        )}
        <span className="text-xs opacity-60 mt-1 block">
          {new Date(message.timestamp).toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>
    </div>
  );
}
