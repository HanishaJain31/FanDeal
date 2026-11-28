const {
    UnauthorizedException,
    ForbiddenException
} = require("../exceptions");

const adminMiddleware = (req, res, next) => {
    try {
        if (!req.user || !req.userId) {
            throw new UnauthorizedException(
                "Authentication is required"
            );
        }
        // Check admin permission
        const isAdmin =
            req.user.is_admin === 1 ||
            req.user.is_admin === true;

        if (!isAdmin) {
            throw new ForbiddenException(
                "Access denied. Only admin can perform this action"
            );
        }
        next();
    } catch (error) {
        next(error);
    }
};

module.exports = adminMiddleware;