// Base Exception
class AppException extends Error {
    constructor(message, statusCode, errorCode) {
        super(message);

        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.errorCode = errorCode;

        Error.captureStackTrace(this, this.constructor);
    }
}


// 400 - Bad Request
class BadRequestException extends AppException {
    constructor(message = "Bad request") {
        super(message, 400, "BAD_REQUEST");
    }
}


// 400 - Invalid Input
class InvalidException extends AppException {
    constructor(message = "Invalid input") {
        super(message, 400, "INVALID_INPUT");
    }
}


// 401 - Unauthorized
class UnauthorizedException extends AppException {
    constructor(message = "Unauthorized access") {
        super(message, 401, "UNAUTHORIZED");
    }
}


// 403 - Forbidden
class ForbiddenException extends AppException {
    constructor(message = "Access forbidden") {
        super(message, 403, "FORBIDDEN");
    }
}


// 404 - Not Found
class NotFoundException extends AppException {
    constructor(message = "Resource not found") {
        super(message, 404, "NOT_FOUND");
    }
}


// 409 - Conflict
class ConflictException extends AppException {
    constructor(message = "Resource already exists") {
        super(message, 409, "CONFLICT");
    }
}


// 500 - Internal Server Error
class InternalServerException extends AppException {
    constructor(message = "Internal server error") {
        super(message, 500, "INTERNAL_SERVER_ERROR");
    }
}


// Export all exceptions
module.exports = {
    AppException,
    BadRequestException,
    InvalidException,
    UnauthorizedException,
    ForbiddenException,
    NotFoundException,
    ConflictException,
    InternalServerException
};