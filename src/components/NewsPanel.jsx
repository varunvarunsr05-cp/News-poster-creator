import { memo, useState } from "react";
import { NEWS_CATEGORIES } from "../api/newsApi";

const NewsCard = memo(function NewsCard({ article, active, onSelect }) {
  return (
    <button
      onClick={() => onSelect(article)}
      className={`w-full text-left p-3 rounded-lg border transition-colors ${
        active
          ? "bg-coral/10 border-coral"
          : "bg-panel border-line hover:border-coral/50"
      }`}
    >
      <p className="text-sm font-semibold text-ink line-clamp-2 mb-1">
        {article.title}
      </p>
      <p className="text-xs text-subtle">{article.source}</p>
    </button>
  );
});

export default function NewsPanel({
  articles,
  loading,
  error,
  activeArticleId,
  onSelectArticle,
  category,
  onCategoryChange,
  searchQuery,
  onSearchSubmit,
}) {
  const [input, setInput] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) onSearchSubmit(input.trim());
  };

  return (
    <div className="flex flex-col h-full">
      <form onSubmit={handleSubmit} className="mb-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search Indian news..."
          className="w-full px-3 py-2 rounded-md bg-workspace border border-line text-ink text-sm placeholder-subtle focus:outline-none focus:ring-2 focus:ring-coral"
        />
      </form>

      <div className="flex gap-1.5 flex-wrap mb-4">
        {NEWS_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => onCategoryChange(cat)}
            className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize border transition-colors ${
              category === cat && !searchQuery
                ? "bg-coral border-coral text-workspace"
                : "border-line text-subtle hover:border-coral hover:text-coral"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {loading &&
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 rounded-lg skeleton" />
          ))}

        {error && (
          <p className="text-xs text-coral bg-coral/10 border border-coral/30 rounded-md p-3">
            {error}
          </p>
        )}

        {!loading && !error && articles.length === 0 && (
          <p className="text-xs text-subtle p-3">No articles found.</p>
        )}

        {!loading &&
          !error &&
          articles.map((article) => (
            <NewsCard
              key={article.id}
              article={article}
              active={article.id === activeArticleId}
              onSelect={onSelectArticle}
            />
          ))}
      </div>
    </div>
  );
}
