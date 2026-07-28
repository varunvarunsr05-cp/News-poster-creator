import { forwardRef } from "react";

const PosterPreview = forwardRef(function PosterPreview(
  { theme, font, template, size, headline, body, photoDataUrl, photoPosition, sourceName, subjectName },
  ref
) {
  const aspectRatio = size.width / size.height;

  return (
    <div
      ref={ref}
      className="w-full max-w-md mx-auto rounded-lg overflow-hidden shadow-2xl select-none"
      style={{
        aspectRatio,
        backgroundColor: theme.bg,
        fontFamily: font.body,
      }}
    >
      <div className="h-full w-full flex flex-col">
        {/* Eyebrow bar */}
        <div
          className="px-4 py-2.5 font-extrabold text-sm tracking-wide"
          style={{ backgroundColor: theme.accentColor, color: theme.bg, fontFamily: font.headline }}
        >
          {template.eyebrow}
        </div>

        {/* Headline */}
        <div className="px-4 pt-4 pb-2">
          <p
            className="font-extrabold leading-tight"
            style={{
              color: theme.headlineColor,
              fontFamily: font.headline,
              fontSize: headline.length > 60 ? "1.15rem" : "1.5rem",
            }}
          >
            {headline || "Select a news article to begin"}
          </p>
        </div>

        {/* Photo area */}
        <div className="relative flex-shrink-0" style={{ height: "40%" }}>
          {photoDataUrl ? (
            <img
              src={photoDataUrl}
              alt=""
              className="w-full h-full object-cover"
              style={{
                objectPosition: `${photoPosition.x}% ${photoPosition.y}%`,
              }}
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center text-center px-4"
              style={{
                background: `linear-gradient(135deg, ${theme.accentColor}33, ${theme.bg})`,
                color: theme.bodyColor,
              }}
            >
              <p className="text-sm font-medium">
                {subjectName ? `Photo of ${subjectName}` : "No photo added"}
              </p>
            </div>
          )}
        </div>

        {/* Body text */}
        <div className="px-4 py-3 flex-1 overflow-hidden">
          <p className="text-sm leading-relaxed line-clamp-4" style={{ color: theme.bodyColor }}>
            {body}
          </p>
        </div>

        {/* Footer */}
        <div
          className="px-4 py-2.5 text-xs font-semibold"
          style={{ backgroundColor: theme.footerBg, color: theme.footerText }}
        >
          Source: {sourceName || "Unknown"}
        </div>
      </div>
    </div>
  );
});

export default PosterPreview;
