const {
    AppException,
    BadRequestException,
    InvalidException,
    ConflictException,
    InternalServerException
} = require("../exceptions");


const errorMiddleware = (err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    let error = err;

    if (!(error instanceof AppException)) {

        // MongoDB duplicate key error
        if (err.code === 11000) {
            error = new ConflictException(
                "Record already exists"
            );
        }

        // Mongoose validation error
        else if (err.name === "ValidationError") {
            error = new InvalidException(
                err.message
            );
        }

        // Invalid MongoDB ObjectId
        else if (err.name === "CastError") {
            error = new InvalidException(
                "Invalid ID or field value"
            );
        }

        // Invalid JSON request
        else if (err.type === "entity.parse.failed") {
            error = new BadRequestException(
                "Invalid JSON request"
            );
        }

        // File upload error
        else if (err.name === "MulterError") {
            error = new InvalidException(
                err.code === "LIMIT_FILE_SIZE"
                    ? "File size exceeds the allowed limit"
                    : "Invalid file upload"
            );
        }

        // Unexpected server error
        else {
            error = new InternalServerException();
        }
    }

    // Log internal errors
    if (error.statusCode >= 500) {
        console.error(err);
    }

    return res.status(error.statusCode).json({
        success: false,
        statusCode: error.statusCode,
        error: error.errorCode,
        message: error.statusCode >= 500
            ? "Internal server error"
            : error.message
    });
};


module.exports = errorMiddleware;