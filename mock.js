// Canned responses so the UI can be tried without an API key: `npm run mock`.

export function mockPlan(concept) {
  return `(Mock plan — run without MOCK_TUTOR to have Claude write a real one.)

1. Goal: Explain "${concept}" in her own words and use it on a simple problem.
2. Prerequisites: Check she can compare 1/2 and 1/4 using a pizza.
3. Discovery path: pizza slices → money → number line → general rule.
4. Misconceptions: "bigger denominator means bigger fraction".
5. Mastery check: 1/3 vs 1/5 (1/3 is bigger); 2/4 = 1/2.`;
}

const CANNED = {
  start: (l) =>
    `Hi ${l.studentName}! 👋 Before we dive into ${l.concept}, imagine a pizza cut into 4 equal slices. If you eat 1 slice, how much of the pizza did you eat?`,
  hint: () => "No worries! Let's make it smaller: if the pizza had only 2 slices and you ate 1, what part would that be?",
  "got-it": () => "Awesome! Can you explain it to me in your own words, like you're teaching a friend?",
  message: (_l, text) =>
    `Interesting — you said "${text.slice(0, 60)}". What makes you think that? Can you test it with a small example?`,
};

export function* mockTutorReply(lesson, kind, text = "") {
  const reply = (CANNED[kind] || CANNED.message)(lesson, text);
  for (const word of reply.split(/(?<= )/)) yield word;
}
