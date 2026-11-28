const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

const {
    UnauthorizedException
} = require("../exceptions");


const authMiddleware = async (req, res, next) => {

    try {

        // Get authorization header
        const authHeader = req.headers.authorization;

        // Validate authorization header
        if (!authHeader) {
            throw new UnauthorizedException(
                "Access token is required"
            );
        }

        // Extract Bearer token
        const match = authHeader.match(/^Bearer\s+(\S+)$/i);

        if (!match) {
            throw new UnauthorizedException(
                "Invalid authorization header"
            );
        }

        const token = match[1];

        let decoded;

        // Verify JWT token
        try {

            decoded = jwt.verify(
                token,
                process.env.JWT_SECRET,
                {
                    algorithms: ["HS256"]
                }
            );

        } catch (error) {

            throw new UnauthorizedException(
                "Invalid or expired token"
            );

        }

        // Validate decoded user ID
        if (
            typeof decoded?.userId !== "string" ||
            !mongoose.isObjectIdOrHexString(decoded.userId)
        ) {

            throw new UnauthorizedException(
                "Invalid access token"
            );

        }

        // Check whether user exists and is active
        const user = await User.findOne({
            _id: decoded.userId,
            is_soft_deleted: 0
        }).select("_id name email is_admin");

        if (!user) {

            throw new UnauthorizedException(
                "User account is inactive or unavailable"
            );

        }

        // Attach authenticated user ID
        req.userId = user._id.toString();

        // Attach authenticated user details
        req.user = user;

        // Continue to next middleware or controller
        next();

    } catch (error) {

        next(error);

    }

};


module.exports = authMiddleware;