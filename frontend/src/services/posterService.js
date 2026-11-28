import axiosInstance from "../api/axiosInstance";

const createPoster = async (data) => {
    const response = await axiosInstance.post("/posters", data);
    return response.data;
};

const getMyPoster = async () => {
    const response = await axiosInstance.get("/posters/me");
    return response.data;
};

const deleteMyPoster = async () => {
    const response = await axiosInstance.delete("/posters/me");
    return response.data;
};

const getAllPosters = async () => {
    const response = await axiosInstance.get("/admin/posters");
    return response.data;
};

const updatePosterStatus = async (id, status) => {
    const response = await axiosInstance.patch(
        `/admin/posters/${id}/status`,
        { status }
    );

    return response.data;
};

export default {
    createPoster,
    getMyPoster,
    deleteMyPoster,
    getAllPosters,
    updatePosterStatus
};