// Everything is kept in this browser's localStorage: chats, the student profile
// and the API key. Parent and student need to use the same device and browser.

const CHATS_KEY = "mathDiscovery.chats";
const PROFILE_KEY = "mathDiscovery.profile";
const API_KEY = "mathDiscovery.apiKey";

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

// ---------- chats ----------
// chat: { id, topicId, createdAt, updatedAt, messages: MessageParam[], mastered: number,
//         masteredAt: message indexes where she mastered an area, archived: bool }

function readChats() {
  return read(CHATS_KEY, {});
}

export function listChats() {
  return Object.values(readChats()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getChat(id) {
  return readChats()[id] || null;
}

// The chat she continues when she opens a topic.
export function currentChatFor(topicId) {
  return listChats().find((c) => c.topicId === topicId && !c.archived) || null;
}

export function newChat(topicId) {
  const now = new Date().toISOString();
  const chat = { id: crypto.randomUUID().slice(0, 8), topicId, createdAt: now, updatedAt: now, messages: [], mastered: 0, archived: false };
  saveChat(chat);
  return chat;
}

export function saveChat(chat) {
  const all = readChats();
  chat.updatedAt = new Date().toISOString();
  all[chat.id] = chat;
  localStorage.setItem(CHATS_KEY, JSON.stringify(all));
}

export function deleteChat(id) {
  const all = readChats();
  delete all[id];
  localStorage.setItem(CHATS_KEY, JSON.stringify(all));
}

// ---------- profile ----------
export function getProfile() {
  return read(PROFILE_KEY, { studentName: "", parentNotes: "" });
}

export function setProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

// ---------- API key ----------
export function getApiKey() {
  return localStorage.getItem(API_KEY) || "";
}

export function setApiKey(key) {
  if (key) localStorage.setItem(API_KEY, key.trim());
  else localStorage.removeItem(API_KEY);
}
