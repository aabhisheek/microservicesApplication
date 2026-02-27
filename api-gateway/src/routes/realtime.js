const express = require("express");
const axios = require("axios");
const services = require("../config/services");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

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
    return res.status(503).json({ error: "Realtime service unavailable" });
  }
}

router.get("/rooms", requireAuth, (req, res) =>
  proxyTo(`${services.realtime}/realtime/rooms/`, req, res)
);

router.post("/rooms", requireAuth, (req, res) =>
  proxyTo(`${services.realtime}/realtime/rooms/create/`, req, res)
);

router.post("/rooms/:roomId/join", requireAuth, (req, res) =>
  proxyTo(
    `${services.realtime}/realtime/rooms/${req.params.roomId}/join/`,
    req,
    res
  )
);

router.delete("/rooms/:roomId", requireAuth, (req, res) =>
  proxyTo(
    `${services.realtime}/realtime/rooms/${req.params.roomId}/`,
    req,
    res
  )
);

module.exports = router;
