import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../api/api";

import "./Login.css";


function Login() {

    const navigate = useNavigate();

    // ============================================================
    // MODE
    // ============================================================

    const [isRegister, setIsRegister] = useState(false);


    // ============================================================
    // LOGIN
    // ============================================================

    const [loginUsername, setLoginUsername] = useState("");
    const [loginPassword, setLoginPassword] = useState("");


    // ============================================================
    // REGISTER
    // ============================================================

    const [name, setName] = useState("");
    const [registerUsername, setRegisterUsername] = useState("");
    const [registerPassword, setRegisterPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");


    // ============================================================
    // COMMON STATE
    // ============================================================

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);


    // ============================================================
    // SWITCH LOGIN / REGISTER
    // ============================================================

    function switchMode() {

        setIsRegister(!isRegister);

        setError("");
        setSuccess("");

    }


    // ============================================================
    // LOGIN
    // ============================================================

    async function handleLogin(event) {

        event.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);


        try {

            const response = await api.post(
                "/auth/login",
                {
                    username:
                        loginUsername.trim(),

                    password:
                        loginPassword
                }
            );


            const accessToken =
                response.data?.access_token;


            if (!accessToken) {

                throw new Error(
                    "Login succeeded but no access token was received."
                );

            }


            // ----------------------------------------------------
            // Save JWT
            // ----------------------------------------------------

            localStorage.setItem(
                "access_token",
                accessToken
            );


            // ----------------------------------------------------
            // Go to Dashboard
            // ----------------------------------------------------

            navigate("/", {
                replace: true
            });


        } catch (err) {

            console.error(
                "Login error:",
                err
            );


            const message =
                err.response?.data?.message ||
                err.message ||
                "Invalid username or password.";


            setError(message);


        } finally {

            setLoading(false);

        }

    }


    // ============================================================
    // REGISTER
    // ============================================================

    async function handleRegister(event) {

        event.preventDefault();

        setError("");
        setSuccess("");


        // --------------------------------------------------------
        // Check passwords
        // --------------------------------------------------------

        if (
            registerPassword !==
            confirmPassword
        ) {

            setError(
                "Passwords do not match."
            );

            return;
        }


        setLoading(true);


        try {

            await api.post(
                "/auth/register",
                {
                    name:
                        name.trim(),

                    username:
                        registerUsername.trim(),

                    password:
                        registerPassword
                }
            );


            // ----------------------------------------------------
            // Registration successful
            // ----------------------------------------------------

            setSuccess(
                "Registration successful! You can now login."
            );


            // ----------------------------------------------------
            // Clear register form
            // ----------------------------------------------------

            setName("");
            setRegisterUsername("");
            setRegisterPassword("");
            setConfirmPassword("");


            // ----------------------------------------------------
            // Switch to Login
            // ----------------------------------------------------

            setTimeout(() => {

                setIsRegister(false);

                setSuccess("");

            }, 1200);


        } catch (err) {

            console.error(
                "Registration error:",
                err
            );


            const message =
                err.response?.data?.message ||
                "Failed to register teacher.";


            setError(message);


        } finally {

            setLoading(false);

        }

    }


    // ============================================================
    // LOGIN UI
    // ============================================================

    if (!isRegister) {

        return (

            <div className="login-page">

                <div className="login-card">

                    <div className="login-header">

                        <h1>
                            ClassVision AI
                        </h1>

                        <p>
                            Teacher Login
                        </p>

                    </div>


                    <form
                        onSubmit={handleLogin}
                        className="login-form"
                    >

                        {/* Username */}

                        <div className="login-field">

                            <label>
                                Username
                            </label>

                            <input
                                type="text"
                                value={loginUsername}
                                onChange={(event) =>
                                    setLoginUsername(
                                        event.target.value
                                    )
                                }
                                placeholder="Enter username"
                                autoComplete="username"
                                required
                            />

                        </div>


                        {/* Password */}

                        <div className="login-field">

                            <label>
                                Password
                            </label>

                            <input
                                type="password"
                                value={loginPassword}
                                onChange={(event) =>
                                    setLoginPassword(
                                        event.target.value
                                    )
                                }
                                placeholder="Enter password"
                                autoComplete="current-password"
                                required
                            />

                        </div>


                        {/* Error */}

                        {error && (

                            <div className="login-error">
                                {error}
                            </div>

                        )}


                        {/* Login */}

                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >

                            {loading
                                ? "Logging in..."
                                : "Login"
                            }

                        </button>


                        {/* Register */}

                        <div className="auth-switch">

                            <span>
                                Don't have an account?
                            </span>

                            <button
                                type="button"
                                onClick={switchMode}
                                className="switch-button"
                            >
                                Register
                            </button>

                        </div>

                    </form>

                </div>

            </div>

        );

    }


    // ============================================================
    // REGISTER UI
    // ============================================================

    return (

        <div className="login-page">

            <div className="login-card">

                <div className="login-header">

                    <h1>
                        ClassVision AI
                    </h1>

                    <p>
                        Create Teacher Account
                    </p>

                </div>


                <form
                    onSubmit={handleRegister}
                    className="login-form"
                >

                    {/* Name */}

                    <div className="login-field">

                        <label>
                            Full Name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(event) =>
                                setName(
                                    event.target.value
                                )
                            }
                            placeholder="Enter your name"
                            required
                        />

                    </div>


                    {/* Username */}

                    <div className="login-field">

                        <label>
                            Username
                        </label>

                        <input
                            type="text"
                            value={registerUsername}
                            onChange={(event) =>
                                setRegisterUsername(
                                    event.target.value
                                )
                            }
                            placeholder="Choose a username"
                            autoComplete="username"
                            required
                        />

                    </div>


                    {/* Password */}

                    <div className="login-field">

                        <label>
                            Password
                        </label>

                        <input
                            type="password"
                            value={registerPassword}
                            onChange={(event) =>
                                setRegisterPassword(
                                    event.target.value
                                )
                            }
                            placeholder="Create a password"
                            autoComplete="new-password"
                            required
                        />

                    </div>


                    {/* Confirm Password */}

                    <div className="login-field">

                        <label>
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(event) =>
                                setConfirmPassword(
                                    event.target.value
                                )
                            }
                            placeholder="Confirm your password"
                            autoComplete="new-password"
                            required
                        />

                    </div>


                    {/* Error */}

                    {error && (

                        <div className="login-error">
                            {error}
                        </div>

                    )}


                    {/* Success */}

                    {success && (

                        <div className="login-success">
                            {success}
                        </div>

                    )}


                    {/* Register */}

                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >

                        {loading
                            ? "Creating account..."
                            : "Register"
                        }

                    </button>


                    {/* Back to Login */}

                    <div className="auth-switch">

                        <span>
                            Already have an account?
                        </span>

                        <button
                            type="button"
                            onClick={switchMode}
                            className="switch-button"
                        >
                            Login
                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

}


export default Login;