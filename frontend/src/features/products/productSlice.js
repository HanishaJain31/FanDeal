import {
    createSlice,
    createAsyncThunk
} from "@reduxjs/toolkit";

import productService from "../../services/productService";
import { getErrorMessage } from "../../utils/errorUtils";
import { logout } from "../auth/authSlice";

const initialState = {
    products: [],
    adminProducts: [],
    loading: false,
    submitting: false,
    error: null
};


// Get User Products
export const fetchProducts = createAsyncThunk(
    "products/fetchAll",
    async (_, { rejectWithValue }) => {
        try {
            return await productService.getProducts();
        } catch (error) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);


// Get Admin Products
export const fetchAdminProducts = createAsyncThunk(
    "products/fetchAdmin",
    async (_, { rejectWithValue }) => {
        try {
            return await productService.getAdminProducts();
        } catch (error) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);


// Create Product
export const createProduct = createAsyncThunk(
    "products/create",
    async (formData, { rejectWithValue }) => {
        try {
            return await productService.createProduct(formData);
        } catch (error) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);


// Update Product
export const updateProduct = createAsyncThunk(
    "products/update",
    async ({ id, data }, { rejectWithValue }) => {
        try {
            return await productService.updateProduct(id, data);
        } catch (error) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);


// Delete Product
export const deleteProduct = createAsyncThunk(
    "products/delete",
    async (id, { rejectWithValue }) => {
        try {
            const response =
                await productService.deleteProduct(id);

            return {
                ...response,
                id
            };

        } catch (error) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);


const productSlice = createSlice({
    name: "products",
    initialState,

    reducers: {
        clearProductError: (state) => {
            state.error = null;
        }
    },

    extraReducers: (builder) => {
        builder

            // Fetch User Products
            .addCase(fetchProducts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.products = action.payload.products;
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })


            // Fetch Admin Products
            .addCase(fetchAdminProducts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAdminProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.adminProducts = action.payload.products;
            })
            .addCase(fetchAdminProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })


            // Create Product
            .addCase(createProduct.pending, (state) => {
                state.submitting = true;
                state.error = null;
            })
            .addCase(createProduct.fulfilled, (state, action) => {
                state.submitting = false;
                state.adminProducts.unshift(action.payload.product);
            })
            .addCase(createProduct.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload;
            })


            // Update Product
            .addCase(updateProduct.pending, (state) => {
                state.submitting = true;
                state.error = null;
            })
            .addCase(updateProduct.fulfilled, (state, action) => {
                state.submitting = false;

                const updatedProduct = action.payload.product;

                state.adminProducts = state.adminProducts.map(
                    (product) =>
                        product._id === updatedProduct._id
                            ? updatedProduct
                            : product
                );

                state.products = [];
            })
            .addCase(updateProduct.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload;
            })


            // Delete Product
            .addCase(deleteProduct.pending, (state) => {
                state.submitting = true;
                state.error = null;
            })
            .addCase(deleteProduct.fulfilled, (state, action) => {
                state.submitting = false;

                state.adminProducts = state.adminProducts.filter(
                    (product) => product._id !== action.payload.id
                );

                state.products = state.products.filter(
                    (product) => product._id !== action.payload.id
                );
            })
            .addCase(deleteProduct.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload;
            })


            // Clear products when user logs out
            .addCase(logout, () => initialState);
    }
});

export const { clearProductError } = productSlice.actions;

export default productSlice.reducer;