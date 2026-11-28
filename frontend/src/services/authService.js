import axiosInstance from "../api/axiosInstance";

const register = async (data) => {
    const response = await axiosInstance.post(
        "/auth/register",
        data
    );

    return response.data;
};

const login = async (data) => {
    const response = await axiosInstance.post(
        "/auth/login",
        data
    );

    return response.data;
};

const getCurrentUser = async () => {
    const response = await axiosInstance.get(
        "/auth/me"
    );

    return response.data;
};

const authService = {
    register,
    login,
    getCurrentUser
};

export default authService;