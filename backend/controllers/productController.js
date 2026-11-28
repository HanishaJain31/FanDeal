const productService = require("../services/productService");


// Create Product - Admin
const createProduct = async (req, res, next) => {

    try {

        const product = await productService.createProduct(
            req.body,
            req.file,
            req.userId
        );

        return res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Product created successfully",
            product
        });

    } catch (error) {

        next(error);

    }

};


// Get All Active Products - User
const getAllProducts = async (req, res, next) => {

    try {

        const products = await productService.getAllProducts();

        return res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Products fetched successfully",
            total: products.length,
            products
        });

    } catch (error) {

        next(error);

    }

};


// Get All Active Products - Admin
const getAdminProducts = async (req, res, next) => {

    try {

        const products = await productService.getAllProducts(
            true
        );

        return res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Products fetched successfully",
            total: products.length,
            products
        });

    } catch (error) {

        next(error);

    }

};


// Update Product - Admin
const updateProduct = async (req, res, next) => {

    try {

        const product = await productService.updateProduct(
            req.params.id,
            req.body,
            req.file,
            req.userId
        );

        return res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Product updated successfully",
            product
        });

    } catch (error) {

        next(error);

    }

};


// Soft Delete Product
const deleteProduct = async (req, res, next) => {

    try {

        await productService.deleteProduct(
            req.params.id,
            req.userId
        );

        return res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Product deleted successfully"
        });

    } catch (error) {

        next(error);

    }

};


module.exports = {
    createProduct,
    getAllProducts,
    getAdminProducts,
    updateProduct,
    deleteProduct
};