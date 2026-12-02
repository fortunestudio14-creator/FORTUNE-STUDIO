const { isOwner, limited, badOrigin } = require("./_lib");
const { presign, enc } = require("./_r2");

// Owner-only. The admin page asks for a one-time upload link, then sends the photo/video straight to Cloudflare R2.
// Files never pass through Vercel, and R2 has no download (egress) fees.
const MAX = 500 * 1024 * 1024; // 500 MB per file

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (badOrigin(req)) return res.status(403).json({ error: "Forbidden" });
  if (limited(req, "r2sign", 40, 10 * 60 * 1000)) return res.status(429).json({ error: "Too many uploads. Wait a few minutes." });
  if (!(await isOwner(req))) return res.status(401).json({ error: "Please sign in again." });

  const acct = process.env.R2_ACCOUNT_ID, ak = process.env.R2_ACCESS_KEY_ID, sk = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET || "fortune-media", pub = String(process.env.R2_PUBLIC_URL || "").replace(/\/$/, "");
  if (!acct || !ak || !sk || !pub) return res.status(500).json({ error: "Cloudflare R2 is not set up yet. Add R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_PUBLIC_URL in Vercel, then redeploy." });

  let b = req.body; if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  const type = String(b.type || ""), size = Number(b.size || 0);
  if (!/^(image|video)\//.test(type)) return res.status(400).json({ error: "Only photos and videos can be uploaded." });
  if (size > MAX) return res.status(400).json({ error: "File is too large (limit 500 MB)." });

  const safe = String(b.name || "file").replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
  const key = "site/" + Date.now() + "-" + safe;
  const uploadUrl = presign({
    method: "PUT", host: acct + ".r2.cloudflarestorage.com", path: "/" + enc(bucket) + "/" + key.split("/").map(enc).join("/"),
    region: "auto", accessKey: ak, secretKey: sk, expires: 600,
  });
  return res.status(200).json({ uploadUrl, publicUrl: pub + "/" + key.split("/").map(enc).join("/") });
};
