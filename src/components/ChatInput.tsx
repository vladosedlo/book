import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { useChat } from './ChatContext';

export function ChatInput() {
  const { sendMessage, loading } = useChat();
  const [input, setInput] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    await sendMessage(input);
    setInput('');
  };

  return (
    <form onSubmit={handleSubmit} className="border-t border-stone-200 bg-white p-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Напишите сообщение..."
          aria-label="Сообщение для чата"
          disabled={loading}
          className="flex-1 px-4 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-stone-50 disabled:text-stone-400"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Отправить сообщение"
          className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 disabled:bg-stone-300 disabled:cursor-not-allowed transition-colors"
        >
          <Send size={20} />
        </button>
      </div>
    </form>
  );
}
