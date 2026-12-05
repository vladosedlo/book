import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { getSpeechAudioPath, resolveVoiceId } from "./src/data/speechAssets";
import { createContactOptionsReader } from "./server/contactOptions";

const readContactOptions = createContactOptionsReader();
// Shell/deployment variables take priority; local settings override .env.
dotenv.config({ path: [".env.local", ".env"] });

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

const CHAT_TEST_REPLY = "Привет! Чат пока работает в тестовом режиме. Связаться с нами можно в Telegram или по электронной почте нажав на интерактивные ссылки выше.";

// Chat session storage
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  error?: string;
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

interface ChatFeedback {
  id: string;
  sessionId: string;
  messageId: string;
  rating?: number;
  text: string;
  timestamp: number;
}

const sessions = new Map<string, ChatSession>();
const feedbackEntries: ChatFeedback[] = [];

// Compatibility endpoint: serve an existing Piper recording, with no inference API.
app.post("/api/tts", (req, res) => {
  const { text, agentId } = req.body as { text?: string; agentId?: string };
  if (typeof text !== "string" || !text.trim()) {
    return res.status(400).json({ error: "Missing 'text' parameter" });
  }
  const audioPath = getSpeechAudioPath(text, resolveVoiceId(agentId));
  if (!audioPath) return res.status(404).json({ error: "Recording not found" });
  const assetRoot = process.env.NODE_ENV === "production" ? "dist" : "public";
  res.setHeader("Content-Type", "audio/mpeg");
  res.setHeader("Cache-Control", "public, max-age=86400");
  return res.sendFile(path.join(process.cwd(), assetRoot, audioPath.slice(1)));
});

// Chat endpoints
app.post("/api/chat", async (req, res) => {
  try {
    const { message, sessionId } = req.body as { message?: string; sessionId?: string };

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Missing 'message' parameter" });
    }

    if (!sessionId) {
      return res.status(400).json({ error: "Missing 'sessionId' parameter" });
    }

    // Get or create session
    let session = sessions.get(sessionId);
    if (!session) {
      session = {
        id: sessionId,
        title: `Chat ${new Date().toLocaleString()}`,
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      sessions.set(sessionId, session);
    }

    // Add user message to session
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: Date.now(),
    };
    session.messages.push(userMessage);

    // Add assistant message to session
    const assistantMessage: ChatMessage = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      content: CHAT_TEST_REPLY,
      timestamp: Date.now(),
    };
    session.messages.push(assistantMessage);
    session.updatedAt = Date.now();
    sessions.set(sessionId, session);

    res.json({ response: CHAT_TEST_REPLY });
  } catch (error: any) {
    const msg = error?.message || String(error);
    console.error("[Chat] Error:", msg);
    const status = msg.includes("API key") || msg.includes("PERMISSION_DENIED") ? 503 : 500;
    return res.status(status).json({ error: msg || "Chat generation failed" });
  }
});

app.get("/api/sessions", (_req, res) => {
  const sessionList = Array.from(sessions.values()).map(s => ({
    id: s.id,
    title: s.title,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    messageCount: s.messages.length,
  }));
  res.json({ sessions: sessionList });
});

app.post("/api/sessions", (req, res) => {
  const sessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const newSession: ChatSession = {
    id: sessionId,
    title: `Chat ${new Date().toLocaleString()}`,
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  sessions.set(sessionId, newSession);
  res.json({ session: newSession });
});

app.get("/api/sessions/:id", (req, res) => {
  const session = sessions.get(req.params.id);
  if (!session) {
    return res.status(404).json({ error: "Session not found" });
  }
  res.json({ session });
});

app.get("/api/sessions/:id/messages", (req, res) => {
  const session = sessions.get(req.params.id);
  if (!session) {
    return res.status(404).json({ error: "Session not found" });
  }
  res.json({ messages: session.messages });
});

app.delete("/api/sessions/:id", (req, res) => {
  const deleted = sessions.delete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: "Session not found" });
  }
  res.json({ success: true });
});

app.post("/api/feedback", (req, res) => {
  try {
    const { sessionId, messageId, rating, text } = req.body as {
      sessionId?: string;
      messageId?: string;
      rating?: number;
      text?: string;
    };

    if (!sessionId || !messageId) {
      return res.status(400).json({ error: "Missing sessionId or messageId" });
    }

    const feedback: ChatFeedback = {
      id: `feedback-${Date.now()}`,
      sessionId,
      messageId,
      rating,
      text: text || "",
      timestamp: Date.now(),
    };

    feedbackEntries.push(feedback);
    res.json({ feedback });
  } catch (error: any) {
    res.status(500).json({ error: error?.message || "Feedback submission failed" });
  }
});

app.get("/api/contact-options", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json(readContactOptions());
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", tts: "piper", voices: ["kerstin", "thorsten"], chat: "enabled" });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const host = process.env.HOST || "0.0.0.0";
  app.listen(PORT, host, () => {
    console.log(`Server running on http://${host}:${PORT}  (open http://localhost:${PORT})`);
    console.log("[TTS] Local Piper recordings: Kerstin and Thorsten");
  });
}

startServer();
