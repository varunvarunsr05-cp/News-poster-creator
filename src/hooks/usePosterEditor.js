import { useState, useCallback, useMemo } from "react";
import { THEMES, FONT_PAIRS, TEMPLATES, EXPORT_SIZES } from "../data/presets";

export function usePosterEditor(article) {
  const [themeId, setThemeId] = useState(THEMES[0].id);
  const [fontId, setFontId] = useState(FONT_PAIRS[0].id);
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id);
  const [sizeId, setSizeId] = useState(EXPORT_SIZES[0].id);
  const [headline, setHeadline] = useState(article?.title || "");
  const [body, setBody] = useState(article?.description || "");
  const [headlineSize, setHeadlineSize] = useState(48);
  const [bodySize, setBodySize] = useState(22);
  const [photoDataUrl, setPhotoDataUrl] = useState(null);
  const [photoPosition, setPhotoPosition] = useState({ x: 50, y: 50 }); // percent-based focal point

  const theme = useMemo(() => THEMES.find((t) => t.id === themeId) || THEMES[0], [themeId]);
  const font = useMemo(() => FONT_PAIRS.find((f) => f.id === fontId) || FONT_PAIRS[0], [fontId]);
  const template = useMemo(() => TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0], [templateId]);
  const size = useMemo(() => EXPORT_SIZES.find((s) => s.id === sizeId) || EXPORT_SIZES[0], [sizeId]);

  const resetToArticle = useCallback((newArticle) => {
    setHeadline(newArticle?.title || "");
    setBody(newArticle?.description || "");
    setPhotoDataUrl(null);
    setPhotoPosition({ x: 50, y: 50 });
  }, []);

  const handlePhotoUpload = useCallback((file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoDataUrl(reader.result);
    reader.readAsDataURL(file);
  }, []);

  return {
    // selections
    themeId, setThemeId, theme,
    fontId, setFontId, font,
    templateId, setTemplateId, template,
    sizeId, setSizeId, size,
    // editable text
    headline, setHeadline,
    body, setBody,
    headlineSize, setHeadlineSize,
    bodySize, setBodySize,
    // photo
    photoDataUrl, setPhotoDataUrl,
    photoPosition, setPhotoPosition,
    handlePhotoUpload,
    // actions
    resetToArticle,
  };
}
