import axiosInstance from "../api/axiosInstance";

const getProducts = async () => {
    const response = await axiosInstance.get("/products");
    return response.data;
};

const getAdminProducts = async () => {
    const response = await axiosInstance.get("/admin/products");
    return response.data;
};

const createProduct = async (data) => {
    const response = await axiosInstance.post(
        "/admin/products",
        data
    );

    return response.data;
};

const updateProduct = async (id, data) => {
    const response = await axiosInstance.patch(
        `/admin/products/${id}`,
        data
    );

    return response.data;
};

const deleteProduct = async (id) => {
    const response = await axiosInstance.delete(
        `/admin/products/${id}`
    );

    return response.data;
};

const productService = {
    getProducts,
    getAdminProducts,
    createProduct,
    updateProduct,
    deleteProduct
};

export default productService;