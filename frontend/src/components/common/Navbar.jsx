import { NavLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { LogOut, UserCircle } from "lucide-react";
import { toast } from "react-toastify";

import { logoutUser } from "../../features/auth/authSlice";

import { useConfirm } from "./useConfirm";

import "./Navbar.css";


function Navbar({ isAdmin = false }) {
    const dispatch = useDispatch();
    const confirm = useConfirm();

    const { user } = useSelector(
        (state) => state.auth
    );


    const handleLogout = async () => {

        const accepted = await confirm({
            type: "logout",
            title: "Confirm Logout",
            message: "Are you sure you want to log out of FanDeal?",
            confirmText: "Logout"
        });

        if (!accepted) return;

        dispatch(logoutUser());

        toast.success("Logged out successfully");
    };


    return (
        <nav className="fd-navbar">

            <NavLink
                to={isAdmin ? "/admin" : "/"}
                className="fd-navbar-logo"
            >

                <span className="fd-logo-fan">Fan</span>
                <span className="fd-logo-deal">Deal</span>

            </NavLink>


            <div className="fd-navbar-links">

                {isAdmin ? (

                    <>
                        <NavLink to="/admin" end>
                            Dashboard
                        </NavLink>

                        <NavLink to="/admin/products">
                            Products
                        </NavLink>

                        <NavLink to="/admin/posters">
                            Posters
                        </NavLink>
                    </>

                ) : (

                    <>
                        <NavLink to="/" end>
                            Home
                        </NavLink>

                        <NavLink to="/my-poster">
                            My Poster
                        </NavLink>
                    </>

                )}

            </div>


            <div className="fd-navbar-profile">

                <UserCircle size={22} />

                <span>{user?.name}</span>

                <button
                    type="button"
                    className="fd-navbar-logout"
                    onClick={handleLogout}
                >

                    <LogOut size={17} />

                    Logout

                </button>

            </div>

        </nav>
    );
}

export default Navbar;