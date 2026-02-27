const express = require("express");
const axios = require("axios");
const services = require("../config/services");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// Proxy helpers
async function proxyTo(url, req, res) {
  try {
    const response = await axios({
      method: req.method,
      url,
      data: req.body,
      headers: {
        "Content-Type": "application/json",
        ...(req.headers.authorization
          ? { Authorization: req.headers.authorization }
          : {}),
      },
      timeout: 10000,
    });
    return res.status(response.status).json(response.data);
  } catch (err) {
    if (err.response) {
      return res.status(err.response.status).json(err.response.data);
    }
    return res.status(503).json({ error: "Auth service unavailable" });
  }
}

router.post("/register", (req, res) =>
  proxyTo(`${services.auth}/auth/register`, req, res)
);

router.post("/login", (req, res) =>
  proxyTo(`${services.auth}/auth/login`, req, res)
);

router.get("/validate", requireAuth, (req, res) =>
  proxyTo(`${services.auth}/auth/validate`, req, res)
);

router.get("/me", requireAuth, (req, res) =>
  proxyTo(`${services.auth}/auth/me`, req, res)
);

module.exports = router;
