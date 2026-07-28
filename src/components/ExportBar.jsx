import { useState } from "react";

export default function ExportBar({ onExport, onSave, exporting }) {
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onSave();
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={handleSave}
        className="flex-1 px-4 py-2.5 rounded-md border border-line text-ink text-sm font-semibold hover:border-coral transition-colors"
      >
        {saved ? "✓ Saved" : "Save to history"}
      </button>
      <button
        onClick={onExport}
        disabled={exporting}
        className="flex-1 px-4 py-2.5 rounded-md bg-coral text-workspace text-sm font-bold hover:bg-coralDark transition-colors disabled:opacity-50"
      >
        {exporting ? "Exporting…" : "Download PNG"}
      </button>
    </div>
  );
}
