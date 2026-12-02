// Cloudflare R2 helper: builds a short-lived signed upload link (AWS Signature V4, no extra packages).
const crypto = require("crypto");
const hmac = (k, s) => crypto.createHmac("sha256", k).update(s).digest();
const hex = (s) => crypto.createHash("sha256").update(s).digest("hex");
const enc = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());

function presign({ method, host, path, region, accessKey, secretKey, expires, now }) {
  const d = (now || new Date()).toISOString().replace(/[:-]|\.\d{3}/g, ""); // 20261202T191400Z
  const day = d.slice(0, 8), scope = day + "/" + region + "/s3/aws4_request";
  const q = {
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": accessKey + "/" + scope,
    "X-Amz-Date": d,
    "X-Amz-Expires": String(expires),
    "X-Amz-SignedHeaders": "host",
  };
  const query = Object.keys(q).sort().map((k) => enc(k) + "=" + enc(q[k])).join("&");
  const canonical = [method, path, query, "host:" + host + "\n", "host", "UNSIGNED-PAYLOAD"].join("\n");
  const sts = ["AWS4-HMAC-SHA256", d, scope, hex(canonical)].join("\n");
  const kSigning = hmac(hmac(hmac(hmac("AWS4" + secretKey, day), region), "s3"), "aws4_request");
  const sig = crypto.createHmac("sha256", kSigning).update(sts).digest("hex");
  return "https://" + host + path + "?" + query + "&X-Amz-Signature=" + sig;
}
module.exports = { presign, enc };
