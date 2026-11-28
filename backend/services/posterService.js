const mongoose = require("mongoose");

const Poster = require("../models/Poster");
const Product = require("../models/Product").default;

const {
    InvalidException,
    NotFoundException,
    ConflictException
} = require("../exceptions");


// Create Poster
const createPoster = async (userId, data) => {

    const { items } = data;

    // Check if user already has an active poster
    const existingPoster = await Poster.exists({
        userId,
        is_soft_deleted: 0
    });

    if (existingPoster) {
        throw new ConflictException(
            "You already have a submitted poster. Delete it before creating a new one"
        );
    }

    // Extract and normalize product IDs
    const productIds = items.map(
        item => item.productId.toLowerCase()
    );

    // Prevent duplicate product IDs
    if (new Set(productIds).size !== 3) {
        throw new InvalidException(
            "Exactly three distinct products are required"
        );
    }

    // Fetch selected active products
    const products = await Product.find({
        _id: {
            $in: productIds
        },
        is_soft_deleted: 0
    });

    // Validate product existence
    if (products.length !== 3) {
        throw new NotFoundException(
            "One or more selected products are unavailable"
        );
    }

    // Validate selected product categories
    const selectedCategories = products.map(
        product => product.category
    );

    const requiredCategories = [
        "Burger",
        "Side",
        "Drink"
    ];

    const hasAllCategories = requiredCategories.every(
        category => selectedCategories.includes(category)
    );

    if (!hasAllCategories) {
        throw new InvalidException(
            "Please select one Burger, one Side and one Drink"
        );
    }

    try {

        // Create and lock poster
        const poster = await Poster.create({
            userId,
            items: items.map(item => ({
                productId: item.productId,
                x: item.x,
                y: item.y
            })),
            status: "Pending",
            isLocked: true,
            is_soft_deleted: 0
        });

        return poster;

    } catch (error) {

        // Prevent duplicate posters in concurrent requests
        if (error.code === 11000) {
            throw new ConflictException(
                "You already have a submitted poster"
            );
        }

        throw error;
    }
};


// Get Current User's Poster
const getMyPoster = async (userId) => {

    const poster = await Poster.findOne({
        userId,
        is_soft_deleted: 0
    }).populate(
        "items.productId",
        "name category imageUrl price"
    );

    return poster;
};


// Soft Delete Current User's Poster
const deleteMyPoster = async (userId) => {

    const poster = await Poster.findOneAndUpdate(
        {
            userId,
            is_soft_deleted: 0
        },
        {
            $set: {
                is_soft_deleted: 1
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!poster) {
        throw new NotFoundException(
            "Poster not found"
        );
    }

    return poster;
};


// Get All Active Posters - Admin
const getAllPosters = async () => {

    const posters = await Poster.find({
        is_soft_deleted: 0
    })
        .populate(
            "userId",
            "name email"
        )
        .populate(
            "items.productId",
            "name category imageUrl price"
        )
        .sort({
            createdAt: -1
        });

    return posters;
};


// Update Poster Status - Admin
const updatePosterStatus = async (posterId, status) => {

    // Validate poster ID
    if (!mongoose.isObjectIdOrHexString(posterId)) {
        throw new InvalidException(
            "Invalid poster ID"
        );
    }

    // Update only the poster status
    const poster = await Poster.findOneAndUpdate(
        {
            _id: posterId,
            is_soft_deleted: 0
        },
        {
            $set: {
                status
            }
        },
        {
            new: true,
            runValidators: true
        }
    )
        .populate(
            "userId",
            "name email"
        )
        .populate(
            "items.productId",
            "name category imageUrl price"
        );

    if (!poster) {
        throw new NotFoundException(
            "Poster not found"
        );
    }

    return poster;
};


module.exports = {
    createPoster,
    getMyPoster,
    deleteMyPoster,
    getAllPosters,
    updatePosterStatus
};