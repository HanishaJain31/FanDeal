import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import authService from "../../services/authService";
import { getErrorMessage } from "../../utils/errorUtils";

const token = localStorage.getItem("token");

const initialState = {
    user: null,
    token: token || null,
    isAuthenticated: false,
    initialized: !token,
    loading: false,
    error: null
};


// Register User
export const registerUser = createAsyncThunk(
    "auth/register",
    async (data, { rejectWithValue }) => {
        try {
            return await authService.register(data);
        } catch (error) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);


// Login User
export const loginUser = createAsyncThunk(
    "auth/login",
    async (data, { rejectWithValue }) => {
        try {
            const response = await authService.login(data);

            localStorage.setItem("token", response.token);

            return response;
        } catch (error) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);


// Restore existing session
export const restoreSession = createAsyncThunk(
    "auth/restoreSession",
    async (_, { rejectWithValue }) => {
        try {
            return await authService.getCurrentUser();
        } catch (error) {
            if (error.response?.status === 401) {
                localStorage.removeItem("token");
            }

            return rejectWithValue({
                message: getErrorMessage(error),
                invalidToken: error.response?.status === 401
            });
        }
    },
    {
        condition: (_, { getState }) => {
            const { auth } = getState();

            return !!auth.token &&
                !auth.initialized &&
                !auth.loading;
        }
    }
);


// Authentication Slice
const authSlice = createSlice({
    name: "auth",
    initialState,

    reducers: {
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            state.initialized = true;
            state.loading = false;
            state.error = null;
        },

        clearError: (state) => {
            state.error = null;
        }
    },

    extraReducers: (builder) => {
        builder

            // Register
            .addCase(registerUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(registerUser.fulfilled, (state) => {
                state.loading = false;
            })

            .addCase(registerUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })


            // Login
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.isAuthenticated = true;
                state.initialized = true;
            })

            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })


            // Restore Session
            .addCase(restoreSession.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(restoreSession.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.isAuthenticated = true;
                state.initialized = true;
            })

            .addCase(restoreSession.rejected, (state, action) => {
                state.loading = false;
                state.user = null;
                state.isAuthenticated = false;
                state.initialized = true;
                state.error = action.payload?.message;

                if (action.payload?.invalidToken) {
                    state.token = null;
                }
            });
    }
});

export const { logout, clearError } = authSlice.actions;


// Logout and remove stored JWT
export const logoutUser = () => (dispatch) => {
    localStorage.removeItem("token");
    dispatch(logout());
};

export default authSlice.reducer;