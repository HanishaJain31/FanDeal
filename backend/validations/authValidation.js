const Joi = require("joi");


// Register Validation
const registerSchema = Joi.object({

    name: Joi.string()
        .trim()
        .min(2)
        .max(100)
        .required()
        .messages({
            "string.empty": "Name is required",
            "string.min": "Name must contain at least 2 characters",
            "any.required": "Name is required"
        }),

    email: Joi.string()
        .trim()
        .lowercase()
        .email()
        .required()
        .messages({
            "string.empty": "Email is required",
            "string.email": "Invalid email address",
            "any.required": "Email is required"
        }),

    password: Joi.string()
        .min(8)
        .max(72, "utf8")
        .required()
        .messages({
            "string.empty": "Password is required",
            "string.min": "Password must contain at least 8 characters",
            "string.max": "Password cannot exceed 72 bytes",
            "any.required": "Password is required"
        })

}).required();


// Login Validation
const loginSchema = Joi.object({

    email: Joi.string()
        .trim()
        .lowercase()
        .email()
        .required()
        .messages({
            "string.empty": "Email is required",
            "string.email": "Invalid email address",
            "any.required": "Email is required"
        }),

    password: Joi.string()
        .max(72, "utf8")
        .required()
        .messages({
            "string.empty": "Password is required",
            "any.required": "Password is required"
        })

}).required();


module.exports = {
    registerSchema,
    loginSchema
};