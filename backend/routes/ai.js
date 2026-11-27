const router = require("express").Router();

const buckets = new Map();
function rateLimit(req, res, next) {
  const now = Date.now();
  const key = req.ip || req.socket.remoteAddress || "unknown";
  let bucket = buckets.get(key);
  if (!bucket || now >= bucket.resetAt) bucket = { count: 0, resetAt: now + 15 * 60 * 1000 };
  bucket.count += 1;
  buckets.set(key, bucket);
  if (bucket.count > 5) return res.status(429).json({ error: "Too many generation requests. Please wait and try again." });
  next();
}

router.get("/", (_req, res) => {
  res.json({ message: "AI generation API ready" });
});

router.post("/generate", rateLimit, async (req, res) => {
  const idea = typeof req.body?.idea === "string" ? req.body.idea.trim() : "";
  const apiKey = process.env.OPENAI_API_KEY;
  if (!idea) return res.status(400).json({ error: "Describe the application you want to build." });
  if (idea.length > 6000) return res.status(413).json({ error: "Application description is too long." });
  if (!apiKey) return res.status(503).json({ error: "OPENAI_API_KEY is not configured on the server." });

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        max_tokens: 4000,
        messages: [
          { role: "system", content: "Return only a valid JSON array. Each item must have path and content string fields. Limit output to 8 text files. Never include secrets, path traversal, executable deployment commands, or absolute paths." },
          { role: "user", content: "Create a simple web application for this idea: " + idea + ". Return a JSON array of files, including index.html." }
        ]
      })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data?.error?.message || "AI provider request failed." });

    const raw = data?.choices?.[0]?.message?.content || "";
    const files = JSON.parse(raw);
    if (!Array.isArray(files) || !files.length || files.length > 8) {
      return res.status(502).json({ error: "AI returned an invalid file list." });
    }

    const safeFiles = files.map(file => {
      const filePath = String(file?.path || "");
      if (!/^(?!\/)(?!.*\.\.)[A-Za-z0-9._/-]+$/.test(filePath) || typeof file.content !== "string" || file.content.length > 150000) {
        throw new Error("AI returned an unsafe or oversized file.");
      }
      return { path: filePath, content: file.content };
    });
    return res.json({ files: safeFiles });
  } catch (error) {
    console.error("AI generation failed:", error.message);
    return res.status(502).json({ error: "Unable to generate a valid application. Try a shorter description." });
  }
});

module.exports = router;
