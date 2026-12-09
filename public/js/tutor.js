// Talks to Claude straight from the browser. With no API key saved, it
// uses canned demo replies instead.
import Anthropic from "https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.18.0/+esm";
import { buildPlanPrompt, buildTutorSystemPrompt, OPENING_NUDGE } from "./prompts.js";
import { mockPlan, mockTutorReply } from "./mock.js";
import { getApiKey, saveLesson } from "./store.js";

const MODEL = "claude-opus-5-5";
const DONE = "[LESSON_COMPLETE]";

// Refusal fallback: if the model declines, the API re-runs the request on a
// fallback model instead of just stopping.
const fallbackOptions = {
  betas: ["server-side-fallback-2026-07-01"],
  fallbacks: "default",
};

export const isDemo = () => !getApiKey();

function client() {
  // The key lives in this browser only (it never goes into the code or GitHub).
  return new Anthropic({ apiKey: getApiKey(), dangerouslyAllowBrowser: true });
}

export async function createLesson({ concept, studentName, parentNotes }) {
  concept = concept.trim().slice(0, 500);
  studentName = studentName.trim().slice(0, 40) || "friend";
  parentNotes = parentNotes.trim().slice(0, 1000);
  if (!concept) throw new Error("Please enter a math concept.");

  let plan;
  if (isDemo()) {
    plan = mockPlan(concept);
  } else {
    const msg = await client().beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      output_config: { effort: "medium" },
      ...fallbackOptions,
      messages: [{ role: "user", content: buildPlanPrompt({ concept, parentNotes }) }],
    });
    if (msg.stop_reason === "refusal") throw new Error("The tutor couldn't plan this topic. Try rephrasing it.");
    plan = msg.content.filter((b) => b.type === "text").map((b) => b.text).join("").trim();
  }

  const lesson = {
    id: crypto.randomUUID().slice(0, 8),
    concept,
    studentName,
    parentNotes,
    plan,
    createdAt: new Date().toISOString(),
    messages: [], // Anthropic MessageParam[] with plain-text content
    finished: false,
  };
  saveLesson(lesson);
  return lesson;
}

const BUTTON_TEXT = {
  hint: '[The student pressed the "I\'m stuck" button and wants a hint.]',
  "got-it": '[The student pressed the "I think I get it!" button.]',
};

// kind: "start" | "message" | "hint" | "got-it". Calls onText(fullTextSoFar) as it streams.
export async function tutorReply(lesson, kind, text, onText) {
  const userText = kind === "start" ? OPENING_NUDGE : BUTTON_TEXT[kind] || text.trim().slice(0, 2000);
  const history = [...lesson.messages, { role: "user", content: userText }];

  let reply = "";
  if (isDemo()) {
    for (const chunk of mockTutorReply(lesson, kind, userText)) {
      reply += chunk;
      onText(reply);
      await new Promise((r) => setTimeout(r, 15));
    }
  } else {
    const stream = client().beta.messages.stream({
      model: MODEL,
      max_tokens: 64000,
      output_config: { effort: "medium" },
      ...fallbackOptions,
      cache_control: { type: "ephemeral" },
      system: buildTutorSystemPrompt(lesson),
      messages: history,
    });
    stream.on("text", (delta) => {
      reply += delta;
      onText(reply.replace(DONE, ""));
    });
    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal") {
      reply = "Hmm, let's get back to our math! What were you thinking about the last question?";
    }
  }

  const finished = reply.includes(DONE);
  reply = reply.replace(DONE, "").trim();
  onText(reply);

  lesson.messages = [...history, { role: "assistant", content: reply }];
  if (finished) lesson.finished = true;
  saveLesson(lesson);
  return { reply, finished };
}

export function friendlyError(err) {
  console.error(err);
  if (err instanceof Anthropic.AuthenticationError)
    return "The API key isn't working. Check it under Tutor setup on the Parent page.";
  if (err instanceof Anthropic.RateLimitError) return "The tutor is busy right now. Wait a moment and try again.";
  if (err instanceof Anthropic.APIConnectionError) return "Couldn't reach the tutor. Check the internet connection.";
  if (err instanceof Anthropic.APIError) return `The tutor had a problem (${err.status}). Try again.`;
  return err?.message || "Something went wrong. Try again.";
}

// The hidden opening nudge isn't shown in the chat.
export function visibleMessages(lesson) {
  return lesson.messages.filter((m) => m.content !== OPENING_NUDGE);
}
