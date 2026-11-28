import { Outlet } from "react-router-dom";
import Navbar from "../components/common/Navbar";

import "./UserLayout.css";

function UserLayout() {
    return (
        <div className="user-layout">

            <Navbar />

            <main className="user-layout-content">
                <Outlet />
            </main>

        </div>
    );
}

export default UserLayout;