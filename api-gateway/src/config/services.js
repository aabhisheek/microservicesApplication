const services = {
  auth: process.env.AUTH_SERVICE_URL || "http://localhost:8081",
  products: process.env.PRODUCT_SERVICE_URL || "http://localhost:8082",
  realtime: process.env.REALTIME_SERVICE_URL || "http://localhost:8083",
};

module.exports = services;
