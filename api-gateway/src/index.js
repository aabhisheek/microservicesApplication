const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const realtimeRoutes = require("./routes/realtime");
const services = require("./config/services");

const app = express();

app.use(cors({ origin: "*", methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"] }));
app.use(express.json({ limit: "10mb" }));
app.use(morgan("combined"));

// ── Health ────────────────────────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "api-gateway",
    upstreams: services,
  });
});

// ── Service health checks ─────────────────────────────────────────────────────
app.get("/health/all", async (req, res) => {
  const axios = require("axios");
  const checks = await Promise.allSettled([
    axios.get(`${services.auth}/health`, { timeout: 3000 }),
    axios.get(`${services.products}/products/health`, { timeout: 3000 }),
    axios.get(`${services.realtime}/realtime/health/`, { timeout: 3000 }),
  ]);

  const names = ["auth", "products", "realtime"];
  const result = {};
  checks.forEach((check, i) => {
    result[names[i]] = check.status === "fulfilled" ? "up" : "down";
  });

  const allUp = Object.values(result).every((s) => s === "up");
  res.status(allUp ? 200 : 207).json({ gateway: "up", services: result });
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/realtime", realtimeRoutes);

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// ── Error handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal gateway error" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API Gateway running on http://localhost:${PORT}`);
  console.log("Upstream services:", services);
});
