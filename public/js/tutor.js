// Talks to Claude straight from the browser. With no API key saved, it
// uses canned demo replies instead.
import Anthropic from "https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.18.0/+esm";
import { buildTutorSystemPrompt, openingNudge } from "./prompts.js";
import { mockTutorReply } from "./mock.js";
import { getApiKey, getProfile, saveChat } from "./store.js";
import { topicById } from "./topics.js";

const MODEL = "claude-opus-5-5";
const MASTERED = "[MASTERED]";
const stripMarker = (t) => t.replace(/[ \t]*\[MASTERED\][ \t]*/g, " ");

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

const BUTTON_TEXT = {
  hint: '[The student pressed the "I\'m stuck" button and wants a hint.]',
  "got-it": '[The student pressed the "I think I get it!" button.]',
};

// kind: "start" | "message" | "hint" | "got-it". Calls onText(fullTextSoFar) as it streams.
export async function tutorReply(chat, kind, text, onText) {
  const topic = topicById(chat.topicId);
  const userText = kind === "start" ? openingNudge(topic) : BUTTON_TEXT[kind] || text.trim().slice(0, 2000);
  const history = [...chat.messages, { role: "user", content: userText }];

  let reply = "";
  if (isDemo()) {
    for (const chunk of mockTutorReply(topic, getProfile(), kind, userText)) {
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
      system: buildTutorSystemPrompt(getProfile(), topic),
      messages: history,
    });
    stream.on("text", (delta) => {
      reply += delta;
      onText(stripMarker(reply));
    });
    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal") {
      reply = "Hmm, let's get back to our math! What were you thinking about the last question?";
    }
  }

  const mastered = reply.includes(MASTERED);
  reply = stripMarker(reply).trim();
  onText(reply);

  chat.messages = [...history, { role: "assistant", content: reply }];
  if (mastered) {
    chat.mastered = (chat.mastered || 0) + 1;
    chat.masteredAt = [...(chat.masteredAt || []), chat.messages.length - 1];
  }
  saveChat(chat);
  return { reply, mastered };
}

export function friendlyError(err) {
  console.error(err);
  if (err instanceof Anthropic.AuthenticationError)
    return "The API key isn't working. A parent can check it in the Parent corner.";
  if (err instanceof Anthropic.RateLimitError) return "The tutor is busy right now. Wait a moment and try again.";
  if (err instanceof Anthropic.APIConnectionError) return "Couldn't reach the tutor. Check the internet connection.";
  if (err instanceof Anthropic.APIError) return `The tutor had a problem (${err.status}). Try again.`;
  return err?.message || "Something went wrong. Try again.";
}

// Button presses shown as friendly labels; the hidden opening turn is skipped.
export function displayMessages(chat) {
  const masteredAt = new Set(chat.masteredAt || []);
  return chat.messages
    .map((m, i) => ({ ...m, action: m.role === "user" ? actionLabel(m.content) : null, mastered: masteredAt.has(i) }))
    .filter((m) => !(m.role === "user" && m.content.startsWith("[The student just opened")));
}

export function actionLabel(text) {
  if (text.startsWith("[") && text.includes("I'm stuck")) return "💡 I'm stuck — can I get a hint?";
  if (text.startsWith("[") && text.includes("I think I get it")) return "✨ I think I get it!";
  return null;
}
