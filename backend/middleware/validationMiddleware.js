const {
    InvalidException
} = require("../exceptions");

const validateBody = (schema) => {

    return (req, res, next) => {

        const { error, value } = schema.validate(
            req.body,
            {
                abortEarly: false,
                allowUnknown: false,
                convert: true
            }
        );

        if (error) {

            const message = error.details
                .map(detail => detail.message)
                .join(", ");

            return next(
                new InvalidException(message)
            );
        }

        req.body = value;

        next();
    };
};

module.exports = validateBody;