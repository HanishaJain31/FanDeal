import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { Eye, EyeOff } from "lucide-react";

import { loginUser } from "../../features/auth/authSlice";

import "./Login.css";

function Login() {
    const dispatch = useDispatch();

    const { loading } = useSelector((state) => state.auth);

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (loading) return;

        try {
            const response = await dispatch(
                loginUser({
                    email: formData.email.trim().toLowerCase(),
                    password: formData.password
                })
            ).unwrap();

            toast.success(response.message);

        } catch (error) {
            toast.error(
                typeof error === "string"
                    ? error
                    : "Login failed"
            );
        }
    };

    return (
        <div className="login-container">

            <div className="login-card">

                <h1 className="login-logo">
                    <span>Fan</span>Deal
                </h1>

                <h2>Welcome Back!</h2>

                <p className="login-subtitle">
                    Login to create your perfect food combo.
                </p>

                <form
                    className="login-form"
                    onSubmit={handleSubmit}
                >

                    <label htmlFor="login-email">
                        Email Address
                    </label>

                    <input
                        id="login-email"
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        autoComplete="email"
                        required
                    />

                    <label htmlFor="login-password">
                        Password
                    </label>

                    <div className="login-password-wrapper">

                        <input
                            id="login-password"
                            type={showPassword ? "text" : "password"}
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            autoComplete="current-password"
                            required
                        />

                        <button
                            type="button"
                            className="login-password-toggle"
                            aria-label={
                                showPassword
                                    ? "Hide password"
                                    : "Show password"
                            }
                            onClick={() =>
                                setShowPassword(!showPassword)
                            }
                        >
                            {showPassword
                                ? <EyeOff size={20} />
                                : <Eye size={20} />}
                        </button>

                    </div>

                    <button
                        type="submit"
                        className="login-submit"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <p className="login-footer">
                    Don't have an account?{" "}
                    <Link to="/register">Register</Link>
                </p>

            </div>

        </div>
    );
}

export default Login;