const posterService = require("../services/posterService");


// Create Poster
const createPoster = async (req, res, next) => {
    try {

        const poster = await posterService.createPoster(
            req.userId,
            req.body
        );

        return res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Poster submitted successfully",
            poster
        });

    } catch (error) {
        next(error);
    }
};


// Get Current User's Poster
const getMyPoster = async (req, res, next) => {
    try {

        const poster = await posterService.getMyPoster(
            req.userId
        );

        return res.status(200).json({
            success: true,
            statusCode: 200,
            message: poster
                ? "Poster fetched successfully"
                : "No poster submitted yet",
            poster
        });

    } catch (error) {
        next(error);
    }
};


// Soft Delete Current User's Poster
const deleteMyPoster = async (req, res, next) => {
    try {

        await posterService.deleteMyPoster(
            req.userId
        );

        return res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Poster deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};


// Get All Active Posters - Admin
const getAllPosters = async (req, res, next) => {
    try {

        const posters = await posterService.getAllPosters();

        return res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Posters fetched successfully",
            total: posters.length,
            posters
        });

    } catch (error) {
        next(error);
    }
};


// Update Poster Status - Admin
const updatePosterStatus = async (req, res, next) => {
    try {

        const poster = await posterService.updatePosterStatus(
            req.params.id,
            req.body.status
        );

        return res.status(200).json({
            success: true,
            statusCode: 200,
            message: `Poster ${poster.status.toLowerCase()} successfully`,
            poster
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    createPoster,
    getMyPoster,
    deleteMyPoster,
    getAllPosters,
    updatePosterStatus
};