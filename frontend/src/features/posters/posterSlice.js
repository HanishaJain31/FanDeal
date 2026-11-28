import {
    createSlice,
    createAsyncThunk
} from "@reduxjs/toolkit";

import posterService from "../../services/posterService";
import { getErrorMessage } from "../../utils/errorUtils";
import { logout } from "../auth/authSlice";

const categories = ["Burger", "Side", "Drink"];

const emptySelection = () => ({
    Burger: null,
    Side: null,
    Drink: null
});

const initialState = {
    selectedProducts: emptySelection(),
    positions: {},
    myPoster: null,
    adminPosters: [],

    loading: false,
    submitting: false,
    error: null,
    posterChecked: false,

    adminLoading: false,
    adminSubmitting: false,
    adminError: null,

    requestId: null,
    submissionRequestId: null,
    deletionRequestId: null,
    adminRequestId: null,
    statusRequestId: null
};


// Fetch My Poster
export const fetchMyPoster = createAsyncThunk(
    "posters/fetchMyPoster",
    async (_, { rejectWithValue }) => {
        try {
            const response = await posterService.getMyPoster();

            if (
                !response ||
                !("poster" in response) ||
                (
                    response.poster !== null &&
                    !response.poster?._id
                )
            ) {
                throw new Error(
                    "Invalid poster response. Please check the API."
                );
            }

            return response;

        } catch (error) {
            return rejectWithValue(getErrorMessage(error));
        }
    },
    {
        condition: (_, { getState }) =>
            !getState().posters.submitting
    }
);


// Submit Poster
export const submitPoster = createAsyncThunk(
    "posters/submit",
    async (data, { rejectWithValue }) => {
        try {
            return await posterService.createPoster(data);
        } catch (error) {
            return rejectWithValue(getErrorMessage(error));
        }
    },
    {
        condition: (_, { getState }) => {
            const state = getState().posters;

            return state.posterChecked &&
                !state.myPoster &&
                !state.submitting &&
                !state.loading;
        }
    }
);


// Delete My Poster
export const deleteMyPoster = createAsyncThunk(
    "posters/deleteMyPoster",
    async (_, { rejectWithValue }) => {
        try {
            return await posterService.deleteMyPoster();
        } catch (error) {
            return rejectWithValue(getErrorMessage(error));
        }
    },
    {
        condition: (_, { getState }) => {
            const state = getState().posters;

            return state.posterChecked &&
                !!state.myPoster &&
                !state.submitting &&
                !state.loading;
        }
    }
);


// Fetch Admin Posters
export const fetchAdminPosters = createAsyncThunk(
    "posters/fetchAdminPosters",
    async (_, { rejectWithValue }) => {
        try {
            return await posterService.getAllPosters();
        } catch (error) {
            return rejectWithValue(getErrorMessage(error));
        }
    },
    {
        condition: (_, { getState }) =>
            !getState().posters.adminSubmitting
    }
);


// Update Poster Status
export const updatePosterStatus = createAsyncThunk(
    "posters/updateStatus",
    async ({ id, status }, { rejectWithValue }) => {
        try {
            return await posterService.updatePosterStatus(
                id,
                status
            );
        } catch (error) {
            return rejectWithValue(getErrorMessage(error));
        }
    },
    {
        condition: ({ id, status }, { getState }) => {
            const state = getState().posters;

            return !state.adminSubmitting &&
                !state.adminLoading &&
                ["Approved", "Rejected"].includes(status) &&
                state.adminPosters.some(
                    (poster) =>
                        poster._id === id &&
                        poster.status === "Pending"
                );
        }
    }
);


function clearDraft(state) {
    state.selectedProducts = emptySelection();
    state.positions = {};
}


const posterSlice = createSlice({
    name: "posters",
    initialState,

    reducers: {

        // Select or Unselect Product
        selectProduct: (state, action) => {

            if (
                !state.posterChecked ||
                state.myPoster ||
                state.submitting
            ) return;

            const product = action.payload;

            if (
                !product?._id ||
                !categories.includes(product.category)
            ) return;

            const category = product.category;

            state.selectedProducts[category] =
                state.selectedProducts[category] === product._id
                    ? null
                    : product._id;

            delete state.positions[category];
        },


        removeSelectedProduct: (state, action) => {

            const category = action.payload;

            if (
                !state.posterChecked ||
                state.myPoster ||
                state.submitting ||
                !categories.includes(category)
            ) return;

            state.selectedProducts[category] = null;

            delete state.positions[category];
        },


        updatePosition: (state, action) => {

            const { category, x, y } = action.payload;

            if (
                !state.posterChecked ||
                state.myPoster ||
                state.submitting ||
                !categories.includes(category) ||
                !state.selectedProducts[category]
            ) return;

            if (
                !Number.isFinite(x) ||
                !Number.isFinite(y)
            ) return;

            state.positions[category] = {
                x: Math.max(0, Math.min(74, x)),
                y: Math.max(0, Math.min(55, y))
            };
        },


        clearSelection: (state) => {
            if (!state.submitting) {
                clearDraft(state);
            }
        }
    },


    extraReducers: (builder) => {
        builder

            // Fetch My Poster
            .addCase(fetchMyPoster.pending, (state, action) => {
                state.loading = true;
                state.error = null;
                state.posterChecked = false;
                state.requestId = action.meta.requestId;
            })

            .addCase(fetchMyPoster.fulfilled, (state, action) => {
                if (
                    state.requestId !== action.meta.requestId
                ) return;

                state.loading = false;
                state.requestId = null;
                state.myPoster = action.payload.poster;
                state.posterChecked = true;

                if (state.myPoster) {
                    clearDraft(state);
                }
            })

            .addCase(fetchMyPoster.rejected, (state, action) => {
                if (
                    state.requestId !== action.meta.requestId
                ) return;

                state.loading = false;
                state.requestId = null;
                state.posterChecked = false;
                state.error =
                    action.payload || action.error.message;
            })


            // Submit Poster
            .addCase(submitPoster.pending, (state, action) => {
                state.submitting = true;
                state.error = null;
                state.submissionRequestId =
                    action.meta.requestId;
            })

            .addCase(submitPoster.fulfilled, (state, action) => {
                if (
                    state.submissionRequestId !==
                    action.meta.requestId
                ) return;

                state.submitting = false;
                state.submissionRequestId = null;
                state.myPoster = action.payload.poster;
                state.posterChecked = true;

                clearDraft(state);
            })

            .addCase(submitPoster.rejected, (state, action) => {
                if (
                    state.submissionRequestId !==
                    action.meta.requestId
                ) return;

                state.submitting = false;
                state.submissionRequestId = null;
                state.error =
                    action.payload || action.error.message;
            })


            // Delete My Poster
            .addCase(deleteMyPoster.pending, (state, action) => {
                state.submitting = true;
                state.error = null;
                state.deletionRequestId =
                    action.meta.requestId;
            })

            .addCase(deleteMyPoster.fulfilled, (state, action) => {
                if (
                    state.deletionRequestId !==
                    action.meta.requestId
                ) return;

                state.submitting = false;
                state.deletionRequestId = null;
                state.myPoster = null;
                state.posterChecked = true;
                state.loading = false;
                state.requestId = null;

                clearDraft(state);
            })

            .addCase(deleteMyPoster.rejected, (state, action) => {
                if (
                    state.deletionRequestId !==
                    action.meta.requestId
                ) return;

                state.submitting = false;
                state.deletionRequestId = null;
                state.error =
                    action.payload || action.error.message;
            })


            // Fetch Admin Posters
            .addCase(fetchAdminPosters.pending, (state, action) => {
                state.adminLoading = true;
                state.adminError = null;
                state.adminRequestId =
                    action.meta.requestId;
            })

            .addCase(fetchAdminPosters.fulfilled, (state, action) => {
                if (
                    state.adminRequestId !==
                    action.meta.requestId
                ) return;

                state.adminLoading = false;
                state.adminRequestId = null;
                state.adminPosters = action.payload.posters;
            })

            .addCase(fetchAdminPosters.rejected, (state, action) => {
                if (
                    state.adminRequestId !==
                    action.meta.requestId
                ) return;

                state.adminLoading = false;
                state.adminRequestId = null;
                state.adminError =
                    action.payload || action.error.message;
            })


            // Update Poster Status
            .addCase(updatePosterStatus.pending, (state, action) => {
                state.adminSubmitting = true;
                state.adminError = null;
                state.statusRequestId =
                    action.meta.requestId;
            })

            .addCase(updatePosterStatus.fulfilled, (state, action) => {
                if (
                    state.statusRequestId !==
                    action.meta.requestId
                ) return;

                state.adminSubmitting = false;
                state.statusRequestId = null;

                const updatedPoster = action.payload.poster;

                state.adminPosters = state.adminPosters.map(
                    (poster) =>
                        poster._id === updatedPoster._id
                            ? updatedPoster
                            : poster
                );

                if (
                    state.myPoster?._id === updatedPoster._id
                ) {
                    state.myPoster.status = updatedPoster.status;

                    state.myPoster.updatedAt =
                        updatedPoster.updatedAt;
                }
            })

            .addCase(updatePosterStatus.rejected, (state, action) => {
                if (
                    state.statusRequestId !==
                    action.meta.requestId
                ) return;

                state.adminSubmitting = false;
                state.statusRequestId = null;
                state.adminError =
                    action.payload || action.error.message;
            })


            // Reset State on Logout
            .addCase(logout, () => initialState);
    }
});


export const {
    selectProduct,
    removeSelectedProduct,
    updatePosition,
    clearSelection
} = posterSlice.actions;

export default posterSlice.reducer;