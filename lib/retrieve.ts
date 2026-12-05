// lib/retrieve.ts
// The "smart" feature: find the services that best match a question.
// This is the R (Retrieval) in RAG: we look things up in our own data
// before answering, instead of making things up.

export type Service = {
  id: string;
  name: string;
  category: string;
  description: string;
  tags: string[];
  hours: string;
  location: string;
  contact: string;
};

export type RetrieveResult = {
  answer: string;
  results: Service[];
  keywords: string[];
};

// Common words that don't tell us what the person needs.
const STOP_WORDS = new Set([
  "a", "about", "after", "all", "also", "am", "an", "and", "any", "are", "at",
  "be", "been", "but", "by", "can", "could", "do", "does", "feel", "for",
  "from", "get", "give", "got", "had", "has", "have", "he", "help", "helps",
  "her", "him", "his", "how", "i", "i'm", "if", "im", "in", "is", "it",
  "just", "know", "like", "looking", "me", "my", "near", "need", "needs",
  "not", "now", "of", "on", "or", "our", "please", "she", "so", "some",
  "someone", "somewhere", "that", "the", "them", "there", "they", "this",
  "to", "today", "very", "want", "was", "we", "were", "what", "where", "who",
  "will", "with", "would", "you", "your",
]);

// Weights: a match in the name counts most, then tags, then description.
const NAME_WEIGHT = 3;
const TAG_WEIGHT = 2;
const DESCRIPTION_WEIGHT = 1;

const MAX_RESULTS = 6;

// Profile tags added by the walkthrough (see profileWords in app/page.tsx).
// A matching profile tag gets an extra boost so it outranks generic matches.
const PROFILE_TAGS = new Set([
  "jamaica", "paid", "lowcost", "youngparent", "grandparent", "workingparent", "largefamily",
]);
const PROFILE_BOOST = 3;

// Resources only meant for a specific audience. A service carrying any of
// these tags is shown only when the question includes one of its gated tags.
const GATED_TAGS = new Set(["jamaica", "paid", "youngparent", "grandparent"]);

function isAllowed(service: Service, keywords: string[]): boolean {
  const gated = service.tags.filter((tag) => GATED_TAGS.has(tag));
  return gated.length === 0 || gated.some((tag) => keywords.includes(tag));
}

// Split text into lowercase words: "Kids' meals!" -> ["kids", "meals"]
function toWords(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9']+/g) ?? [];
}

// Turn the question into meaningful keywords (no stop words, no repeats).
export function getKeywords(question: string): string[] {
  const words = toWords(question)
    .map((word) => word.replace(/'s$|'/g, ""))
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
  return [...new Set(words)];
}

// "jobs" should match "job" and vice versa.
function matches(keyword: string, words: Set<string>): boolean {
  if (words.has(keyword)) return true;
  if (keyword.endsWith("s") && words.has(keyword.slice(0, -1))) return true;
  return words.has(keyword + "s");
}

function scoreService(service: Service, keywords: string[]): number {
  const nameWords = new Set(toWords(service.name));
  const tagWords = new Set(service.tags.flatMap(toWords));
  const descriptionWords = new Set(toWords(service.description));

  let score = 0;
  for (const keyword of keywords) {
    if (matches(keyword, nameWords)) score += NAME_WEIGHT;
    if (matches(keyword, tagWords)) score += TAG_WEIGHT;
    if (matches(keyword, descriptionWords)) score += DESCRIPTION_WEIGHT;
    if (PROFILE_TAGS.has(keyword) && service.tags.includes(keyword)) score += PROFILE_BOOST;
  }
  return score;
}

// "food", "kids" -> "food and kids"
function joinWords(words: string[]): string {
  if (words.length <= 1) return words.join("");
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}

export function retrieve(question: string, services: Service[]): RetrieveResult {
  const keywords = getKeywords(question);

  const results = services
    .filter((service) => isAllowed(service, keywords))
    .map((service) => ({ service, score: scoreService(service, keywords) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RESULTS)
    .map((item) => item.service);

  // NEXT STEP: send these results + the question to an LLM
  // (e.g. "Using ONLY these services, write a short, kind answer to: <question>")
  // to get a more natural answer. For now we use a simple template, which
  // means no API key, no cost, and no made-up answers.
  let answer: string;
  if (results.length === 0) {
    answer = "Sorry, I couldn't find a service that matches that.";
  } else {
    // Only mention the words that actually matched something.
    const matched = keywords.filter((keyword) =>
      results.some((service) => scoreService(service, [keyword]) > 0),
    );
    const places = results.length === 1 ? "1 place" : `${results.length} places`;
    answer = `Here ${results.length === 1 ? "is" : "are"} ${places} that can help with ${joinWords(matched)}:`;
  }

  return { answer, results, keywords };
}
