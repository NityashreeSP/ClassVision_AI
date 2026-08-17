import { useEffect, useState } from "react";
import {
    getReportOverview,
    getStudentReports,
    getClassReports,
    getSessionReports
} from "../../services/reportsService";

import "./Reports.css";


function Reports() {

    const [overview, setOverview] = useState(null);

    const [students, setStudents] = useState([]);
    const [classes, setClasses] = useState([]);
    const [sessions, setSessions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    // ============================================================
    // LOAD REPORTS
    // ============================================================

    useEffect(() => {

        loadReports();

    }, []);


    async function loadReports() {

        try {

            setLoading(true);
            setError("");

            const [
                overviewData,
                studentData,
                classData,
                sessionData
            ] = await Promise.all([

                getReportOverview(),
                getStudentReports(),
                getClassReports(),
                getSessionReports()

            ]);


            setOverview(overviewData);
            setStudents(studentData || []);
            setClasses(classData || []);
            setSessions(sessionData || []);

        } catch (err) {

            console.error(
                "Reports error:",
                err
            );

            setError(
                err.response?.data?.detail ||
                "Failed to load attendance reports."
            );

        } finally {

            setLoading(false);

        }

    }


    // ============================================================
    // HELPERS
    // ============================================================

    function getAttendanceClass(percentage) {

        if (percentage >= 75) {
            return "good-attendance";
        }

        if (percentage >= 60) {
            return "warning-attendance";
        }

        return "low-attendance";

    }


    function getAttendanceLabel(percentage) {

        if (percentage >= 75) {
            return "Good";
        }

        if (percentage >= 60) {
            return "Needs attention";
        }

        return "Low";

    }


    // ============================================================
    // LOADING
    // ============================================================

    if (loading) {

        return (

            <div className="reports-page">

                <div className="reports-loading">

                    <div className="reports-spinner"></div>

                    <h3>
                        Loading reports
                    </h3>

                    <p>
                        Gathering attendance analytics...
                    </p>

                </div>

            </div>

        );

    }


    // ============================================================
    // ERROR
    // ============================================================

    if (error) {

        return (

            <div className="reports-page">

                <div className="reports-header">

                    <div>

                        <span className="reports-eyebrow">
                            ANALYTICS
                        </span>

                        <h1>
                            Attendance Reports
                        </h1>

                    </div>

                </div>


                <div className="reports-error">

                    <div className="reports-error-icon">
                        !
                    </div>

                    <div>

                        <h3>
                            Unable to load reports
                        </h3>

                        <p>
                            {error}
                        </p>

                    </div>

                    <button
                        onClick={loadReports}
                        className="reports-retry-button"
                    >
                        Retry
                    </button>

                </div>

            </div>

        );

    }


    const attendancePercentage =
        overview?.attendance_percentage ?? 0;


    return (

        <div className="reports-page">


            {/* ==================================================
                HEADER
            ================================================== */}

            <div className="reports-header">

                <div>

                    <span className="reports-eyebrow">
                        ANALYTICS & INSIGHTS
                    </span>

                    <h1>
                        Attendance Reports
                    </h1>

                    <p>
                        Monitor attendance performance across
                        students, classes, and sessions.
                    </p>

                </div>


                <button
                    className="refresh-button"
                    onClick={loadReports}
                >
                    ↻
                    <span>
                        Refresh
                    </span>
                </button>

            </div>


            {/* ==================================================
                OVERVIEW
            ================================================== */}

            <section className="overview-section">

                <div className="section-heading">

                    <div>

                        <h2>
                            Overview
                        </h2>

                        <p>
                            Overall attendance statistics
                        </p>

                    </div>

                </div>


                <div className="report-cards">


                    {/* STUDENTS */}

                    <div className="report-card">

                        <div className="report-card-top">

                            <div className="report-icon students-icon">
                                #
                            </div>

                            <span className="report-card-label">
                                STUDENTS
                            </span>

                        </div>

                        <strong>
                            {overview?.total_students ?? 0}
                        </strong>

                        <span className="report-card-description">
                            Registered students
                        </span>

                    </div>


                    {/* SESSIONS */}

                    <div className="report-card">

                        <div className="report-card-top">

                            <div className="report-icon sessions-icon">
                                ◷
                            </div>

                            <span className="report-card-label">
                                SESSIONS
                            </span>

                        </div>

                        <strong>
                            {overview?.total_sessions ?? 0}
                        </strong>

                        <span className="report-card-description">
                            Attendance sessions
                        </span>

                    </div>


                    {/* PRESENT */}

                    <div className="report-card">

                        <div className="report-card-top">

                            <div className="report-icon present-icon">
                                ✓
                            </div>

                            <span className="report-card-label">
                                PRESENT
                            </span>

                        </div>

                        <strong>
                            {overview?.present ?? 0}
                        </strong>

                        <span className="report-card-description">
                            Successful attendance
                        </span>

                    </div>


                    {/* LATE */}

                    <div className="report-card">

                        <div className="report-card-top">

                            <div className="report-icon late-icon">
                                !
                            </div>

                            <span className="report-card-label">
                                LATE
                            </span>

                        </div>

                        <strong>
                            {overview?.late ?? 0}
                        </strong>

                        <span className="report-card-description">
                            Late attendance
                        </span>

                    </div>


                    {/* ABSENT */}

                    <div className="report-card">

                        <div className="report-card-top">

                            <div className="report-icon absent-icon">
                                ×
                            </div>

                            <span className="report-card-label">
                                ABSENT
                            </span>

                        </div>

                        <strong>
                            {overview?.absent ?? 0}
                        </strong>

                        <span className="report-card-description">
                            Missed attendance
                        </span>

                    </div>


                    {/* ATTENDANCE */}

                    <div className="report-card attendance-overview-card">

                        <div className="report-card-top">

                            <div className="report-icon percentage-icon">
                                %
                            </div>

                            <span className="report-card-label">
                                ATTENDANCE
                            </span>

                        </div>

                        <strong>
                            {attendancePercentage}%
                        </strong>

                        <div className="percentage-progress">

                            <div
                                className="percentage-progress-fill"
                                style={{
                                    width:
                                        `${Math.min(
                                            attendancePercentage,
                                            100
                                        )}%`
                                }}
                            ></div>

                        </div>

                    </div>

                </div>

            </section>


            {/* ==================================================
                STUDENT REPORT
            ================================================== */}

            <section className="report-section">

                <div className="report-section-header">

                    <div>

                        <span className="section-number">
                            01
                        </span>

                        <div>

                            <h2>
                                Student Attendance
                            </h2>

                            <p>
                                Individual attendance performance
                            </p>

                        </div>

                    </div>

                    <span className="table-count">
                        {students.length} students
                    </span>

                </div>


                <div className="table-container">

                    <table className="reports-table">

                        <thead>

                            <tr>

                                <th>
                                    Student
                                </th>

                                <th>
                                    USN
                                </th>

                                <th>
                                    Present
                                </th>

                                <th>
                                    Late
                                </th>

                                <th>
                                    Absent
                                </th>

                                <th>
                                    Attendance
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            {students.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan="6"
                                        className="empty"
                                    >
                                        No student attendance
                                        data available.
                                    </td>

                                </tr>

                            ) : (

                                students.map(
                                    student => (

                                        <tr
                                            key={
                                                student.student_id
                                            }
                                        >

                                            <td>

                                                <div className="student-report-cell">

                                                    <div className="student-report-avatar">

                                                        {
                                                            student.name
                                                                ?.charAt(0)
                                                                ?.toUpperCase() ||
                                                            "?"
                                                        }

                                                    </div>

                                                    <div>

                                                        <strong>
                                                            {student.name}
                                                        </strong>

                                                        <span>
                                                            Student
                                                        </span>

                                                    </div>

                                                </div>

                                            </td>


                                            <td>

                                                <span className="usn-code">
                                                    {student.usn || "—"}
                                                </span>

                                            </td>


                                            <td>

                                                <span className="number-present">
                                                    {student.present}
                                                </span>

                                            </td>


                                            <td>

                                                <span className="number-late">
                                                    {student.late}
                                                </span>

                                            </td>


                                            <td>

                                                <span className="number-absent">
                                                    {student.absent}
                                                </span>

                                            </td>


                                            <td>

                                                <div className="attendance-cell">

                                                    <div>

                                                        <span
                                                            className={
                                                                `attendance-percentage ${getAttendanceClass(
                                                                    student.attendance_percentage
                                                                )}`
                                                            }
                                                        >
                                                            {
                                                                student.attendance_percentage
                                                            }%
                                                        </span>

                                                        <small>
                                                            {
                                                                getAttendanceLabel(
                                                                    student.attendance_percentage
                                                                )
                                                            }
                                                        </small>

                                                    </div>

                                                    <div className="mini-progress">

                                                        <div
                                                            className={
                                                                `mini-progress-fill ${getAttendanceClass(
                                                                    student.attendance_percentage
                                                                )}`
                                                            }
                                                            style={{
                                                                width:
                                                                    `${Math.min(
                                                                        student.attendance_percentage,
                                                                        100
                                                                    )}%`
                                                            }}
                                                        ></div>

                                                    </div>

                                                </div>

                                            </td>

                                        </tr>

                                    )
                                )

                            )}

                        </tbody>

                    </table>

                </div>

            </section>


            {/* ==================================================
                CLASS REPORT
            ================================================== */}

            <section className="report-section">

                <div className="report-section-header">

                    <div>

                        <span className="section-number">
                            02
                        </span>

                        <div>

                            <h2>
                                Class Attendance
                            </h2>

                            <p>
                                Attendance performance by class
                            </p>

                        </div>

                    </div>

                    <span className="table-count">
                        {classes.length} classes
                    </span>

                </div>


                <div className="table-container">

                    <table className="reports-table">

                        <thead>

                            <tr>

                                <th>
                                    Class
                                </th>

                                <th>
                                    Students
                                </th>

                                <th>
                                    Present
                                </th>

                                <th>
                                    Late
                                </th>

                                <th>
                                    Absent
                                </th>

                                <th>
                                    Attendance
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            {classes.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan="6"
                                        className="empty"
                                    >
                                        No class attendance
                                        data available.
                                    </td>

                                </tr>

                            ) : (

                                classes.map(
                                    group => (

                                        <tr
                                            key={
                                                group.class_group_id
                                            }
                                        >

                                            <td>

                                                <div className="class-report-cell">

                                                    <div className="class-report-icon">
                                                        {group.branch
                                                            ?.charAt(0)
                                                            ?.toUpperCase() ||
                                                            "C"
                                                        }
                                                    </div>

                                                    <div>

                                                        <strong>

                                                            {group.branch}

                                                            {" • Year "}

                                                            {group.year_of_study}

                                                            {" • Sem "}

                                                            {group.semester}

                                                        </strong>

                                                        <span>
                                                            Section {group.section}
                                                        </span>

                                                    </div>

                                                </div>

                                            </td>


                                            <td>
                                                {
                                                    group.student_count
                                                }
                                            </td>


                                            <td>

                                                <span className="number-present">
                                                    {group.present}
                                                </span>

                                            </td>


                                            <td>

                                                <span className="number-late">
                                                    {group.late}
                                                </span>

                                            </td>


                                            <td>

                                                <span className="number-absent">
                                                    {group.absent}
                                                </span>

                                            </td>


                                            <td>

                                                <span
                                                    className={
                                                        `attendance-percentage ${getAttendanceClass(
                                                            group.attendance_percentage
                                                        )}`
                                                    }
                                                >
                                                    {
                                                        group.attendance_percentage
                                                    }%
                                                </span>

                                            </td>

                                        </tr>

                                    )
                                )

                            )}

                        </tbody>

                    </table>

                </div>

            </section>


            {/* ==================================================
                SESSION REPORT
            ================================================== */}

            <section className="report-section">

                <div className="report-section-header">

                    <div>

                        <span className="section-number">
                            03
                        </span>

                        <div>

                            <h2>
                                Session Attendance
                            </h2>

                            <p>
                                Attendance performance by session
                            </p>

                        </div>

                    </div>

                    <span className="table-count">
                        {sessions.length} sessions
                    </span>

                </div>


                <div className="table-container">

                    <table className="reports-table">

                        <thead>

                            <tr>

                                <th>
                                    Session
                                </th>

                                <th>
                                    Date
                                </th>

                                <th>
                                    Present
                                </th>

                                <th>
                                    Late
                                </th>

                                <th>
                                    Absent
                                </th>

                                <th>
                                    Attendance
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            {sessions.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan="6"
                                        className="empty"
                                    >
                                        No session data available.
                                    </td>

                                </tr>

                            ) : (

                                sessions.map(
                                    session => (

                                        <tr
                                            key={
                                                session.session_id
                                            }
                                        >

                                            <td>

                                                <span className="session-code">
                                                    Session #
                                                    {
                                                        session.session_id
                                                    }
                                                </span>

                                            </td>


                                            <td>

                                                <span className="date-value">
                                                    {
                                                        session.session_date
                                                    }
                                                </span>

                                            </td>


                                            <td>

                                                <span className="number-present">
                                                    {session.present}
                                                </span>

                                            </td>


                                            <td>

                                                <span className="number-late">
                                                    {session.late}
                                                </span>

                                            </td>


                                            <td>

                                                <span className="number-absent">
                                                    {session.absent}
                                                </span>

                                            </td>


                                            <td>

                                                <div className="session-attendance-cell">

                                                    <span
                                                        className={
                                                            `attendance-percentage ${getAttendanceClass(
                                                                session.attendance_percentage
                                                            )}`
                                                        }
                                                    >
                                                        {
                                                            session.attendance_percentage
                                                        }%
                                                    </span>

                                                    <div className="mini-progress">

                                                        <div
                                                            className={
                                                                `mini-progress-fill ${getAttendanceClass(
                                                                    session.attendance_percentage
                                                                )}`
                                                            }
                                                            style={{
                                                                width:
                                                                    `${Math.min(
                                                                        session.attendance_percentage,
                                                                        100
                                                                    )}%`
                                                            }}
                                                        ></div>

                                                    </div>

                                                </div>

                                            </td>

                                        </tr>

                                    )
                                )

                            )}

                        </tbody>

                    </table>

                </div>

            </section>


        </div>

    );

}


export default Reports;