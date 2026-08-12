import axios from "axios";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(__dirname, "..", "uploads");

function extFromContentType(contentType) {
  if (!contentType) return ".jpg";
  if (contentType.includes("png")) return ".png";
  if (contentType.includes("webp")) return ".webp";
  if (contentType.includes("gif")) return ".gif";
  return ".jpg";
}

// TikTok/Instagram thumbnail URLs are signed and expire within days (x-expires / oe=
// params). Storing them directly means every thumbnail silently rots shortly after
// it's added. This downloads the image once, at fetch time, and saves it into our own
// /uploads so the URL we store never expires.
export async function mirrorImageToLocal(sourceUrl) {
  const { data, headers } = await axios.get(sourceUrl, {
    responseType: "arraybuffer",
    timeout: 10000,
    headers: { "User-Agent": "Mozilla/5.0" },
  });
  const ext = extFromContentType(headers["content-type"]);
  const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
  fs.writeFileSync(path.join(uploadDir, filename), data);
  return `/uploads/${filename}`;
}
