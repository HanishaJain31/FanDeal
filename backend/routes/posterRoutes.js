const express = require("express");

const posterController = require(
    "../controllers/posterController"
);

const authMiddleware = require(
    "../middleware/authMiddleware"
);

const validateBody = require(
    "../middleware/validationMiddleware"
);

const {
    createPosterSchema
} = require("../validations/posterValidation");

const router = express.Router();


// All poster routes require authentication
router.use(authMiddleware);


// Create Poster
router.post(
    "/",
    validateBody(createPosterSchema),
    posterController.createPoster
);


// Get Current User's Poster
router.get(
    "/me",
    posterController.getMyPoster
);


// Soft Delete Current User's Poster
router.delete(
    "/me",
    posterController.deleteMyPoster
);


module.exports = router;