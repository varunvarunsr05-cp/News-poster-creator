import { useState } from "react";
import { PLATFORMS, useConnections } from "../context/ConnectionsContext";
import { postToPlatform } from "../api/socialPost";

export default function PostToPlatforms({ pngDataUrl, caption, onOpenConnections }) {
  const { connections, isConnected } = useConnections();
  const [selected, setSelected] = useState([]);
  const [results, setResults] = useState({});
  const [posting, setPosting] = useState(false);

  const togglePlatform = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handlePost = async () => {
    if (!pngDataUrl || selected.length === 0) return;
    setPosting(true);
    const nextResults = {};

    for (const platformId of selected) {
      try {
        await postToPlatform(platformId, {
          imageDataUrl: pngDataUrl,
          caption,
          credentials: connections[platformId],
        });
        nextResults[platformId] = { status: "success" };
      } catch (err) {
        nextResults[platformId] = {
          status: "error",
          message: err.message || "Failed to post.",
        };
      }
    }

    setResults(nextResults);
    setPosting(false);
  };

  const connectedPlatforms = PLATFORMS.filter((p) => isConnected(p.id));

  return (
    <div className="bg-panel border border-line rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm text-ink">Post to platforms</h3>
        <button
          onClick={onOpenConnections}
          className="text-xs text-coral hover:underline"
        >
          Manage connections
        </button>
      </div>

      {connectedPlatforms.length === 0 ? (
        <p className="text-xs text-subtle">
          No platforms connected yet. Click "Manage connections" to add your API
          credentials for Instagram, Facebook, Twitter/X, or LinkedIn.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2 mb-4">
            {connectedPlatforms.map((p) => {
              const result = results[p.id];
              return (
                <button
                  key={p.id}
                  onClick={() => togglePlatform(p.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                    selected.includes(p.id)
                      ? "bg-coral/10 border-coral text-coral"
                      : "border-line text-subtle hover:border-coral/50"
                  }`}
                >
                  {p.name}
                  {result?.status === "success" && " ✓"}
                  {result?.status === "error" && " ⚠"}
                </button>
              );
            })}
          </div>

          <button
            onClick={handlePost}
            disabled={selected.length === 0 || posting || !pngDataUrl}
            className="w-full px-4 py-2.5 rounded-md bg-coral text-workspace text-sm font-bold hover:bg-coralDark transition-colors disabled:opacity-40"
          >
            {posting
              ? "Posting…"
              : !pngDataUrl
              ? "Export a PNG first"
              : `Post to ${selected.length || ""} platform${selected.length === 1 ? "" : "s"}`}
          </button>

          {Object.entries(results).length > 0 && (
            <ul className="mt-3 space-y-1">
              {Object.entries(results).map(([id, result]) => (
                <li key={id} className="text-xs">
                  <span className="text-ink font-medium">
                    {PLATFORMS.find((p) => p.id === id)?.name}:
                  </span>{" "}
                  {result.status === "success" ? (
                    <span className="text-coral">Posted successfully</span>
                  ) : (
                    <span className="text-subtle">{result.message}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
