const express = require("express");
const axios = require("axios");
const services = require("../config/services");
const { requireAuth, optionalAuth } = require("../middleware/auth");

const router = express.Router();

async function proxyTo(url, req, res, method) {
  try {
    const response = await axios({
      method: method || req.method,
      url,
      data: req.body,
      params: req.query,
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
    return res.status(503).json({ error: "Product service unavailable" });
  }
}

// Public - anyone can browse
router.get("/", optionalAuth, (req, res) =>
  proxyTo(`${services.products}/products`, req, res)
);

router.get("/categories", optionalAuth, (req, res) =>
  proxyTo(`${services.products}/products/categories`, req, res)
);

router.get("/:id", optionalAuth, (req, res) =>
  proxyTo(`${services.products}/products/${req.params.id}`, req, res)
);

// Protected - requires auth
router.post("/", requireAuth, (req, res) =>
  proxyTo(`${services.products}/products`, req, res)
);

router.put("/:id", requireAuth, (req, res) =>
  proxyTo(`${services.products}/products/${req.params.id}`, req, res)
);

router.delete("/:id", requireAuth, (req, res) =>
  proxyTo(`${services.products}/products/${req.params.id}`, req, res)
);

module.exports = router;
