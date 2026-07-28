// Vercel serverless function: /api/post-twitter
// Signs and sends the request server-side using OAuth 1.0a, since posting
// an image to Twitter/X requires the app secret + access secret, which
// should never be signed/exposed in the browser.
//
// Requires the `twitter-api-v2` package — add it with:
//   npm install twitter-api-v2
//
// Note: as of 2026, X's API defaults to pay-per-use pricing (roughly
// $0.01 per post) unless your developer account is on a legacy plan.

import { TwitterApi } from "twitter-api-v2";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { imageDataUrl, caption, credentials } = req.body || {};

  if (!credentials?.apiKey || !credentials?.apiSecret || !credentials?.accessToken || !credentials?.accessSecret) {
    res.status(400).json({ error: "Missing Twitter/X credentials." });
    return;
  }

  if (!imageDataUrl) {
    res.status(400).json({ error: "Missing image to post." });
    return;
  }

  try {
    const client = new TwitterApi({
      appKey: credentials.apiKey,
      appSecret: credentials.apiSecret,
      accessToken: credentials.accessToken,
      accessSecret: credentials.accessSecret,
    });

    const base64 = imageDataUrl.split(",")[1];
    const buffer = Buffer.from(base64, "base64");

    const mediaId = await client.v1.uploadMedia(buffer, { mimeType: "image/png" });
    const tweet = await client.v2.tweet({
      text: (caption || "").slice(0, 280),
      media: { media_ids: [mediaId] },
    });

    res.status(200).json({ success: true, tweetId: tweet.data.id });
  } catch (err) {
    res.status(502).json({
      error: err?.data?.detail || err.message || "Failed to post to Twitter/X.",
    });
  }
}
