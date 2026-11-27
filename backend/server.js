const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT || 10000);
const clientDir = path.join(__dirname, "../client");

app.disable("x-powered-by");
app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",").map(value => value.trim()) : false }));
app.use(express.json({ limit: "1mb" }));
app.use(express.static(clientDir));

app.get("/health", (_req, res) => res.status(200).json({ ok: true, service: "ai-empire-os" }));
app.get("/", (_req, res) => res.sendFile(path.join(clientDir, "index.html")));
app.use("/api/ai", require("./routes/ai"));

app.use((err, _req, res, _next) => {
  console.error("Request error:", err.message);
  res.status(400).json({ error: "Invalid request." });
});

app.listen(PORT, "0.0.0.0", () => console.log("AI Empire OS listening on " + PORT));
