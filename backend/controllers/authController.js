const authService = require("../services/authService");


// Register User
const registerUser = async (req, res, next) => {
    try {

        const user = await authService.registerUser(req.body);

        return res.status(201).json({
            success: true,
            statusCode: 201,
            message: "User registered successfully",
            user
        });

    } catch (error) {
        next(error);
    }
};


// Login User
const loginUser = async (req, res, next) => {
    try {

        const result = await authService.loginUser(req.body);

        return res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Login successful",
            token: result.token,
            user: result.user
        });

    } catch (error) {
        next(error);
    }
};


// Get Current User
const getCurrentUser = async (req, res, next) => {
    try {

        const user = await authService.getCurrentUser(
            req.userId
        );

        return res.status(200).json({
            success: true,
            statusCode: 200,
            message: "User fetched successfully",
            user
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    registerUser,
    loginUser,
    getCurrentUser
};