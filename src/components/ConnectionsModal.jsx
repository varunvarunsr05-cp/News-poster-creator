import { useState } from "react";
import { PLATFORMS, useConnections } from "../context/ConnectionsContext";

const FIELD_LABELS = {
  accessToken: "Access token",
  igUserId: "Instagram Business account ID",
  pageId: "Facebook Page ID",
  apiKey: "API key",
  apiSecret: "API secret",
  accessSecret: "Access token secret",
  authorUrn: "Author URN (e.g. urn:li:person:xxxx)",
};

export default function ConnectionsModal({ onClose }) {
  const { connections, updateConnection, disconnect, isConnected } = useConnections();
  const [activePlatform, setActivePlatform] = useState(PLATFORMS[0].id);
  const [draft, setDraft] = useState(connections[activePlatform] || {});

  const platform = PLATFORMS.find((p) => p.id === activePlatform);

  const selectPlatform = (id) => {
    setActivePlatform(id);
    setDraft(connections[id] || {});
  };

  const handleFieldChange = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    updateConnection(activePlatform, draft);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-panel border border-line rounded-xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-line">
          <h2 className="font-display font-bold text-ink">Connect platforms</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 grid place-items-center rounded-full hover:bg-workspace text-subtle"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <div className="w-40 border-r border-line p-3 space-y-1 shrink-0">
            {PLATFORMS.map((p) => (
              <button
                key={p.id}
                onClick={() => selectPlatform(p.id)}
                className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center justify-between ${
                  activePlatform === p.id
                    ? "bg-coral/10 text-coral"
                    : "text-ink hover:bg-workspace"
                }`}
              >
                {p.name}
                {isConnected(p.id) && (
                  <span className="w-1.5 h-1.5 rounded-full bg-coral" />
                )}
              </button>
            ))}
          </div>

          <div className="flex-1 p-5 overflow-y-auto">
            <p className="text-xs text-subtle mb-4">
              Paste your own {platform.name} API credentials below. You get these
              from {platform.name}'s developer portal after registering an app —
              this tool doesn't generate or store them anywhere except your
              browser's local storage.
            </p>

            <div className="space-y-3">
              {platform.fields.map((field) => (
                <div key={field}>
                  <label className="text-[11px] text-subtle block mb-1">
                    {FIELD_LABELS[field] || field}
                  </label>
                  <input
                    type="password"
                    value={draft[field] || ""}
                    onChange={(e) => handleFieldChange(field, e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-workspace border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-coral"
                    autoComplete="off"
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-2 mt-5">
              <button
                onClick={handleSave}
                className="flex-1 px-4 py-2 rounded-md bg-coral text-workspace text-sm font-bold hover:bg-coralDark transition-colors"
              >
                Save connection
              </button>
              {isConnected(activePlatform) && (
                <button
                  onClick={() => {
                    disconnect(activePlatform);
                    setDraft({});
                  }}
                  className="px-4 py-2 rounded-md border border-line text-sm text-subtle hover:text-coral hover:border-coral transition-colors"
                >
                  Disconnect
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
