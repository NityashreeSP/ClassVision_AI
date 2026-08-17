import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../api/api";
import "./Attendance.css";


function Attendance() {

    const [searchParams] = useSearchParams();

    const sessionId =
        searchParams.get("session");


    // ============================================================
    // STATE
    // ============================================================

    const [session, setSession] = useState(null);
    const [records, setRecords] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // ============================================================
    // LOAD ATTENDANCE
    // ============================================================

    useEffect(() => {

        loadAttendance();

    }, [sessionId]);


    async function loadAttendance() {

        try {

            setLoading(true);
            setError("");


            let selectedSessionId =
                sessionId;


            // ----------------------------------------------------
            // Get session
            // ----------------------------------------------------

            if (selectedSessionId) {

                const sessionResponse =
                    await api.get(
                        `/sessions/${selectedSessionId}`
                    );

                setSession(
                    sessionResponse.data
                );

            } else {

                const sessionResponse =
                    await api.get(
                        "/sessions/latest"
                    );

                setSession(
                    sessionResponse.data
                );

                selectedSessionId =
                    sessionResponse.data.id;

            }


            // ----------------------------------------------------
            // Get attendance
            // ----------------------------------------------------

            const attendanceResponse =
                await api.get(
                    `/attendance/session/${selectedSessionId}`
                );


            setRecords(
                attendanceResponse.data || []
            );


        } catch (err) {

            console.error(
                "Error loading attendance:",
                err
            );

            setError(
                err.response?.data?.detail ||
                "Failed to load attendance."
            );

        } finally {

            setLoading(false);

        }

    }


    // ============================================================
    // CALCULATE STATISTICS
    // ============================================================

    const presentCount =
        records.filter(
            record =>
                record.status === "Present"
        ).length;


    const lateCount =
        records.filter(
            record =>
                record.status === "Late"
        ).length;


    const absentCount =
        records.filter(
            record =>
                record.status === "Absent"
        ).length;


    const totalCount =
        records.length;


    const attendancePercentage =
        totalCount > 0

            ? (
                (
                    presentCount +
                    lateCount
                ) /
                totalCount
            ) * 100

            : 0;


    // ============================================================
    // FORMAT STATUS
    // ============================================================

    function getStatusClass(status) {

        switch (status) {

            case "Present":
                return "status-present";

            case "Late":
                return "status-late";

            case "Absent":
                return "status-absent";

            default:
                return "status-unknown";

        }

    }


    // ============================================================
    // FORMAT TIME
    // ============================================================

    function formatTime(time) {

        if (!time) {

            return "-";

        }

        return String(time).substring(
            0,
            5
        );

    }


    // ============================================================
    // LOADING
    // ============================================================

    if (loading) {

        return (

            <div className="attendance-page">

                <div className="attendance-loading">

                    <div className="loading-spinner"></div>

                    <p>
                        Loading attendance...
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

            <div className="attendance-page">

                <div className="attendance-header">

                    <div>

                        <div className="eyebrow">
                            ATTENDANCE MANAGEMENT
                        </div>

                        <h1>
                            Attendance
                        </h1>

                    </div>

                </div>


                <div className="attendance-error">

                    <div className="error-icon">
                        !
                    </div>

                    <div>

                        <h3>
                            Unable to load attendance
                        </h3>

                        <p>
                            {error}
                        </p>

                    </div>

                    <button
                        onClick={loadAttendance}
                        className="retry-button"
                    >
                        Retry
                    </button>

                </div>

            </div>

        );

    }


    // ============================================================
    // MAIN UI
    // ============================================================

    return (

        <div className="attendance-page">


            {/* ==================================================
                PAGE HEADER
            ================================================== */}

            <div className="attendance-header">

                <div>

                    <div className="eyebrow">
                        ATTENDANCE MANAGEMENT
                    </div>

                    <h1>
                        Attendance
                    </h1>

                    <p>
                        Monitor attendance for the selected
                        classroom session.
                    </p>

                </div>


                {session && (

                    <div
                        className={
                            session.is_active
                                ? "session-status active"
                                : "session-status"
                        }
                    >

                        <span className="status-dot"></span>

                        {session.is_active
                            ? "Session Active"
                            : "Session Completed"
                        }

                    </div>

                )}

            </div>


            {/* ==================================================
                SESSION INFORMATION
            ================================================== */}

            {session && (

                <div className="session-info-card">


                    <div className="session-info-header">

                        <div>

                            <span className="section-label">
                                SESSION
                            </span>

                            <h2>
                                Session #{session.id}
                            </h2>

                        </div>

                    </div>


                    <div className="session-details">


                        <div className="session-detail">

                            <span>
                                Subject
                            </span>

                            <strong>
                                {session.subject_id
                                    ? `Subject #${session.subject_id}`
                                    : "-"
                                }
                            </strong>

                        </div>


                        <div className="session-detail">

                            <span>
                                Date
                            </span>

                            <strong>
                                {session.session_date || "-"}
                            </strong>

                        </div>


                        <div className="session-detail">

                            <span>
                                Start Time
                            </span>

                            <strong>
                                {formatTime(
                                    session.start_time
                                )}
                            </strong>

                        </div>


                        <div className="session-detail">

                            <span>
                                End Time
                            </span>

                            <strong>
                                {formatTime(
                                    session.end_time
                                )}
                            </strong>

                        </div>


                        <div className="session-detail">

                            <span>
                                Grace Period
                            </span>

                            <strong>
                                {session.grace_minutes ?? 0}
                                {" minutes"}
                            </strong>

                        </div>

                    </div>

                </div>

            )}


            {/* ==================================================
                STATISTICS
            ================================================== */}

            <div className="attendance-stats">


                {/* TOTAL */}

                <div className="stat-card">

                    <div className="stat-icon total-icon">
                        #
                    </div>

                    <div>

                        <span className="stat-label">
                            Total Records
                        </span>

                        <strong className="stat-number">
                            {totalCount}
                        </strong>

                    </div>

                </div>


                {/* PRESENT */}

                <div className="stat-card">

                    <div className="stat-icon present-icon">
                        ✓
                    </div>

                    <div>

                        <span className="stat-label">
                            Present
                        </span>

                        <strong className="stat-number">
                            {presentCount}
                        </strong>

                    </div>

                </div>


                {/* LATE */}

                <div className="stat-card">

                    <div className="stat-icon late-icon">
                        ◷
                    </div>

                    <div>

                        <span className="stat-label">
                            Late
                        </span>

                        <strong className="stat-number">
                            {lateCount}
                        </strong>

                    </div>

                </div>


                {/* ABSENT */}

                <div className="stat-card">

                    <div className="stat-icon absent-icon">
                        ×
                    </div>

                    <div>

                        <span className="stat-label">
                            Absent
                        </span>

                        <strong className="stat-number">
                            {absentCount}
                        </strong>

                    </div>

                </div>


                {/* PERCENTAGE */}

                <div className="stat-card percentage-card">

                    <div className="stat-icon percentage-icon">
                        %
                    </div>

                    <div>

                        <span className="stat-label">
                            Attendance
                        </span>

                        <strong className="stat-number">
                            {attendancePercentage.toFixed(1)}%
                        </strong>

                    </div>

                </div>

            </div>


            {/* ==================================================
                ATTENDANCE RECORDS
            ================================================== */}

            <div className="attendance-records-card">


                <div className="records-header">

                    <div>

                        <h2>
                            Attendance Records
                        </h2>

                        <p>
                            Student attendance detected during
                            this session.
                        </p>

                    </div>


                    <span className="record-count">
                        {records.length}
                    </span>

                </div>


                {records.length === 0 ? (

                    <div className="empty-state">

                        <div className="empty-icon">
                            ✓
                        </div>

                        <h3>
                            No attendance records
                        </h3>

                        <p>
                            No attendance has been recorded
                            for this session yet.
                        </p>

                    </div>

                ) : (

                    <div className="attendance-table-container">

                        <table className="attendance-table">

                            <thead>

                                <tr>

                                    <th>
                                        #
                                    </th>

                                    <th>
                                        USN
                                    </th>

                                    <th>
                                        Student
                                    </th>

                                    <th>
                                        Status
                                    </th>

                                    <th>
                                        Attendance Time
                                    </th>

                                    <th>
                                        Confidence
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {records.map(
                                    (record, index) => (

                                        <tr
                                            key={
                                                record.id ||
                                                record.student_id ||
                                                index
                                            }
                                        >

                                            <td>

                                                <span className="row-number">
                                                    {index + 1}
                                                </span>

                                            </td>


                                            <td>

                                                {record.usn ? (

                                                    <span className="usn-badge">
                                                        {record.usn}
                                                    </span>

                                                ) : (

                                                    <span className="muted">
                                                        —
                                                    </span>

                                                )}

                                            </td>


                                            <td>

                                                <div className="student-cell">

                                                    <div className="student-avatar">

    {record.student_name
        ? record.student_name.charAt(0).toUpperCase()
        : "?"
    }

</div>

<span>
    {record.student_name ||
        "Unknown Student"
    }
</span>

                                                </div>

                                            </td>


                                            <td>

                                                <span
                                                    className={
                                                        `attendance-status ${getStatusClass(
                                                            record.status
                                                        )}`
                                                    }
                                                >

                                                    <span className="status-dot"></span>

                                                    {record.status ||
                                                        "Unknown"
                                                    }

                                                </span>

                                            </td>


                                            <td>

                                                <span className="attendance-time">

                                                    {formatTime(
                                                        record.attendance_time
                                                    )}

                                                </span>

                                            </td>


                                            <td>

                                                {record.confidence !== null &&
                                                record.confidence !== undefined
                                                    ? (

                                                        <div className="confidence-cell">

                                                            <span>

                                                                {
                                                                    (
                                                                        record.confidence *
                                                                        100
                                                                    ).toFixed(1)
                                                                }%

                                                            </span>

                                                            <div className="confidence-bar">

                                                                <div
                                                                    className="confidence-fill"
                                                                    style={{
                                                                        width:
                                                                            `${Math.min(
                                                                                record.confidence *
                                                                                100,
                                                                                100
                                                                            )}%`
                                                                    }}
                                                                ></div>

                                                            </div>

                                                        </div>

                                                    )
                                                    : (

                                                        <span className="muted">
                                                            —
                                                        </span>

                                                    )
                                                }

                                            </td>

                                        </tr>

                                    )
                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>

    );

}


export default Attendance;