import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ChatSession, ChatMessage } from '../types';

interface ChatContextType {
  sessions: ChatSession[];
  currentSessionId: string | null;
  messages: ChatMessage[];
  loading: boolean;
  feedbackOpen: boolean;
  createSession: () => void;
  switchSession: (sessionId: string) => void;
  deleteSession: (sessionId: string) => void;
  sendMessage: (content: string) => Promise<void>;
  setFeedbackOpen: (open: boolean) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

function readStoredSessions(): ChatSession[] {
  try {
    const stored = localStorage.getItem('chat_sessions');
    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed as ChatSession[] : [];
  } catch (error) {
    console.error('Failed to load chat sessions:', error);
    return [];
  }
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [initialChatState] = useState(() => {
    const storedSessions = readStoredSessions();
    const currentSession = storedSessions[0];
    return {
      sessions: storedSessions,
      currentSessionId: currentSession?.id ?? null,
      messages: currentSession?.messages ?? [],
    };
  });
  const [sessions, setSessions] = useState<ChatSession[]>(initialChatState.sessions);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(initialChatState.currentSessionId);
  const [messages, setMessages] = useState<ChatMessage[]>(initialChatState.messages);
  const [loading, setLoading] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  // Save sessions to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('chat_sessions', JSON.stringify(sessions));
    } catch (error) {
      console.error('Failed to save chat sessions:', error);
    }
  }, [sessions]);

  const createSession = () => {
    const newSession: ChatSession = {
      id: `session-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      title: `Chat ${new Date().toLocaleTimeString()}`,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setSessions(currentSessions => [newSession, ...currentSessions]);
    setCurrentSessionId(newSession.id);
    setMessages([]);
  };

  const switchSession = (sessionId: string) => {
    const session = sessions.find(s => s.id === sessionId);
    if (session) {
      setCurrentSessionId(sessionId);
      setMessages(session.messages);
    }
  };

  const deleteSession = (sessionId: string) => {
    setSessions(sessions.filter(s => s.id !== sessionId));
    if (currentSessionId === sessionId) {
      if (sessions.length > 1) {
        const remaining = sessions.filter(s => s.id !== sessionId);
        setCurrentSessionId(remaining[0].id);
        setMessages(remaining[0].messages);
      } else {
        setCurrentSessionId(null);
        setMessages([]);
      }
    }
  };

  const sendMessage = async (content: string) => {
    if (!currentSessionId) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);

    setLoading(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: content, sessionId: currentSessionId }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || `Ошибка сервера: ${response.status}`);
      }

      if (typeof data.response !== 'string') {
        throw new Error('Сервер не вернул ответ чата.');
      }
      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.response,
        timestamp: Date.now(),
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      setMessages(finalMessages);

      setSessions(currentSessions => currentSessions.map(s =>
        s.id === currentSessionId
          ? { ...s, messages: finalMessages, updatedAt: Date.now() }
          : s
      ));
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: 'Не удалось получить ответ. Попробуйте ещё раз или напишите нам через Telegram или Gmail.',
        timestamp: Date.now(),
        error: String(error),
      };
      setMessages([...updatedMessages, errorMessage]);
      setSessions(currentSessions => currentSessions.map(session =>
        session.id === currentSessionId
          ? { ...session, messages: [...updatedMessages, errorMessage], updatedAt: Date.now() }
          : session
      ));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ChatContext.Provider
      value={{
        sessions,
        currentSessionId,
        messages,
        loading,
        feedbackOpen,
        createSession,
        switchSession,
        deleteSession,
        sendMessage,
        setFeedbackOpen,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
}
