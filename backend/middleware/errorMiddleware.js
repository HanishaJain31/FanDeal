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
        if (err.code === 11000) {
            error = new ConflictException(
                "Record already exists"
            );
        }
        else if (err.name === "ValidationError") {
            error = new InvalidException(
                err.message
            );
        }
        else if (err.name === "CastError") {
            error = new InvalidException(
                "Invalid ID or field value"
            );
        }
        else if (err.type === "entity.parse.failed") {
            error = new BadRequestException(
                "Invalid JSON request"
            );
        }
        else if (err.name === "MulterError") {
            error = new InvalidException(
                err.code === "LIMIT_FILE_SIZE"
                    ? "File size exceeds the allowed limit"
                    : "Invalid file upload"
            );
        }
        else {
            error = new InternalServerException();
        }
    }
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