/**
 * IMPORTANT LIMITATION (please read):
 *
 * Instagram and Facebook's publishing APIs require the image to be hosted at
 * a publicly-reachable URL — they fetch it themselves server-side, they don't
 * accept an uploaded file or a base64 data URL directly. Since this app
 * generates the poster client-side (a data URL in the browser), Instagram/
 * Facebook posting can't complete without an extra step: uploading the PNG
 * somewhere public first (e.g. your own image host, or a service like
 * Cloudinary/imgbb), then passing that URL to Instagram's API.
 *
 * Twitter/X and LinkedIn's APIs *do* accept direct binary/base64 image
 * uploads, so those two can post directly from the browser once you've
 * supplied valid credentials.
 *
 * This file implements what's actually possible for each platform and
 * throws a clear, honest error for the two that need an extra hosting step,
 * rather than pretending to post and silently failing.
 */

class PostError extends Error {}

export async function postToPlatform(platformId, { imageDataUrl, caption, credentials }) {
  if (!credentials) {
    throw new PostError("Not connected. Add credentials in Manage connections.");
  }

  switch (platformId) {
    case "twitter":
      return postToTwitter({ imageDataUrl, caption, credentials });
    case "linkedin":
      return postToLinkedIn({ imageDataUrl, caption, credentials });
    case "instagram":
      throw new PostError(
        "Instagram's API requires a publicly-hosted image URL, not a browser file. Host the PNG somewhere public first, then post via Instagram's API directly."
      );
    case "facebook":
      throw new PostError(
        "Facebook's Page API requires a publicly-hosted image URL for this flow. Host the PNG somewhere public first, then post via Facebook's API directly."
      );
    default:
      throw new PostError(`Unknown platform: ${platformId}`);
  }
}

async function postToTwitter({ imageDataUrl, caption, credentials }) {
  // NOTE: Twitter/X's API requires OAuth 1.0a request signing, which needs
  // your API secret and access secret — signing that securely should happen
  // server-side (a signed request built in the browser would expose your
  // secret in network traffic). This function is wired up to call your own
  // backend/serverless endpoint at /api/post-twitter, which should perform
  // the signing and forward the request. See README for the serverless
  // function you'll need to add (mirrors the stock app's /api pattern).
  const res = await fetch("/api/post-twitter", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageDataUrl, caption, credentials }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new PostError(data.error || "Twitter/X post failed.");
  }
  return res.json();
}

async function postToLinkedIn({ imageDataUrl, caption, credentials }) {
  // LinkedIn's UGC Post API also expects a multi-step upload flow
  // (register upload -> PUT binary -> create post) best done server-side
  // to avoid exposing tokens and to handle LinkedIn's binary upload step
  // cleanly. Routed through your own serverless endpoint, same pattern
  // as Twitter above.
  const res = await fetch("/api/post-linkedin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageDataUrl, caption, credentials }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new PostError(data.error || "LinkedIn post failed.");
  }
  return res.json();
}
