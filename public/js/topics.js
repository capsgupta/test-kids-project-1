// Broad topics shown in the sidebar. Based on 7th-grade math (Common Core grade 7),
// plus a free-form chat and a puzzle activity.

export const TOPIC_GROUPS = [
  {
    label: "Learn",
    topics: [
      {
        id: "ratios",
        emoji: "⚖️",
        title: "Ratios & proportions",
        blurb: "Unit rates, proportions, scale drawings",
        subtopics: ["unit rates", "equivalent ratios", "proportional relationships and tables", "graphs of proportional relationships", "scale drawings"],
      },
      {
        id: "percents",
        emoji: "💯",
        title: "Percents",
        blurb: "Discounts, tax, tips, percent change",
        subtopics: ["what percent means", "percent of a number", "discounts and sales tax", "tips and markups", "percent increase and decrease", "simple interest"],
      },
      {
        id: "negatives",
        emoji: "🌡️",
        title: "Negative numbers",
        blurb: "Add, subtract, multiply, divide integers",
        subtopics: ["negatives on a number line", "adding integers", "subtracting integers", "multiplying and dividing integers", "absolute value"],
      },
      {
        id: "fractions",
        emoji: "🍕",
        title: "Fractions & decimals",
        blurb: "Operations and converting between them",
        subtopics: ["equivalent fractions", "adding and subtracting fractions", "multiplying fractions", "dividing fractions", "fractions to decimals", "repeating decimals"],
      },
      {
        id: "equations",
        emoji: "🧩",
        title: "Expressions & equations",
        blurb: "Variables, two-step equations, inequalities",
        subtopics: ["what a variable is", "simplifying expressions", "the distributive property", "one-step equations", "two-step equations", "inequalities"],
      },
      {
        id: "geometry",
        emoji: "📐",
        title: "Geometry",
        blurb: "Angles, circles, area, volume",
        subtopics: ["angle relationships", "triangles", "circumference of a circle", "area of a circle", "area of shapes", "surface area and volume"],
      },
      {
        id: "stats",
        emoji: "🎲",
        title: "Statistics & probability",
        blurb: "Mean, median, chance, sampling",
        subtopics: ["mean, median and mode", "range and spread", "random samples", "probability of simple events", "compound events"],
      },
    ],
  },
  {
    label: "Chat",
    topics: [
      {
        id: "homework",
        emoji: "💬",
        title: "Help with a math question",
        blurb: "Homework or anything you're curious about",
        kind: "chat",
      },
    ],
  },
  {
    label: "Play",
    topics: [
      {
        id: "puzzles",
        emoji: "🧠",
        title: "Math puzzle challenge",
        blurb: "Brain teasers and number riddles",
        kind: "play",
      },
    ],
  },
];

export const ALL_TOPICS = TOPIC_GROUPS.flatMap((g) => g.topics);
export const topicById = (id) => ALL_TOPICS.find((t) => t.id === id) || null;
