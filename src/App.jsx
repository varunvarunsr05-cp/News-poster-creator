import { useState, useEffect, useCallback, useRef } from "react";
import { HistoryProvider, useHistory } from "./context/HistoryContext";
import { ConnectionsProvider } from "./context/ConnectionsContext";
import { getTopHeadlines, searchNews, NewsApiError } from "./api/newsApi";
import { usePosterEditor } from "./hooks/usePosterEditor";
import { renderPosterToPng } from "./utils/exportPoster";
import NewsPanel from "./components/NewsPanel";
import PosterPreview from "./components/PosterPreview";
import ControlsPanel from "./components/ControlsPanel";
import ExportBar from "./components/ExportBar";
import PostToPlatforms from "./components/PostToPlatforms";
import ConnectionsModal from "./components/ConnectionsModal";

function AppContent() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [category, setCategory] = useState("general");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeArticle, setActiveArticle] = useState(null);
  const [connectionsOpen, setConnectionsOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportedPng, setExportedPng] = useState(null);
  const [mobileTab, setMobileTab] = useState("news"); // news | editor | controls

  const { savePost } = useHistory();
  const editor = usePosterEditor(activeArticle);
  const previewRef = useRef(null);

  const loadNews = useCallback(async (cat, query) => {
    setLoading(true);
    setError(null);
    try {
      const results = query ? await searchNews(query) : await getTopHeadlines(cat);
      setArticles(results);
    } catch (err) {
      setArticles([]);
      setError(
        err instanceof NewsApiError
          ? err.message
          : "Couldn't load news. Check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNews(category, "");
  }, [category, loadNews]);

  const handleCategoryChange = (cat) => {
    setSearchQuery("");
    setCategory(cat);
  };

  const handleSearchSubmit = (query) => {
    setSearchQuery(query);
    loadNews(category, query);
  };

  const handleSelectArticle = (article) => {
    setActiveArticle(article);
    editor.resetToArticle(article);
    setExportedPng(null);
    setMobileTab("editor");
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const png = await renderPosterToPng({
        theme: editor.theme,
        font: editor.font,
        template: editor.template,
        size: editor.size,
        headline: editor.headline,
        body: editor.body,
        photoDataUrl: editor.photoDataUrl,
        photoPosition: editor.photoPosition,
        sourceName: activeArticle?.source,
        subjectName: activeArticle?.subjectName,
      });
      setExportedPng(png);

      const link = document.createElement("a");
      link.href = png;
      link.download = `newsposter-${Date.now()}.png`;
      link.click();
    } finally {
      setExporting(false);
    }
  };

  const handleSaveToHistory = () => {
    savePost({
      id: activeArticle?.id,
      headline: editor.headline,
      body: editor.body,
      themeId: editor.themeId,
      fontId: editor.fontId,
      templateId: editor.templateId,
      sizeId: editor.sizeId,
      source: activeArticle?.source,
    });
  };

  return (
    <div className="min-h-screen bg-workspace flex flex-col">
      <header className="border-b border-line px-4 md:px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-coral text-xl">◆</span>
          <span className="font-display font-bold text-lg tracking-tight">
            NewsPoster
          </span>
        </div>
        <button
          onClick={() => setConnectionsOpen(true)}
          className="px-3 py-1.5 rounded-md border border-line text-xs font-semibold text-ink hover:border-coral transition-colors"
        >
          Connect platforms
        </button>
      </header>

      {/* Mobile tab switcher */}
      <div className="md:hidden flex border-b border-line shrink-0">
        {[
          { id: "news", label: "News" },
          { id: "editor", label: "Poster" },
          { id: "controls", label: "Edit" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setMobileTab(t.id)}
            className={`flex-1 py-2.5 text-xs font-semibold transition-colors ${
              mobileTab === t.id ? "text-coral border-b-2 border-coral" : "text-subtle"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* News panel */}
        <div
          className={`${
            mobileTab === "news" ? "flex" : "hidden"
          } md:flex w-full md:w-72 lg:w-80 border-r border-line p-4 overflow-hidden shrink-0`}
        >
          <NewsPanel
            articles={articles}
            loading={loading}
            error={error}
            activeArticleId={activeArticle?.id}
            onSelectArticle={handleSelectArticle}
            category={category}
            onCategoryChange={handleCategoryChange}
            searchQuery={searchQuery}
            onSearchSubmit={handleSearchSubmit}
          />
        </div>

        {/* Poster preview */}
        <div
          className={`${
            mobileTab === "editor" ? "flex" : "hidden"
          } md:flex flex-1 flex-col items-center justify-center p-4 md:p-8 overflow-y-auto gap-4`}
        >
          <PosterPreview
            theme={editor.theme}
            font={editor.font}
            template={editor.template}
            size={editor.size}
            headline={editor.headline}
            body={editor.body}
            photoDataUrl={editor.photoDataUrl}
            photoPosition={editor.photoPosition}
            sourceName={activeArticle?.source}
            subjectName={activeArticle?.subjectName}
          />

          {activeArticle && (
            <div className="w-full max-w-md space-y-3">
              <ExportBar
                onExport={handleExport}
                onSave={handleSaveToHistory}
                exporting={exporting}
              />
              <PostToPlatforms
                pngDataUrl={exportedPng}
                caption={editor.headline}
                onOpenConnections={() => setConnectionsOpen(true)}
              />
            </div>
          )}
        </div>

        {/* Controls panel */}
        <div
          className={`${
            mobileTab === "controls" ? "flex" : "hidden"
          } md:flex w-full md:w-80 border-l border-line p-4 overflow-hidden shrink-0`}
        >
          {activeArticle ? (
            <ControlsPanel editor={{ ...editor, subjectName: activeArticle?.subjectName }} />
          ) : (
            <p className="text-sm text-subtle p-3">
              Select a news article to start customizing your poster.
            </p>
          )}
        </div>
      </div>

      {connectionsOpen && (
        <ConnectionsModal onClose={() => setConnectionsOpen(false)} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <HistoryProvider>
      <ConnectionsProvider>
        <AppContent />
      </ConnectionsProvider>
    </HistoryProvider>
  );
}
