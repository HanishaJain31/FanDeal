const express = require("express");

const authController = require(
    "../controllers/authController"
);

const authMiddleware = require(
    "../middleware/authMiddleware"
);

const validateBody = require(
    "../middleware/validationMiddleware"
);

const {
    registerSchema,
    loginSchema
} = require("../validations/authValidation");

const router = express.Router();


// Register User
router.post(
    "/register",
    validateBody(registerSchema),
    authController.registerUser
);


// Login User
router.post(
    "/login",
    validateBody(loginSchema),
    authController.loginUser
);


// Get Current User
router.get(
    "/me",
    authMiddleware,
    authController.getCurrentUser
);


module.exports = router;