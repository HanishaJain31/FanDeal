import { Outlet } from "react-router-dom";
import Navbar from "../components/common/Navbar";

import "./AdminLayout.css";

function AdminLayout() {
    return (
        <div className="admin-layout">

            <Navbar isAdmin={true} />

            <main className="admin-layout-content">
                <Outlet />
            </main>

        </div>
    );
}

export default AdminLayout;