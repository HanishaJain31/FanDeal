import { useEffect } from "react";
import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

import { useDispatch } from "react-redux";

import { restoreSession } from "./features/auth/authSlice";

import ConfirmDialogProvider from "./components/common/ConfirmDialog";

import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";
import PublicRoute from "./routes/PublicRoute";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import UserLayout from "./layouts/UserLayout";
import AdminLayout from "./layouts/AdminLayout";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AddProduct from "./pages/admin/AddProduct";
import ProductList from "./pages/admin/ProductList";
import EditProduct from "./pages/admin/EditProduct";
import PosterReview from "./pages/admin/PosterReview";

import Home from "./pages/user/Home";
import PosterBuilder from "./pages/user/PosterBuilder";
import MyPoster from "./pages/user/MyPoster";


function App() {
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(restoreSession());
    }, [dispatch]);


    return (
        <BrowserRouter>

            <ConfirmDialogProvider>

                <Routes>

                    {/* Public Routes */}
                    <Route element={<PublicRoute />}>

                        <Route
                            path="/login"
                            element={<Login />}
                        />

                        <Route
                            path="/register"
                            element={<Register />}
                        />

                    </Route>


                    {/* Protected User Routes */}
                    <Route element={<ProtectedRoute />}>

                        <Route element={<UserLayout />}>

                            <Route
                                path="/"
                                element={<Home />}
                            />

                            <Route
                                path="/poster-builder"
                                element={<PosterBuilder />}
                            />

                            <Route
                                path="/my-poster"
                                element={<MyPoster />}
                            />

                        </Route>

                    </Route>


                    {/* Protected Admin Routes */}
                    <Route element={<AdminRoute />}>

                        <Route element={<AdminLayout />}>

                            <Route
                                path="/admin"
                                element={<AdminDashboard />}
                            />

                            <Route
                                path="/admin/products"
                                element={<ProductList />}
                            />

                            <Route
                                path="/admin/products/add"
                                element={<AddProduct />}
                            />

                            <Route
                                path="/admin/products/edit/:id"
                                element={<EditProduct />}
                            />

                            <Route
                                path="/admin/posters"
                                element={<PosterReview />}
                            />

                        </Route>

                    </Route>


                    {/* Not Found */}
                    <Route
                        path="*"
                        element={<h1>404 - Page Not Found</h1>}
                    />

                </Routes>

            </ConfirmDialogProvider>

        </BrowserRouter>
    );
}

export default App;