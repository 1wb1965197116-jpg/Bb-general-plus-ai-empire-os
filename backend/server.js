const express = require("express");
const cors = require("cors");

const app = express();
const PORT = Number(process.env.PORT || 10000);

app.disable("x-powered-by");
app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",").map(v => v.trim()) : false }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({ name: "AI Empire OS API", status: "online", health: "/health" });
});

app.get("/health", (_req, res) => {
  res.status(200).json({ ok: true, service: "ai-empire-backend" });
});

app.use("/api/ai", require("./routes/ai"));

app.use((err, _req, res, _next) => {
  console.error("Request error:", err.message);
  res.status(400).json({ error: "Invalid request" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`AI Empire OS API listening on ${PORT}`);
});
