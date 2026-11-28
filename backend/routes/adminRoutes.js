const express = require("express");


// Controllers
const productController = require(
    "../controllers/productController"
);

const posterController = require(
    "../controllers/posterController"
);


// Middleware
const authMiddleware = require(
    "../middleware/authMiddleware"
);

const adminMiddleware = require(
    "../middleware/adminMiddleware"
);

const upload = require(
    "../middleware/uploadMiddleware"
);

const validateBody = require(
    "../middleware/validationMiddleware"
);


// Product Validations
const {
    createProductSchema,
    updateProductSchema
} = require("../validations/productValidation");


// Poster Validations
const {
    updatePosterStatusSchema
} = require("../validations/posterValidation");


const router = express.Router();


// ========================================
// ADMIN AUTHENTICATION AND AUTHORIZATION
// ========================================


// Verify JWT token
router.use(authMiddleware);


// Verify admin permission
router.use(adminMiddleware);


// ========================================
// PRODUCT MANAGEMENT
// ========================================


// Create Product
router.post(
    "/products",
    upload.single("image"),
    validateBody(createProductSchema),
    productController.createProduct
);


// Get All Active Products - Admin
router.get(
    "/products",
    productController.getAdminProducts
);


// Update Product
router.patch(
    "/products/:id",
    upload.single("image"),
    validateBody(updateProductSchema),
    productController.updateProduct
);


// Soft Delete Product
router.delete(
    "/products/:id",
    productController.deleteProduct
);


// ========================================
// POSTER MANAGEMENT
// ========================================


// Get All Posters
router.get(
    "/posters",
    posterController.getAllPosters
);


// Approve / Reject Poster
router.patch(
    "/posters/:id/status",
    validateBody(updatePosterStatusSchema),
    posterController.updatePosterStatus
);


module.exports = router;