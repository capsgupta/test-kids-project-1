import express from "express";
import Anthropic from "@anthropic-ai/sdk";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildPlanPrompt, buildTutorSystemPrompt, OPENING_NUDGE } from "./prompts.js";
import { mockPlan, mockTutorReply } from "./mock.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(here, "data", "lessons.json");
const PORT = Number(process.env.PORT) || 3000;
const MODEL = "claude-opus-5-5";
const MOCK = process.env.MOCK_TUTOR === "1";

// Credentials come from ANTHROPIC_API_KEY or an `ant auth login` profile.
const client = MOCK ? null : new Anthropic();

// ---------- tiny JSON-file store ----------
function loadLessons() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch {
    return {};
  }
}
const lessons = loadLessons();
function saveLessons() {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(lessons, null, 2));
}

// Shared request options: refusal fallback lets the API re-run a declined
// request on a fallback model instead of just stopping.
const fallbackOptions = {
  betas: ["server-side-fallback-2026-07-01"],
  fallbacks: "default",
};

function textOf(message) {
  return message.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
}

// ---------- app ----------
const app = express();
app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(here, "public")));

// Parent creates a lesson. Claude drafts a hidden teaching plan first.
app.post("/api/lessons", async (req, res) => {
  const concept = String(req.body.concept || "").trim().slice(0, 500);
  const studentName = String(req.body.studentName || "").trim().slice(0, 40) || "friend";
  const parentNotes = String(req.body.parentNotes || "").trim().slice(0, 1000);
  if (!concept) return res.status(400).json({ error: "Please enter a math concept." });

  try {
    let plan;
    if (MOCK) {
      plan = mockPlan(concept);
    } else {
      const msg = await client.beta.messages.create({
        model: MODEL,
        max_tokens: 16000,
        output_config: { effort: "medium" },
        ...fallbackOptions,
        messages: [{ role: "user", content: buildPlanPrompt({ concept, parentNotes }) }],
      });
      if (msg.stop_reason === "refusal") {
        return res.status(422).json({ error: "The tutor couldn't plan this topic. Try rephrasing it." });
      }
      plan = textOf(msg).trim();
    }

    const id = randomUUID().slice(0, 8);
    lessons[id] = {
      id,
      concept,
      studentName,
      parentNotes,
      plan,
      createdAt: new Date().toISOString(),
      messages: [], // Anthropic.MessageParam[] (plain text content)
      finished: false,
    };
    saveLessons();
    res.json(publicLesson(lessons[id], true));
  } catch (err) {
    handleError(err, res);
  }
});

app.get("/api/lessons", (_req, res) => {
  const list = Object.values(lessons)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((l) => ({
      id: l.id,
      concept: l.concept,
      studentName: l.studentName,
      createdAt: l.createdAt,
      turns: l.messages.filter((m) => m.role === "user").length - 1,
      finished: l.finished,
    }));
  res.json(list);
});

// ?view=parent includes the plan and parent notes; the student view doesn't.
app.get("/api/lessons/:id", (req, res) => {
  const lesson = lessons[req.params.id];
  if (!lesson) return res.status(404).json({ error: "Lesson not found." });
  res.json(publicLesson(lesson, req.query.view === "parent"));
});

app.delete("/api/lessons/:id", (req, res) => {
  delete lessons[req.params.id];
  saveLessons();
  res.json({ ok: true });
});

// Student sends a message (or starts the lesson). Streams the tutor reply as SSE.
app.post("/api/lessons/:id/chat", async (req, res) => {
  const lesson = lessons[req.params.id];
  if (!lesson) return res.status(404).json({ error: "Lesson not found." });

  const kind = req.body.kind || "message"; // "start" | "message" | "hint" | "got-it"
  let userText;
  if (kind === "start") {
    if (lesson.messages.length) return res.status(400).json({ error: "Lesson already started." });
    userText = OPENING_NUDGE;
  } else if (kind === "hint") {
    userText = "[The student pressed the \"I'm stuck\" button and wants a hint.]";
  } else if (kind === "got-it") {
    userText = "[The student pressed the \"I think I get it!\" button.]";
  } else {
    userText = String(req.body.text || "").trim().slice(0, 2000);
    if (!userText) return res.status(400).json({ error: "Empty message." });
  }

  const history = [...lesson.messages, { role: "user", content: userText }];

  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });
  const send = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

  try {
    let reply = "";
    if (MOCK) {
      for (const chunk of mockTutorReply(lesson, kind, userText)) {
        reply += chunk;
        send("delta", { text: chunk });
        await new Promise((r) => setTimeout(r, 15));
      }
    } else {
      const stream = client.beta.messages.stream({
        model: MODEL,
        max_tokens: 64000,
        output_config: { effort: "medium" },
        ...fallbackOptions,
        cache_control: { type: "ephemeral" },
        system: buildTutorSystemPrompt(lesson),
        messages: history,
      });
      for await (const event of stream) {
        if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
          reply += event.delta.text;
          send("delta", { text: event.delta.text });
        }
      }
      const final = await stream.finalMessage();
      if (final.stop_reason === "refusal") {
        reply = "Hmm, let's get back to our math! What were you thinking about the last question?";
        send("replace", { text: reply });
      }
    }

    // Lesson-complete marker the tutor adds when the student has shown mastery.
    const DONE = "[LESSON_COMPLETE]";
    if (reply.includes(DONE)) {
      lesson.finished = true;
      reply = reply.replace(DONE, "").trim();
      send("replace", { text: reply });
      send("finished", {});
    }

    lesson.messages = [...history, { role: "assistant", content: reply }];
    saveLessons();
    send("done", {});
  } catch (err) {
    console.error(err);
    send("error", { error: friendlyError(err) });
  }
  res.end();
});

function publicLesson(lesson, forParent) {
  const base = {
    id: lesson.id,
    concept: lesson.concept,
    studentName: lesson.studentName,
    finished: lesson.finished,
    createdAt: lesson.createdAt,
    // Hide the hidden opening nudge and button markers from the chat view.
    messages: lesson.messages
      .filter((m, i) => !(i === 0 && m.role === "user"))
      .map((m) => ({ role: m.role, content: m.content })),
  };
  return forParent ? { ...base, plan: lesson.plan, parentNotes: lesson.parentNotes } : base;
}

function friendlyError(err) {
  if (err instanceof Anthropic.CredentialsError || err instanceof Anthropic.AuthenticationError)
    return "The tutor isn't set up yet (missing or invalid API key).";
  if (err instanceof Anthropic.RateLimitError)
    return "The tutor is busy right now. Wait a moment and try again.";
  if (err instanceof Anthropic.APIError) return `The tutor had a problem (${err.status}). Try again.`;
  return "Something went wrong. Try again.";
}

function handleError(err, res) {
  console.error(err);
  res.status(err instanceof Anthropic.APIError && err.status ? 502 : 500).json({ error: friendlyError(err) });
}

app.listen(PORT, () => {
  console.log(`Socratic math tutor running at http://localhost:${PORT}${MOCK ? "  (MOCK mode)" : ""}`);
});
