import { useState, useCallback, useRef } from "react";

export default function PhotoUploadZone({
  subjectName,
  photoDataUrl,
  photoPosition,
  onUpload,
  onPositionChange,
  onRemove,
}) {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files?.[0];
      if (file) onUpload(file);
    },
    [onUpload]
  );

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) onUpload(file);
  };

  return (
    <div>
      <label className="text-xs font-semibold text-subtle uppercase tracking-wide mb-2 block">
        {subjectName ? `Photo of ${subjectName}` : "Photo (optional)"}
      </label>

      {!photoDataUrl ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
            dragActive ? "border-coral bg-coral/10" : "border-line hover:border-coral/50"
          }`}
        >
          <p className="text-2xl mb-1">📷</p>
          <p className="text-xs text-subtle">
            Drag & drop{subjectName ? ` a photo of ${subjectName}` : " a photo"}, or click to
            browse
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      ) : (
        <div className="space-y-2">
          <div className="relative rounded-lg overflow-hidden border border-line">
            <img
              src={photoDataUrl}
              alt="Uploaded"
              className="w-full h-32 object-cover"
              style={{ objectPosition: `${photoPosition.x}% ${photoPosition.y}%` }}
            />
            <button
              onClick={onRemove}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-workspace/80 text-ink text-xs hover:bg-coral transition-colors"
              aria-label="Remove photo"
            >
              ✕
            </button>
          </div>

          <div>
            <label className="text-[11px] text-subtle block mb-1">Focal point (horizontal)</label>
            <input
              type="range"
              min="0"
              max="100"
              value={photoPosition.x}
              onChange={(e) => onPositionChange({ ...photoPosition, x: Number(e.target.value) })}
              className="w-full accent-coral"
            />
          </div>
          <div>
            <label className="text-[11px] text-subtle block mb-1">Focal point (vertical)</label>
            <input
              type="range"
              min="0"
              max="100"
              value={photoPosition.y}
              onChange={(e) => onPositionChange({ ...photoPosition, y: Number(e.target.value) })}
              className="w-full accent-coral"
            />
          </div>
        </div>
      )}
    </div>
  );
}
