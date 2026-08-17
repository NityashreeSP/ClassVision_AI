import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import "./Dashboard.css";

import {
    getStudents,
    getClassGroups,
    getSubjects,
    getActiveSession,
    getSessionAttendance
} from "../../services/dashboardService";


function Dashboard() {

    const navigate = useNavigate();

    const [students, setStudents] = useState([]);
    const [classes, setClasses] = useState([]);
    const [subjects, setSubjects] = useState([]);

    const [session, setSession] = useState(null);
    const [attendance, setAttendance] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);


    useEffect(() => {
        loadDashboard();
    }, []);


    async function loadDashboard() {

        try {

            setLoading(true);

            // --------------------------------------------
            // Load students
            // --------------------------------------------

            const studentData = await getStudents();

            setStudents(
                Array.isArray(studentData)
                    ? studentData
                    : []
            );


            // --------------------------------------------
            // Load class groups
            // --------------------------------------------

            const classData = await getClassGroups();

            setClasses(
                Array.isArray(classData)
                    ? classData
                    : []
            );


            // --------------------------------------------
            // Load subjects
            // --------------------------------------------

            const subjectData = await getSubjects();

            setSubjects(
                Array.isArray(subjectData)
                    ? subjectData
                    : []
            );


            // --------------------------------------------
            // Load active session
            // --------------------------------------------

            try {

                const activeSession =
                    await getActiveSession();

                if (activeSession) {

                    setSession(activeSession);

                    const attendanceData =
                        await getSessionAttendance(
                            activeSession.id
                        );

                    setAttendance(
                        Array.isArray(attendanceData)
                            ? attendanceData
                            : []
                    );

                } else {

                    setSession(null);
                    setAttendance([]);

                }

            } catch (error) {

                // No active session is okay.
                console.log(
                    "No active session."
                );

                setSession(null);
                setAttendance([]);

            }

        } catch (error) {

            console.error(
                "Dashboard loading error:",
                error
            );

        } finally {

            setLoading(false);
            setRefreshing(false);

        }
    }


    // ========================================================
    // REFRESH
    // ========================================================

    async function handleRefresh() {

        setRefreshing(true);

        await loadDashboard();

    }


    // ========================================================
    // ATTENDANCE COUNTS
    // ========================================================

    const presentCount =
        attendance.filter(
            record =>
                record.status === "Present"
        ).length;


    const lateCount =
        attendance.filter(
            record =>
                record.status === "Late"
        ).length;


    const absentCount =
        attendance.filter(
            record =>
                record.status === "Absent"
        ).length;


    const totalAttendance =
        presentCount +
        lateCount +
        absentCount;


    const attendancePercentage =
        totalAttendance > 0
            ? Math.round(
                (
                    (presentCount + lateCount) /
                    totalAttendance
                ) * 100
            )
            : 0;


    // ========================================================
    // DATE
    // ========================================================

    const today = new Date();

    const formattedDate =
        today.toLocaleDateString(
            "en-IN",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );


    // ========================================================
    // LOADING
    // ========================================================

    if (loading) {

        return (

            <div className="dashboard-loading">

                <div className="loading-spinner"></div>

                <p>
                    Loading dashboard...
                </p>

            </div>

        );

    }


    return (

        <div className="dashboard">

            {/* =================================================
                PAGE HEADER
            ================================================= */}

            <div className="dashboard-header">

                <div>

                    <span className="dashboard-eyebrow">
                        CLASSVISION AI
                    </span>

                    <h1>
                        Dashboard
                    </h1>

                    <p>
                        Monitor your classes and attendance
                        from one place.
                    </p>

                </div>


                <div className="dashboard-header-actions">

                    <div className="date-display">

                        <span className="date-icon">
                            ◷
                        </span>

                        <div>

                            <small>
                                Today
                            </small>

                            <strong>
                                {formattedDate}
                            </strong>

                        </div>

                    </div>


                    <button
                        className="refresh-button"
                        onClick={handleRefresh}
                        disabled={refreshing}
                    >

                        <span className={refreshing
                            ? "refresh-icon spinning"
                            : "refresh-icon"
                        }>
                            ↻
                        </span>

                        {refreshing
                            ? "Refreshing..."
                            : "Refresh"
                        }

                    </button>

                </div>

            </div>


            {/* =================================================
                SUMMARY CARDS
            ================================================= */}

            <div className="dashboard-stats">


                {/* STUDENTS */}

                <div className="stat-card">

                    <div className="stat-card-top">

                        <div className="stat-icon students-icon">
                            #
                        </div>

                        <span className="stat-label">
                            STUDENTS
                        </span>

                    </div>

                    <div className="stat-value">
                        {students.length}
                    </div>

                    <div className="stat-description">
                        Registered students
                    </div>

                </div>


                {/* CLASS GROUPS */}

                <div className="stat-card">

                    <div className="stat-card-top">

                        <div className="stat-icon classes-icon">
                            ▦
                        </div>

                        <span className="stat-label">
                            CLASS GROUPS
                        </span>

                    </div>

                    <div className="stat-value">
                        {classes.length}
                    </div>

                    <div className="stat-description">
                        Configured classes
                    </div>

                </div>


                {/* SUBJECTS */}

                <div className="stat-card">

                    <div className="stat-card-top">

                        <div className="stat-icon subjects-icon">
                            ◈
                        </div>

                        <span className="stat-label">
                            SUBJECTS
                        </span>

                    </div>

                    <div className="stat-value">
                        {subjects.length}
                    </div>

                    <div className="stat-description">
                        Available subjects
                    </div>

                </div>


                {/* ACTIVE SESSION */}

                <div className="stat-card">

                    <div className="stat-card-top">

                        <div className="stat-icon session-icon">
                            ◷
                        </div>

                        <span className="stat-label">
                            SESSION
                        </span>

                    </div>

                    <div className="stat-value session-value">

                        {session
                            ? "Active"
                            : "None"
                        }

                    </div>

                    <div className="stat-description">

                        {session
                            ? "Attendance in progress"
                            : "No active session"
                        }

                    </div>

                </div>

            </div>


            {/* =================================================
                ACTIVE SESSION + ATTENDANCE
            ================================================= */}

            <div className="dashboard-grid">


                {/* =================================================
                    CURRENT SESSION
                ================================================= */}

                <div className="dashboard-panel">

                    <div className="panel-header">

                        <div>

                            <h2>
                                Current Session
                            </h2>

                            <p>
                                Active attendance session
                            </p>

                        </div>


                        {session && (

                            <span className="active-status">

                                <span className="status-dot"></span>

                                Active

                            </span>

                        )}

                    </div>


                    {session ? (

                        <div className="current-session">

                            <div className="session-main">

                                <div className="session-avatar">
                                    S
                                </div>

                                <div>

                                    <h3>
                                        Session #{session.id}
                                    </h3>

                                    <p>
                                        Subject ID:{" "}
                                        {session.subject_id}
                                    </p>

                                </div>

                            </div>


                            <div className="session-details">

                                <div className="session-detail">

                                    <span>
                                        Date
                                    </span>

                                    <strong>
                                        {session.session_date}
                                    </strong>

                                </div>


                                <div className="session-detail">

                                    <span>
                                        Time
                                    </span>

                                    <strong>
                                        {session.start_time}
                                        {" - "}
                                        {session.end_time}
                                    </strong>

                                </div>


                                <div className="session-detail">

                                    <span>
                                        Grace Period
                                    </span>

                                    <strong>
                                        {session.grace_minutes}
                                        {" minutes"}
                                    </strong>

                                </div>

                            </div>


                            <button
                                className="primary-action"
                                onClick={() =>
                                    navigate(
                                        `/attendance?session=${session.id}`
                                    )
                                }
                            >
                                View Attendance
                            </button>

                        </div>

                    ) : (

                        <div className="empty-session">

                            <div className="empty-icon">
                                ◷
                            </div>

                            <h3>
                                No active session
                            </h3>

                            <p>
                                Create a session to start
                                recording attendance.
                            </p>

                            <button
                                className="secondary-action"
                                onClick={() =>
                                    navigate("/sessions")
                                }
                            >
                                Go to Sessions
                            </button>

                        </div>

                    )}

                </div>


                {/* =================================================
                    LIVE ATTENDANCE
                ================================================= */}

                <div className="dashboard-panel">

                    <div className="panel-header">

                        <div>

                            <h2>
                                Attendance Overview
                            </h2>

                            <p>
                                Current session statistics
                            </p>

                        </div>

                    </div>


                    {session ? (

                        <div className="attendance-overview">

                            <div className="attendance-percentage">

                                <div className="percentage-circle">

                                    <strong>
                                        {attendancePercentage}%
                                    </strong>

                                    <span>
                                        Attendance
                                    </span>

                                </div>

                            </div>


                            <div className="attendance-breakdown">

                                <div className="attendance-row">

                                    <div className="attendance-label">

                                        <span className="legend-dot present-dot"></span>

                                        Present

                                    </div>

                                    <strong className="present-text">
                                        {presentCount}
                                    </strong>

                                </div>


                                <div className="attendance-row">

                                    <div className="attendance-label">

                                        <span className="legend-dot late-dot"></span>

                                        Late

                                    </div>

                                    <strong className="late-text">
                                        {lateCount}
                                    </strong>

                                </div>


                                <div className="attendance-row">

                                    <div className="attendance-label">

                                        <span className="legend-dot absent-dot"></span>

                                        Absent

                                    </div>

                                    <strong className="absent-text">
                                        {absentCount}
                                    </strong>

                                </div>

                            </div>

                        </div>

                    ) : (

                        <div className="attendance-empty">

                            <div className="empty-icon">
                                %
                            </div>

                            <p>
                                Attendance statistics will
                                appear when a session is active.
                            </p>

                        </div>

                    )}

                </div>

            </div>


            {/* =================================================
                QUICK ACTIONS
            ================================================= */}

            <div className="dashboard-panel quick-actions-panel">

                <div className="panel-header">

                    <div>

                        <h2>
                            Quick Actions
                        </h2>

                        <p>
                            Manage your classroom quickly
                        </p>

                    </div>

                </div>


                <div className="quick-actions">

                    <button
                        className="quick-action"
                        onClick={() =>
                            navigate("/students")
                        }
                    >

                        <span className="quick-action-icon">
                            +
                        </span>

                        <div>

                            <strong>
                                Register Student
                            </strong>

                            <span>
                                Add a new student
                            </span>

                        </div>

                    </button>


                    <button
                        className="quick-action"
                        onClick={() =>
                            navigate("/class-groups")
                        }
                    >

                        <span className="quick-action-icon">
                            +
                        </span>

                        <div>

                            <strong>
                                Create Class
                            </strong>

                            <span>
                                Manage class groups
                            </span>

                        </div>

                    </button>


                    <button
                        className="quick-action"
                        onClick={() =>
                            navigate("/subjects")
                        }
                    >

                        <span className="quick-action-icon">
                            +
                        </span>

                        <div>

                            <strong>
                                Add Subject
                            </strong>

                            <span>
                                Manage subjects
                            </span>

                        </div>

                    </button>


                    <button
                        className="quick-action"
                        onClick={() =>
                            navigate("/sessions")
                        }
                    >

                        <span className="quick-action-icon">
                            ▶
                        </span>

                        <div>

                            <strong>
                                Manage Sessions
                            </strong>

                            <span>
                                Start or view sessions
                            </span>

                        </div>

                    </button>

                </div>

            </div>

        </div>

    );

}


export default Dashboard;