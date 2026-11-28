const Joi = require("joi");


// Common Product Name Validation
const nameValidation = Joi.string()
    .trim()
    .min(2)
    .max(100)
    .messages({
        "string.empty": "Product name is required",
        "string.min": "Product name must contain at least 2 characters",
        "string.max": "Product name cannot exceed 100 characters",
        "any.required": "Product name is required"
    });


// Common Category Validation
const categoryValidation = Joi.string()
    .valid("Burger", "Side", "Drink")
    .messages({
        "any.only": "Category must be Burger, Side or Drink",
        "any.required": "Category is required"
    });


// Common Price Validation
const priceValidation = Joi.number()
    .min(0)
    .messages({
        "number.base": "Price must be a valid number",
        "number.min": "Price cannot be negative",
        "any.required": "Price is required"
    });


// Create Product Validation
const createProductSchema = Joi.object({

    name: nameValidation.required(),

    category: categoryValidation.required(),

    price: priceValidation.required()

}).required();


// Update Product Validation
const updateProductSchema = Joi.object({

    name: nameValidation.optional(),

    category: categoryValidation.optional(),

    price: priceValidation.optional()

}).required();


module.exports = {
    createProductSchema,
    updateProductSchema
};