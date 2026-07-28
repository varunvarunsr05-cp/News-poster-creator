import { GNEWS_API_KEY } from "./config";

const BASE = "https://api.allorigins.win/raw?url=" + encodeURIComponent("https://gnews.io/api/v4");
export class NewsApiError extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
  }
}

function assertKeyConfigured() {
  if (!GNEWS_API_KEY || GNEWS_API_KEY === "YOUR_API_KEY_HERE") {
    throw new NewsApiError(
      "No API key configured. Add your free GNews key in src/api/config.js.",
      "NO_KEY"
    );
  }
}

/** Very lightweight heuristic to extract a likely "who this is about" name
 * from a headline, so we can label the photo-upload zone usefully.
 * Looks for a capitalized multi-word sequence (a common name pattern). */
export function extractSubjectName(title) {
  const matches = title.match(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})\b/g);
  if (!matches || matches.length === 0) return null;
  // Prefer the longest match (more likely a full name vs a single capitalized word)
  return matches.sort((a, b) => b.length - a.length)[0];
}

function normalizeArticle(article) {
  return {
    id: article.url,
    title: article.title,
    description: article.description,
    content: article.content,
    image: article.image,
    url: article.url,
    source: article.source?.name || "Unknown source",
    publishedAt: article.publishedAt,
    subjectName: extractSubjectName(article.title),
  };
}

/** Top headlines for India, optionally filtered by category. */
export async function getTopHeadlines(category = "general") {
  assertKeyConfigured();
  const url = `${BASE}/top-headlines?category=${encodeURIComponent(
    category
  )}&lang=en&country=in&max=25&apikey=${GNEWS_API_KEY}`;

  const res = await fetch(url);
  const data = await res.json();

  if (!res.ok) {
    if (res.status === 403 || res.status === 429) {
      throw new NewsApiError(
        "Daily free news quota reached. Try again tomorrow, or upgrade your GNews plan.",
        "RATE_LIMIT"
      );
    }
    throw new NewsApiError(
      data.errors?.[0] || "Couldn't load news right now.",
      "FETCH_ERROR"
    );
  }

  return (data.articles || []).map(normalizeArticle);
}

export async function searchNews(query) {
  assertKeyConfigured();
  const url = `${BASE}/search?q=${encodeURIComponent(
    query
  )}&lang=en&country=in&max=25&apikey=${GNEWS_API_KEY}`;

  const res = await fetch(url);
  const data = await res.json();

  if (!res.ok) {
    if (res.status === 403 || res.status === 429) {
      throw new NewsApiError(
        "Daily free news quota reached. Try again tomorrow, or upgrade your GNews plan.",
        "RATE_LIMIT"
      );
    }
    throw new NewsApiError(
      data.errors?.[0] || "Couldn't search news right now.",
      "FETCH_ERROR"
    );
  }

  return (data.articles || []).map(normalizeArticle);
}

export const NEWS_CATEGORIES = [
  "general",
  "nation",
  "business",
  "technology",
  "sports",
  "entertainment",
  "health",
  "science",
];
