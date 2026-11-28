import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

function AdminRoute() {
    const { user, isAuthenticated, initialized } =
        useSelector((state) => state.auth);

    if (!initialized) {
        return <p>Verifying session...</p>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (Number(user?.is_admin) !== 1) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default AdminRoute;