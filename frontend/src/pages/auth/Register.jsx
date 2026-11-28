import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Eye, EyeOff } from "lucide-react";

import { registerUser } from "../../features/auth/authSlice";

import "./Register.css";

function Register() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { loading } = useSelector((state) => state.auth);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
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

        if (formData.name.trim().length < 2) {
            toast.warning("Please enter a valid name");
            return;
        }

        if (formData.password.length < 8) {
            toast.warning(
                "Password must contain at least 8 characters"
            );
            return;
        }

        if (new TextEncoder().encode(formData.password).length > 72) {
            toast.warning("Password must not exceed 72 bytes");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            toast.warning("Passwords do not match");
            return;
        }

        try {
            const response = await dispatch(
                registerUser({
                    name: formData.name.trim(),
                    email: formData.email.trim().toLowerCase(),
                    password: formData.password
                })
            ).unwrap();

            toast.success(response.message);

            navigate("/login", { replace: true });

        } catch (error) {
            toast.error(
                typeof error === "string"
                    ? error
                    : "Registration failed"
            );
        }
    };

    return (
        <div className="register-container">

            <div className="register-card">

                <h1 className="register-logo">
                    <span>Fan</span>Deal
                </h1>

                <h2>Create Account</h2>

                <p className="register-subtitle">
                    Select, design and create your own food poster.
                </p>

                <form
                    className="register-form"
                    onSubmit={handleSubmit}
                >

                    <label htmlFor="register-name">
                        Full Name
                    </label>

                    <input
                        id="register-name"
                        type="text"
                        name="name"
                        placeholder="Enter your name"
                        value={formData.name}
                        onChange={handleChange}
                        autoComplete="name"
                        maxLength={100}
                        required
                    />

                    <label htmlFor="register-email">
                        Email Address
                    </label>

                    <input
                        id="register-email"
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        autoComplete="email"
                        required
                    />

                    <label htmlFor="register-password">
                        Password
                    </label>

                    <div className="register-password-wrapper">

                        <input
                            id="register-password"
                            type={showPassword ? "text" : "password"}
                            name="password"
                            placeholder="Minimum 8 characters"
                            value={formData.password}
                            onChange={handleChange}
                            autoComplete="new-password"
                            required
                        />

                        <button
                            type="button"
                            className="register-password-toggle"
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

                    <label htmlFor="confirm-password">
                        Confirm Password
                    </label>

                    <input
                        id="confirm-password"
                        type={showPassword ? "text" : "password"}
                        name="confirmPassword"
                        placeholder="Confirm your password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        autoComplete="new-password"
                        required
                    />

                    <button
                        type="submit"
                        className="register-submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Creating account..."
                            : "Register"}
                    </button>

                </form>

                <p className="register-footer">
                    Already have an account?{" "}
                    <Link to="/login">Login</Link>
                </p>

            </div>

        </div>
    );
}

export default Register;