// Canned "demo mode" replies, used when no API key is saved.

function opening(topic, name) {
  const hi = `Hi ${name || "there"}! 👋 (Demo mode: a parent can add an API key for the real tutor.)`;
  if (topic.kind === "chat") return `${hi} What math question are you working on? Type it in and we'll figure it out together.`;
  if (topic.kind === "play") return `${hi} Puzzle time! I'm thinking of a number. Double it, add 6, and you get 20. What's my number?`;
  const picks = topic.subtopics.slice(0, 3).join(", ");
  return `${hi} Let's explore ${topic.title.toLowerCase()}. What are you learning about in class right now? Or pick one: ${picks}.`;
}

export function* mockTutorReply(topic, profile, kind, text = "") {
  let reply;
  if (kind === "start") reply = opening(topic, profile.studentName);
  else if (kind === "hint") reply = "No worries! Let's make it smaller. What's the very first thing we know for sure?";
  else if (kind === "got-it") reply = "Awesome! Can you explain it to me in your own words, like you're teaching a friend?";
  else reply = `Interesting — you said "${text.slice(0, 60)}". What makes you think that? Can you test it with a small example?`;
  for (const word of reply.split(/(?<= )/)) yield word;
}
