const mongoose = require("mongoose");
const fs = require("fs/promises");
const path = require("path");
const { randomUUID } = require("crypto");

const Product = require("../models/Product").default;
const Poster = require("../models/Poster");

const {
    BadRequestException,
    InvalidException,
    NotFoundException,
    ConflictException
} = require("../exceptions");


const uploadDirectory = path.join(
    __dirname,
    "../uploads"
);


// ========================================
// COMMON HELPER FUNCTIONS
// ========================================


// Validate Image File Signature
const getImageExtension = (file) => {

    const buffer = file.buffer;

    // PNG
    if (
        file.mimetype === "image/png" &&
        buffer.subarray(0, 8).equals(
            Buffer.from([
                137, 80, 78, 71, 13, 10, 26, 10
            ])
        )
    ) {
        return ".png";
    }

    // JPEG / JPG
    if (
        file.mimetype === "image/jpeg" &&
        buffer.subarray(0, 3).equals(
            Buffer.from([255, 216, 255])
        )
    ) {
        return ".jpg";
    }

    // WEBP
    if (
        file.mimetype === "image/webp" &&
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP"
    ) {
        return ".webp";
    }

    throw new InvalidException(
        "Invalid image file"
    );
};


// Save Uploaded Image
const saveImage = async (file) => {

    const extension = getImageExtension(file);

    const filename = `${randomUUID()}${extension}`;

    const filePath = path.join(
        uploadDirectory,
        filename
    );

    await fs.mkdir(uploadDirectory, {
        recursive: true
    });

    await fs.writeFile(filePath, file.buffer, {
        flag: "wx"
    });

    return {
        filePath,
        imageUrl: `/uploads/${filename}`
    };

};


// Remove Uploaded Image
const removeImage = async (filePath) => {

    if (!filePath) {
        return;
    }

    try {

        await fs.unlink(filePath);

    } catch (error) {

        if (error.code !== "ENOENT") {

            console.error(
                "Image cleanup failed:",
                error
            );

        }

    }

};


// Validate Product ID
const validateProductId = (productId) => {

    if (!mongoose.isObjectIdOrHexString(productId)) {

        throw new InvalidException(
            "Invalid product ID"
        );

    }

};


// Check Duplicate Active Product
const checkDuplicateProduct = async (
    name,
    category,
    excludeProductId = null
) => {

    const filter = {
        name,
        category,
        is_soft_deleted: false
    };

    // Exclude current product during update
    if (excludeProductId) {

        filter._id = {
            $ne: excludeProductId
        };

    }

    const existingProduct = await Product.findOne(
        filter
    ).collation({
        locale: "en",
        strength: 2
    });

    if (existingProduct) {

        throw new ConflictException(
            "Product already exists"
        );

    }

};


// Check Product Usage In Active Posters
const isProductUsedInPoster = async (productId) => {

    return await Poster.exists({
        "items.productId": productId,
        is_soft_deleted: 0
    });

};


// ========================================
// CREATE PRODUCT
// ========================================


const createProduct = async (data, file, adminId) => {

    const { name, category, price } = data;

    // Check duplicate active product
    await checkDuplicateProduct(
        name,
        category
    );

    // Validate required image
    if (!file) {

        throw new BadRequestException(
            "Product image is required"
        );

    }

    // Save uploaded image
    const uploadedImage = await saveImage(file);

    try {

        const product = await Product.create({

            name,

            category,

            price,

            imageUrl: uploadedImage.imageUrl,

            is_soft_deleted: false,

            createdBy: adminId,

            updatedBy: null

        });

        return product;

    } catch (error) {

        // Remove image if database operation fails
        await removeImage(
            uploadedImage.filePath
        );

        // Handle concurrent duplicate creation
        if (error.code === 11000) {

            throw new ConflictException(
                "Product already exists"
            );

        }

        throw error;

    }

};


// ========================================
// GET ALL ACTIVE PRODUCTS
// ========================================


const getAllProducts = async (includeAudit = false) => {

    const query = Product.find({
        is_soft_deleted: false
    }).sort({
        createdAt: -1
    });

    // Hide internal audit IDs from regular users
    if (!includeAudit) {

        query.select("-createdBy -updatedBy");

    }

    const products = await query;

    return products;

};


// ========================================
// UPDATE PRODUCT
// ========================================


const updateProduct = async (
    productId,
    data,
    file,
    adminId
) => {

    // Validate product ID
    validateProductId(productId);

    // Find existing active product
    const existingProduct = await Product.findOne({
        _id: productId,
        is_soft_deleted: false
    });

    if (!existingProduct) {

        throw new NotFoundException(
            "Product not found"
        );

    }

    // At least one field or image is required
    if (
        Object.keys(data).length === 0 &&
        !file
    ) {

        throw new BadRequestException(
            "At least one product field or image is required"
        );

    }

    // Protect existing submitted poster designs
    const existingPoster = await isProductUsedInPoster(
        productId
    );

    if (existingPoster) {

        throw new ConflictException(
            "Product cannot be updated because it is used in an active poster"
        );

    }

    // Determine final name and category
    const updatedName =
        data.name ?? existingProduct.name;

    const updatedCategory =
        data.category ?? existingProduct.category;

    // Check duplicate product excluding current product
    await checkDuplicateProduct(
        updatedName,
        updatedCategory,
        productId
    );

    // Prepare update fields
    const updateData = {};

    if (data.name !== undefined) {
        updateData.name = data.name;
    }

    if (data.category !== undefined) {
        updateData.category = data.category;
    }

    if (data.price !== undefined) {
        updateData.price = data.price;
    }

    // Record admin who updated the product
    updateData.updatedBy = adminId;

    let uploadedImage = null;

    try {

        // New product image is optional
        if (file) {

            uploadedImage = await saveImage(file);

            updateData.imageUrl =
                uploadedImage.imageUrl;

        }

        // Update product
        const product = await Product.findOneAndUpdate(
            {
                _id: productId,
                is_soft_deleted: false
            },
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {

            throw new NotFoundException(
                "Product not found"
            );

        }

        return product;

    } catch (error) {

        // Remove newly uploaded image if update fails
        if (uploadedImage) {

            await removeImage(
                uploadedImage.filePath
            );

        }

        // Handle duplicate product index violation
        if (error.code === 11000) {

            throw new ConflictException(
                "Product already exists"
            );

        }

        throw error;

    }

};


// ========================================
// SOFT DELETE PRODUCT
// ========================================


// Soft Delete Product
const deleteProduct = async (productId, adminId) => {

    // Validate product ID
    if (!mongoose.isObjectIdOrHexString(productId)) {

        throw new InvalidException(
            "Invalid product ID"
        );

    }

    // Check if active product exists
    const existingProduct = await Product.findOne({
        _id: productId,
        is_soft_deleted: false
    });

    if (!existingProduct) {

        throw new NotFoundException(
            "Product not found or already deleted"
        );

    }

    // Check if product is used in an active poster
    const existingPoster = await Poster.exists({
        "items.productId": productId,
        is_soft_deleted: 0
    });

    if (existingPoster) {

        throw new ConflictException(
            "Product cannot be deleted because it is used in an active poster"
        );

    }

    // Perform soft deletion only
    const product = await Product.findOneAndUpdate(
        {
            _id: productId,
            is_soft_deleted: false
        },
        {
            $set: {
                is_soft_deleted: true,
                updatedBy: adminId.toString()
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!product) {

        throw new NotFoundException(
            "Product not found or already deleted"
        );

    }

    return product;

};


// ========================================
// EXPORT SERVICE FUNCTIONS
// ========================================


module.exports = {
    createProduct,
    getAllProducts,
    updateProduct,
    deleteProduct
};