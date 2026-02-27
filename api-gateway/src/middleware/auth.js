const jwt = require("jsonwebtoken");
const fs = require("fs");

const publicKeyPath = process.env.JWT_PUBLIC_KEY_PATH || "/keys/public.pem";
const PUBLIC_KEY = fs.readFileSync(publicKeyPath, "utf8");

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authorization header required" });
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, PUBLIC_KEY, { algorithms: ["RS256"] });
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      const payload = jwt.verify(authHeader.slice(7), PUBLIC_KEY, { algorithms: ["RS256"] });
      req.user = payload;
    } catch (_) {}
  }
  next();
}

module.exports = { requireAuth, optionalAuth };
