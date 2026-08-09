import axios from "axios";

function decodeHtmlEntities(str) {
  return str
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, "&");
}

// Fetches the official preview TikTok/Instagram generate for a post URL, so admins
// only ever need to paste the one link instead of hunting down a thumbnail separately.
export async function fetchOEmbed(url, platform) {
  if (!url) throw new Error("A post URL is required.");

  if (platform === "tiktok") {
    try {
      const { data } = await axios.get("https://www.tiktok.com/oembed", {
        params: { url },
        timeout: 8000,
      });
      return { thumbnail: data.thumbnail_url, caption: data.title, authorName: data.author_name };
    } catch (err) {
      if (err.response?.status === 400) throw new Error("That doesn't look like a valid TikTok video link.");
      throw new Error("Couldn't reach TikTok to fetch a preview. Try again in a moment.");
    }
  }

  if (platform === "instagram") {
    try {
      // Instagram serves simplified HTML with og:image/og:title meta tags to known
      // link-preview crawlers (the same mechanism that makes IG links unfurl in
      // iMessage/Slack/Discord) — no API key needed for public posts.
      const { data: html } = await axios.get(url, {
        headers: { "User-Agent": "facebookexternalhit/1.1" },
        timeout: 8000,
      });

      const imageMatch = html.match(/<meta property="og:image" content="([^"]+)"/);
      if (!imageMatch) throw new Error("not-found");

      const titleMatch =
        html.match(/<meta property="og:title" content="([^"]+)"/) || html.match(/<meta name="twitter:title" content="([^"]+)"/);
      const caption = titleMatch
        ? decodeHtmlEntities(titleMatch[1]).replace(/\s*[•·]?\s*Instagram (photo|video|reel)s?\s*$/i, "")
        : "";

      return { thumbnail: decodeHtmlEntities(imageMatch[1]), caption };
    } catch (err) {
      if (err.message === "not-found") {
        throw new Error("Couldn't find a preview image for that post — it may be private. Paste a thumbnail manually.");
      }
      throw new Error("Couldn't reach Instagram to fetch a preview. Try again, or paste a thumbnail manually.");
    }
  }

  throw new Error("Auto-fetch isn't supported for this platform yet.");
}
