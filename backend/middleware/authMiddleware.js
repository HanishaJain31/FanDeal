const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

const {
    UnauthorizedException
} = require("../exceptions");


const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            throw new UnauthorizedException(
                "Access token is required"
            );
        }
        const match = authHeader.match(/^Bearer\s+(\S+)$/i);

        if (!match) {
            throw new UnauthorizedException(
                "Invalid authorization header"
            );
        }
        const token = match[1];
        let decoded;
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
        req.userId = user._id.toString();
        req.user = user;
        next();

    } catch (error) {
        next(error);
    }

};


module.exports = authMiddleware;