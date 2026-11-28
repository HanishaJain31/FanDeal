import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../features/auth/authSlice";
import productReducer from "../features/products/productSlice";
import posterReducer from "../features/posters/posterSlice";

export const store = configureStore({
    reducer: {
        auth: authReducer,
        products: productReducer,
        posters: posterReducer
    }
});