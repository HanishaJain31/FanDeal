const Joi = require("joi");


// MongoDB ObjectId Validation
const objectIdSchema = Joi.string()
    .hex()
    .length(24)
    .lowercase();


// Individual Poster Item Validation
const posterItemSchema = Joi.object({

    productId: objectIdSchema
        .required()
        .messages({
            "string.hex": "Invalid product ID",
            "string.length": "Invalid product ID",
            "any.required": "Product ID is required"
        }),

    x: Joi.number()
        .strict()
        .min(0)
        .max(100)
        .required()
        .messages({
            "number.base": "X coordinate must be a number",
            "number.min": "X coordinate cannot be negative",
            "number.max": "X coordinate cannot exceed 100",
            "any.required": "X coordinate is required"
        }),

    y: Joi.number()
        .strict()
        .min(0)
        .max(100)
        .required()
        .messages({
            "number.base": "Y coordinate must be a number",
            "number.min": "Y coordinate cannot be negative",
            "number.max": "Y coordinate cannot exceed 100",
            "any.required": "Y coordinate is required"
        })

}).required();


// Create Poster Validation
const createPosterSchema = Joi.object({

    items: Joi.array()
        .items(posterItemSchema)
        .length(3)
        .unique("productId")
        .required()
        .messages({
            "array.base": "Poster items must be an array",
            "array.length": "Exactly three products are required",
            "array.unique": "Duplicate products are not allowed",
            "any.required": "Poster items are required"
        })

}).required();


// Update Poster Status Validation
const updatePosterStatusSchema = Joi.object({

    status: Joi.string()
        .valid("Approved", "Rejected")
        .required()
        .messages({
            "any.only": "Status must be Approved or Rejected",
            "any.required": "Status is required"
        })

}).required();


module.exports = {
    createPosterSchema,
    updatePosterStatusSchema
};