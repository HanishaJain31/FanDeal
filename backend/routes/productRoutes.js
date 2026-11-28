const express = require("express");

const productController = require("../controllers/productController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all user product routes
router.use(authMiddleware);

// Get all active products
router.get("/", productController.getAllProducts);

module.exports = router;