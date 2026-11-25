import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useChat } from './ChatContext';

export function SessionPanel() {
  const { sessions, currentSessionId, createSession, switchSession, deleteSession } = useChat();

  return (
    <div className="w-64 bg-white border-r border-stone-200 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-stone-200">
        <button
          onClick={createSession}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
        >
          <Plus size={20} />
          Новый чат
        </button>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto">
        {sessions.length === 0 ? (
          <div className="p-4 text-center text-stone-500 text-sm">
            Нет чатов. Создайте новый.
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {sessions.map(session => (
              <div
                key={session.id}
                className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                  currentSessionId === session.id
                    ? 'bg-amber-100 border border-amber-300'
                    : 'hover:bg-stone-100'
                }`}
              >
                <div
                  onClick={() => switchSession(session.id)}
                  className="flex-1 min-w-0"
                >
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {session.title}
                  </p>
                  <p className="text-xs text-stone-500">
                    {session.messages.length} сообщений
                  </p>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteSession(session.id);
                  }}
                  className="ml-2 p-1 opacity-0 group-hover:opacity-100 hover:bg-red-100 rounded transition-all"
                  title="Удалить чат"
                >
                  <Trash2 size={16} className="text-red-500" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
