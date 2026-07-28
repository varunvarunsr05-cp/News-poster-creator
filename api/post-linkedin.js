// Vercel serverless function: /api/post-linkedin
// LinkedIn's image posting is a 3-step flow (register upload, upload binary,
// create the post) best done server-side to keep the access token out of
// browser network traffic and handle the binary upload step cleanly.

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { imageDataUrl, caption, credentials } = req.body || {};

  if (!credentials?.accessToken || !credentials?.authorUrn) {
    res.status(400).json({ error: "Missing LinkedIn credentials." });
    return;
  }
  if (!imageDataUrl) {
    res.status(400).json({ error: "Missing image to post." });
    return;
  }

  const { accessToken, authorUrn } = credentials;
  const headers = {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
    "X-Restli-Protocol-Version": "2.0.0",
  };

  try {
    // Step 1: register the upload
    const registerRes = await fetch("https://api.linkedin.com/v2/assets?action=registerUpload", {
      method: "POST",
      headers,
      body: JSON.stringify({
        registerUploadRequest: {
          owner: authorUrn,
          recipes: ["urn:li:digitalmediaRecipe:feedshare-image"],
          serviceRelationships: [
            { identifier: "urn:li:userGeneratedContent", relationshipType: "OWNER" },
          ],
        },
      }),
    });

    if (!registerRes.ok) {
      const err = await registerRes.json().catch(() => ({}));
      throw new Error(err?.message || "Failed to register LinkedIn upload.");
    }

    const registerData = await registerRes.json();
    const uploadUrl =
      registerData.value.uploadMechanism[
        "com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest"
      ].uploadUrl;
    const asset = registerData.value.asset;

    // Step 2: upload the binary image data to the returned URL
    const base64 = imageDataUrl.split(",")[1];
    const buffer = Buffer.from(base64, "base64");

    const uploadRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/octet-stream",
      },
      body: buffer,
    });

    if (!uploadRes.ok) {
      throw new Error("Failed to upload image binary to LinkedIn.");
    }

    // Step 3: create the UGC post referencing the uploaded asset
    const postRes = await fetch("https://api.linkedin.com/v2/ugcPosts", {
      method: "POST",
      headers,
      body: JSON.stringify({
        author: authorUrn,
        lifecycleState: "PUBLISHED",
        specificContent: {
          "com.linkedin.ugc.ShareContent": {
            shareCommentary: { text: caption || "" },
            shareMediaCategory: "IMAGE",
            media: [{ status: "READY", media: asset }],
          },
        },
        visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
      }),
    });

    if (!postRes.ok) {
      const err = await postRes.json().catch(() => ({}));
      throw new Error(err?.message || "Failed to create LinkedIn post.");
    }

    const postId = postRes.headers.get("x-restli-id");
    res.status(200).json({ success: true, postId });
  } catch (err) {
    res.status(502).json({ error: err.message || "Failed to post to LinkedIn." });
  }
}
