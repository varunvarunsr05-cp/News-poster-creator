import { useState } from "react";
import { THEMES, FONT_PAIRS, TEMPLATES, EXPORT_SIZES } from "../data/presets";
import PhotoUploadZone from "./PhotoUploadZone";

const TABS = [
  { id: "content", label: "Content" },
  { id: "design", label: "Design" },
  { id: "photo", label: "Photo" },
];

export default function ControlsPanel({ editor }) {
  const [tab, setTab] = useState("content");

  return (
    <div className="flex flex-col h-full">
      <div className="flex gap-1 mb-4 bg-workspace rounded-lg p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 py-2 rounded-md text-xs font-semibold transition-colors ${
              tab === t.id
                ? "bg-coral text-workspace"
                : "text-subtle hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-5 pr-1">
        {tab === "content" && (
          <>
            <div>
              <label className="text-xs font-semibold text-subtle uppercase tracking-wide mb-2 block">
                Template
              </label>
              <div className="grid grid-cols-3 gap-2">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => editor.setTemplateId(t.id)}
                    className={`px-2 py-2 rounded-md text-xs font-medium border transition-colors ${
                      editor.templateId === t.id
                        ? "bg-coral/10 border-coral text-coral"
                        : "border-line text-subtle hover:border-coral/50"
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-subtle uppercase tracking-wide mb-2 block">
                Headline
              </label>
              <textarea
                value={editor.headline}
                onChange={(e) => editor.setHeadline(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 rounded-md bg-workspace border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-coral resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-subtle uppercase tracking-wide mb-2 block">
                Body text
              </label>
              <textarea
                value={editor.body}
                onChange={(e) => editor.setBody(e.target.value)}
                rows={5}
                className="w-full px-3 py-2 rounded-md bg-workspace border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-coral resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-subtle uppercase tracking-wide mb-2 block">
                Export size
              </label>
              <div className="grid grid-cols-2 gap-2">
                {EXPORT_SIZES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => editor.setSizeId(s.id)}
                    className={`px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
                      editor.sizeId === s.id
                        ? "bg-coral/10 border-coral text-coral"
                        : "border-line text-subtle hover:border-coral/50"
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === "design" && (
          <>
            <div>
              <label className="text-xs font-semibold text-subtle uppercase tracking-wide mb-2 block">
                Theme
              </label>
              <div className="grid grid-cols-2 gap-2">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => editor.setThemeId(t.id)}
                    className={`p-2 rounded-md border text-left transition-colors ${
                      editor.themeId === t.id
                        ? "border-coral"
                        : "border-line hover:border-coral/50"
                    }`}
                  >
                    <div className="flex gap-1 mb-1.5">
                      <span
                        className="w-4 h-4 rounded-full border border-line"
                        style={{ backgroundColor: t.bg }}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-line"
                        style={{ backgroundColor: t.accentColor }}
                      />
                    </div>
                    <p className="text-[11px] text-ink">{t.name}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-subtle uppercase tracking-wide mb-2 block">
                Font pairing
              </label>
              <select
                value={editor.fontId}
                onChange={(e) => editor.setFontId(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-workspace border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-coral"
              >
                {FONT_PAIRS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] text-subtle block mb-1">
                Headline size: {editor.headlineSize}px
              </label>
              <input
                type="range"
                min="28"
                max="72"
                value={editor.headlineSize}
                onChange={(e) => editor.setHeadlineSize(Number(e.target.value))}
                className="w-full accent-coral"
              />
            </div>

            <div>
              <label className="text-[11px] text-subtle block mb-1">
                Body size: {editor.bodySize}px
              </label>
              <input
                type="range"
                min="14"
                max="32"
                value={editor.bodySize}
                onChange={(e) => editor.setBodySize(Number(e.target.value))}
                className="w-full accent-coral"
              />
            </div>
          </>
        )}

        {tab === "photo" && (
          <PhotoUploadZone
            subjectName={editor.subjectName}
            photoDataUrl={editor.photoDataUrl}
            photoPosition={editor.photoPosition}
            onUpload={editor.handlePhotoUpload}
            onPositionChange={editor.setPhotoPosition}
            onRemove={() => editor.setPhotoDataUrl(null)}
          />
        )}
      </div>
    </div>
  );
}
