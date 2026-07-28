/**
 * Renders the poster onto an off-screen canvas at full export resolution
 * and returns a PNG data URL. This runs independently of the on-screen
 * preview so export quality isn't limited by the preview's display size.
 */
export async function renderPosterToPng({
  theme,
  font,
  template,
  size,
  headline,
  body,
  photoDataUrl,
  photoPosition,
  sourceName,
  subjectName,
}) {
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");

  const scale = size.width / 1080; // base design at 1080px wide

  // Background
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Eyebrow bar
  const eyebrowHeight = 90 * scale;
  ctx.fillStyle = theme.accentColor;
  ctx.fillRect(0, 0, canvas.width, eyebrowHeight);
  ctx.fillStyle = theme.bg;
  ctx.font = `800 ${34 * scale}px ${font.headline}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(template.eyebrow, 40 * scale, eyebrowHeight / 2);

  let cursorY = eyebrowHeight + 50 * scale;

  // Headline (wrapped)
  ctx.fillStyle = theme.headlineColor;
  ctx.font = `800 ${(headline.length > 60 ? 40 : 52) * scale}px ${font.headline}`;
  ctx.textAlign = "left";
  const headlineLines = wrapText(ctx, headline, canvas.width - 80 * scale);
  const lineHeight = (headline.length > 60 ? 50 : 64) * scale;
  headlineLines.forEach((line) => {
    ctx.fillText(line, 40 * scale, cursorY);
    cursorY += lineHeight;
  });

  cursorY += 20 * scale;

  // Photo area (if provided)
  const photoAreaHeight = size.height * 0.42;
  if (photoDataUrl) {
    const img = await loadImage(photoDataUrl);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, cursorY, canvas.width, photoAreaHeight);
    ctx.clip();
    drawImageCover(ctx, img, 0, cursorY, canvas.width, photoAreaHeight, photoPosition);
    ctx.restore();
  } else {
    // Placeholder gradient block when no photo is supplied
    const grad = ctx.createLinearGradient(0, cursorY, canvas.width, cursorY + photoAreaHeight);
    grad.addColorStop(0, theme.accentColor);
    grad.addColorStop(1, theme.bg);
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(0, cursorY, canvas.width, photoAreaHeight);
    ctx.globalAlpha = 1;

    if (subjectName) {
      ctx.fillStyle = theme.bodyColor;
      ctx.font = `600 ${22 * scale}px ${font.body}`;
      ctx.textAlign = "center";
      ctx.fillText(
        `Photo of ${subjectName}`,
        canvas.width / 2,
        cursorY + photoAreaHeight / 2
      );
      ctx.textAlign = "left";
    }
  }
  cursorY += photoAreaHeight + 50 * scale;

  // Body text
  ctx.fillStyle = theme.bodyColor;
  ctx.font = `500 ${24 * scale}px ${font.body}`;
  const bodyLines = wrapText(ctx, body, canvas.width - 80 * scale);
  const bodyMaxLines = Math.floor((canvas.height - cursorY - 120 * scale) / (36 * scale));
  bodyLines.slice(0, Math.max(bodyMaxLines, 1)).forEach((line) => {
    ctx.fillText(line, 40 * scale, cursorY);
    cursorY += 36 * scale;
  });

  // Footer (source citation)
  const footerHeight = 70 * scale;
  const footerY = canvas.height - footerHeight;
  ctx.fillStyle = theme.footerBg;
  ctx.fillRect(0, footerY, canvas.width, footerHeight);
  ctx.fillStyle = theme.footerText;
  ctx.font = `600 ${20 * scale}px ${font.body}`;
  ctx.textAlign = "left";
  ctx.fillText(`Source: ${sourceName || "Unknown"}`, 40 * scale, footerY + footerHeight / 2);

  return canvas.toDataURL("image/png");
}

function wrapText(ctx, text, maxWidth) {
  if (!text) return [];
  const words = text.split(" ");
  const lines = [];
  let current = "";

  words.forEach((word) => {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  });
  if (current) lines.push(current);
  return lines;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Draws an image into a target rect using "cover" behavior, respecting a
 * percent-based focal point so the user can reposition which part of the
 * photo stays visible when cropped. */
function drawImageCover(ctx, img, x, y, w, h, focal = { x: 50, y: 50 }) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW, drawH, offsetX, offsetY;

  if (imgRatio > boxRatio) {
    drawH = h;
    drawW = h * imgRatio;
    offsetX = -(drawW - w) * (focal.x / 100);
    offsetY = 0;
  } else {
    drawW = w;
    drawH = w / imgRatio;
    offsetX = 0;
    offsetY = -(drawH - h) * (focal.y / 100);
  }

  ctx.drawImage(img, x + offsetX, y + offsetY, drawW, drawH);
}
