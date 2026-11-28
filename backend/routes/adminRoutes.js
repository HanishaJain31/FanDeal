const express = require("express");

const productController = require(
    "../controllers/productController"
);
const posterController = require(
    "../controllers/posterController"
);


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

const {
    createProductSchema,
    updateProductSchema
} = require("../validations/productValidation");
const {
    updatePosterStatusSchema
} = require("../validations/posterValidation");

const router = express.Router();
router.use(authMiddleware);
router.use(adminMiddleware);

//Product: 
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

//Poster:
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