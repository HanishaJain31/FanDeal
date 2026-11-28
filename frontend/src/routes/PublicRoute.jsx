import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

function PublicRoute() {
    const { user, isAuthenticated, initialized } =
        useSelector((state) => state.auth);

    if (!initialized) {
        return <p>Verifying session...</p>;
    }

    if (isAuthenticated) {
        return (
            <Navigate
                to={Number(user?.is_admin) === 1
                    ? "/admin"
                    : "/"}
                replace
            />
        );
    }

    return <Outlet />;
}

export default PublicRoute;