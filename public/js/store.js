// Everything is kept in this browser's localStorage: lessons and the API key.
// Parent and student need to use the same device and browser.

const LESSONS_KEY = "mathDiscovery.lessons";
const API_KEY = "mathDiscovery.apiKey";

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(LESSONS_KEY)) || {};
  } catch {
    return {};
  }
}

function writeAll(all) {
  localStorage.setItem(LESSONS_KEY, JSON.stringify(all));
}

export function listLessons() {
  return Object.values(readAll()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getLesson(id) {
  return readAll()[id] || null;
}

export function saveLesson(lesson) {
  const all = readAll();
  all[lesson.id] = lesson;
  writeAll(all);
}

export function deleteLesson(id) {
  const all = readAll();
  delete all[id];
  writeAll(all);
}

export function getApiKey() {
  return localStorage.getItem(API_KEY) || "";
}

export function setApiKey(key) {
  if (key) localStorage.setItem(API_KEY, key.trim());
  else localStorage.removeItem(API_KEY);
}
