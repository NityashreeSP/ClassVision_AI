import { NavLink, useNavigate } from "react-router-dom";
import "./Sidebar.css";

function Sidebar() {

    const navigate = useNavigate();


    function handleLogout() {

        localStorage.removeItem("access_token");

        navigate(
            "/login",
            { replace: true }
        );

    }


    return (

        <aside className="sidebar">

            {/* ==================================================
                LOGO
            ================================================== */}

            <div className="sidebar-header">

                <div className="logo-icon">
                    CV
                </div>

                <div>

                    <h2 className="logo">
                        ClassVision
                    </h2>

                    <span className="logo-subtitle">
                        AI Attendance
                    </span>

                </div>

            </div>


            {/* ==================================================
                NAVIGATION
            ================================================== */}

            <nav className="sidebar-nav">

                <p className="menu-title">
                    MAIN MENU
                </p>


                <ul className="menu">


                    {/* Dashboard */}

                    <li>

                        <NavLink
                            to="/"
                            end
                            className={({ isActive }) =>
                                isActive
                                    ? "nav-link active"
                                    : "nav-link"
                            }
                        >

                            <span className="nav-icon">
                                🏠
                            </span>

                            <span>
                                Dashboard
                            </span>

                        </NavLink>

                    </li>


                    {/* Students */}

                    <li>

                        <NavLink
                            to="/students"
                            className={({ isActive }) =>
                                isActive
                                    ? "nav-link active"
                                    : "nav-link"
                            }
                        >

                            <span className="nav-icon">
                                👨‍🎓
                            </span>

                            <span>
                                Students
                            </span>

                        </NavLink>

                    </li>


                    {/* Class Groups */}

                    <li>

                        <NavLink
                            to="/class-groups"
                            className={({ isActive }) =>
                                isActive
                                    ? "nav-link active"
                                    : "nav-link"
                            }
                        >

                            <span className="nav-icon">
                                🏫
                            </span>

                            <span>
                                Class Groups
                            </span>

                        </NavLink>

                    </li>


                    {/* Subjects */}

                    <li>

                        <NavLink
                            to="/subjects"
                            className={({ isActive }) =>
                                isActive
                                    ? "nav-link active"
                                    : "nav-link"
                            }
                        >

                            <span className="nav-icon">
                                📚
                            </span>

                            <span>
                                Subjects
                            </span>

                        </NavLink>

                    </li>


                    {/* Class Subjects */}

                    <li>

                        <NavLink
                            to="/class-subjects"
                            className={({ isActive }) =>
                                isActive
                                    ? "nav-link active"
                                    : "nav-link"
                            }
                        >

                            <span className="nav-icon">
                                🔗
                            </span>

                            <span>
                                Class Subjects
                            </span>

                        </NavLink>

                    </li>


                    {/* Sessions */}

                    <li>

                        <NavLink
                            to="/sessions"
                            className={({ isActive }) =>
                                isActive
                                    ? "nav-link active"
                                    : "nav-link"
                            }
                        >

                            <span className="nav-icon">
                                📅
                            </span>

                            <span>
                                Sessions
                            </span>

                        </NavLink>

                    </li>


                    {/* Attendance */}

                    <li>

                        <NavLink
                            to="/attendance"
                            className={({ isActive }) =>
                                isActive
                                    ? "nav-link active"
                                    : "nav-link"
                            }
                        >

                            <span className="nav-icon">
                                📝
                            </span>

                            <span>
                                Attendance
                            </span>

                        </NavLink>

                    </li>


                    {/* Reports */}

                    <li>

                        <NavLink
                            to="/reports"
                            className={({ isActive }) =>
                                isActive
                                    ? "nav-link active"
                                    : "nav-link"
                            }
                        >

                            <span className="nav-icon">
                                📊
                            </span>

                            <span>
                                Reports
                            </span>

                        </NavLink>

                    </li>

                </ul>

            </nav>


            {/* ==================================================
                BOTTOM SECTION
            ================================================== */}

            <div className="sidebar-bottom">

                <div className="system-status">

                    <span className="status-dot"></span>

                    <div>

                        <span className="status-title">
                            System Online
                        </span>

                        <span className="status-text">
                            All services running
                        </span>

                    </div>

                </div>


                {/* Logout */}

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >

                    <span className="logout-icon">
                        🚪
                    </span>

                    <span>
                        Logout
                    </span>

                </button>

            </div>

        </aside>

    );

}


export default Sidebar;