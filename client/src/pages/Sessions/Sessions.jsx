import { useEffect, useState } from "react";
import api from "../../api/api";
import "./Sessions.css";


function Sessions() {

    // ============================================================
    // STATE
    // ============================================================

    const [sessions, setSessions] = useState([]);
    const [activeSession, setActiveSession] = useState(null);

    const [classGroups, setClassGroups] = useState([]);
    const [classSubjects, setClassSubjects] = useState([]);

    const [classGroupId, setClassGroupId] = useState("");
    const [classSubjectId, setClassSubjectId] = useState("");

    const [sessionDate, setSessionDate] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [graceMinutes, setGraceMinutes] = useState(10);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [loading, setLoading] = useState(false);
    const [loadingSessions, setLoadingSessions] = useState(true);

    // Camera/attendance state
    const [takingAttendance, setTakingAttendance] = useState(false);


    // ============================================================
    // INITIAL LOAD
    // ============================================================

    useEffect(() => {

        loadSessions();
        loadClassGroups();

    }, []);


    // ============================================================
    // LOAD SESSIONS
    // ============================================================

    async function loadSessions() {

        try {

            setLoadingSessions(true);

            const response =
                await api.get("/sessions/");

            const data = response.data || [];

            setSessions(data);

            const active =
                data.find(
                    session => session.is_active
                );

            setActiveSession(
                active || null
            );

        } catch (err) {

            console.error(
                "Failed to load sessions:",
                err
            );

            setError(
                err.response?.data?.detail ||
                "Failed to load sessions."
            );

        } finally {

            setLoadingSessions(false);

        }

    }


    // ============================================================
    // LOAD CLASS GROUPS
    // ============================================================

    async function loadClassGroups() {

        try {

            const response =
                await api.get(
                    "/class-groups/"
                );

            setClassGroups(
                response.data || []
            );

        } catch (err) {

            console.error(
                "Failed to load class groups:",
                err
            );

            setError(
                err.response?.data?.detail ||
                "Failed to load class groups."
            );

        }

    }


    // ============================================================
    // CLASS GROUP CHANGE
    // ============================================================

    async function handleClassGroupChange(event) {

        const selectedId =
            event.target.value;

        setClassGroupId(selectedId);

        setClassSubjectId("");

        setClassSubjects([]);

        setError("");

        if (!selectedId) {

            return;

        }


        try {

            const response =
                await api.get(
                    `/class-subjects/class/${selectedId}`
                );

            setClassSubjects(
                response.data || []
            );

        } catch (err) {

            console.error(
                "Failed to load class subjects:",
                err
            );

            setError(
                err.response?.data?.detail ||
                "Failed to load subjects for this class."
            );

        }

    }


    // ============================================================
    // CREATE SESSION
    // ============================================================

    async function createSession(event) {

        event.preventDefault();

        setMessage("");
        setError("");


        // --------------------------------------------------------
        // Validation
        // --------------------------------------------------------

        if (!classGroupId) {

            setError(
                "Please select a class group."
            );

            return;

        }


        if (!classSubjectId) {

            setError(
                "Please select a subject."
            );

            return;

        }


        if (!sessionDate) {

            setError(
                "Please select a session date."
            );

            return;

        }


        if (!startTime || !endTime) {

            setError(
                "Please select both start and end time."
            );

            return;

        }


        if (startTime >= endTime) {

            setError(
                "End time must be later than start time."
            );

            return;

        }


        try {

            setLoading(true);


            const selectedClassSubject =
    classSubjects.find(
        item =>
            Number(item.id) ===
            Number(classSubjectId)
    );

if (!selectedClassSubject) {

    setError("Selected subject not found.");

    return;
}

await api.post(
    "/sessions/",
    {
        subject_id:
            Number(selectedClassSubject.subject_id),

        class_subject_id:
            Number(classSubjectId),

        session_date:
            sessionDate,

        start_time:
            startTime,

        end_time:
            endTime,

        grace_minutes:
            Number(graceMinutes)
    }
);


            setMessage(
                "Session created successfully."
            );


            // ----------------------------------------------------
            // Reset form
            // ----------------------------------------------------

            setClassGroupId("");

            setClassSubjectId("");

            setClassSubjects([]);

            setSessionDate("");

            setStartTime("");

            setEndTime("");

            setGraceMinutes(10);


            await loadSessions();

        } catch (err) {

            console.error(err);

            setError(
                err.response?.data?.detail ||
                err.response?.data?.message ||
                "Failed to create session."
            );

        } finally {

            setLoading(false);

        }

    }


    // ============================================================
    // END ACTIVE SESSION
    // ============================================================

    async function endSession() {

        const confirmed =
            window.confirm(
                "Are you sure you want to end the active session?"
            );


        if (!confirmed) {

            return;

        }


        try {

            setLoading(true);

            setMessage("");
            setError("");


            const response =
                await api.post(
                    "/sessions/end"
                );


            setMessage(
                response.data?.message ||
                "Session ended successfully."
            );


            await loadSessions();

        } catch (err) {

            console.error(err);

            setError(
                err.response?.data?.detail ||
                "Failed to end session."
            );

        } finally {

            setLoading(false);

        }

    }


    // ============================================================
    // TAKE ATTENDANCE
    // ============================================================

    async function takeAttendance() {

        if (!activeSession) {
            setError("There is no active attendance session.");
            return;
        }

        if (takingAttendance) {
            return;
        }

        try {

            setTakingAttendance(true);
            setMessage("");
            setError("");

            /*
             * IMPORTANT:
             * The browser does NOT open the camera.
             *
             * React -> Node -> Python/OpenCV
             *
             * The existing backend endpoint starts live_recognition.py,
             * which opens the camera, recognizes the student and creates
             * the attendance record.
             */
            const response =
                await api.post("/attendance/start");

            const data = response.data || {};

            setMessage(
                data.student_name
                    ? `Attendance marked successfully for ${data.student_name} (${data.usn}). Status: ${data.status}.`
                    : data.message || "Attendance marked successfully."
            );

            // Open the attendance page so the newly-created record can
            // be displayed by the existing Attendance UI.
            window.location.href =
                `/attendance?session=${activeSession.id}`;

        } catch (err) {

            console.error(
                "Take attendance error:",
                err
            );

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to take attendance."
            );

        } finally {

            setTakingAttendance(false);

        }
    }


    // ============================================================
    // VIEW ATTENDANCE
    // ============================================================

    function viewAttendance(sessionId) {

        window.location.href =
            `/attendance?session=${sessionId}`;

    }


    // ============================================================
    // FORMAT CLASS GROUP
    // ============================================================

    function formatClassGroup(group) {

        return (
            `${group.branch} • ` +
            `Year ${group.year_of_study} • ` +
            `Sem ${group.semester} • ` +
            `Section ${group.section}`
        );

    }


    // ============================================================
    // GET CLASS GROUP BY ID
    // ============================================================

    function getClassGroupName(classGroupId) {

        const group =
            classGroups.find(
                item =>
                    Number(item.id) ===
                    Number(classGroupId)
            );


        if (!group) {

            return `Class Group #${classGroupId}`;

        }


        return formatClassGroup(group);

    }


    // ============================================================
    // GET SUBJECT NAME
    // ============================================================

    function getSubjectName(classSubjectId) {

        for (const group of classGroups) {

            if (!group) continue;

        }

        return `Class Subject #${classSubjectId}`;

    }


    // ============================================================
    // CLEAR MESSAGES
    // ============================================================

    function clearMessages() {

        setMessage("");
        setError("");

    }


    // ============================================================
    // RENDER
    // ============================================================

    return (

        <div className="sessions-page">


            {/* ==================================================
                PAGE HEADER
            ================================================== */}

            <div className="sessions-header">

                <div>

                    <div className="eyebrow">
                        ATTENDANCE MANAGEMENT
                    </div>

                    <h1>
                        Sessions
                    </h1>

                    <p>
                        Schedule and manage classroom attendance
                        sessions.
                    </p>

                </div>


                <div className="session-summary">

                    <div className="summary-item">

                        <span className="summary-number">
                            {sessions.length}
                        </span>

                        <span className="summary-label">
                            Total Sessions
                        </span>

                    </div>


                    <div className="summary-divider"></div>


                    <div className="summary-item">

                        <span
                            className={
                                activeSession
                                    ? "summary-status active"
                                    : "summary-status"
                            }
                        >
                            {activeSession
                                ? "Active"
                                : "Idle"
                            }
                        </span>

                        <span className="summary-label">
                            Current Status
                        </span>

                    </div>

                </div>

            </div>


            {/* ==================================================
                MESSAGES
            ================================================== */}

            {message && (

                <div className="session-message success">

                    <span className="message-icon">
                        ✓
                    </span>

                    <span>
                        {message}
                    </span>

                    <button
                        onClick={clearMessages}
                        className="message-close"
                    >
                        ×
                    </button>

                </div>

            )}


            {error && (

                <div className="session-message error">

                    <span className="message-icon">
                        !
                    </span>

                    <span>
                        {error}
                    </span>

                    <button
                        onClick={clearMessages}
                        className="message-close"
                    >
                        ×
                    </button>

                </div>

            )}


            {/* ==================================================
                ACTIVE SESSION
            ================================================== */}

            {activeSession && (

                <div className="active-session-card">

                    <div className="active-session-top">

                        <div>

                            <div className="active-label">
                                LIVE SESSION
                            </div>

                            <h2>
                                Attendance Session Active
                            </h2>

                            <p>
                                Students can now be marked
                                for attendance.
                            </p>

                        </div>


                        <div className="live-indicator">

                            <span className="live-dot"></span>

                            LIVE

                        </div>

                    </div>


                    <div className="active-session-details">


                        <div className="detail-item">

                            <span className="detail-label">
                                Session ID
                            </span>

                            <span className="detail-value">
                                #{activeSession.id}
                            </span>

                        </div>


                        <div className="detail-item">

                            <span className="detail-label">
                                Class
                            </span>

                            <span className="detail-value">
                                {getClassGroupName(
                                    activeSession.class_group_id
                                )}
                            </span>

                        </div>


                        <div className="detail-item">

                            <span className="detail-label">
                                Subject
                            </span>

                            <span className="detail-value">
                                Class Subject #
                                {activeSession.class_subject_id}
                            </span>

                        </div>


                        <div className="detail-item">

                            <span className="detail-label">
                                Date
                            </span>

                            <span className="detail-value">
                                {activeSession.session_date}
                            </span>

                        </div>


                        <div className="detail-item">

                            <span className="detail-label">
                                Time
                            </span>

                            <span className="detail-value">
                                {activeSession.start_time}
                                {" – "}
                                {activeSession.end_time}
                            </span>

                        </div>


                        <div className="detail-item">

                            <span className="detail-label">
                                Grace Period
                            </span>

                            <span className="detail-value">
                                {activeSession.grace_minutes}
                                {" minutes"}
                            </span>

                        </div>

                    </div>


                    <div className="active-session-actions">

                        <button
                            className="attendance-button"
                            onClick={takeAttendance}
                            disabled={takingAttendance}
                        >
                            {takingAttendance
                                ? "📷 Opening Camera..."
                                : "📷 Take Attendance"}
                        </button>


                        <button
                            className="end-session-button"
                            onClick={endSession}
                            disabled={loading}
                        >
                            {loading
                                ? "Ending..."
                                : "End Session"
                            }
                        </button>

                    </div>

                </div>

            )}


            {/* ==================================================
                CREATE SESSION
            ================================================== */}

            {!activeSession && (

                <div className="session-card">

                    <div className="card-heading">

                        <div className="card-icon">
                            +
                        </div>

                        <div>

                            <h2>
                                Create New Session
                            </h2>

                            <p>
                                Set up a new classroom attendance
                                session.
                            </p>

                        </div>

                    </div>


                    <form
                        className="session-form"
                        onSubmit={createSession}
                    >


                        {/* CLASS GROUP */}

                        <div className="form-group">

                            <label>
                                Class Group
                            </label>

                            <select
                                value={classGroupId}
                                onChange={
                                    handleClassGroupChange
                                }
                                required
                            >

                                <option value="">
                                    Select class group
                                </option>


                                {classGroups.map(group => (

                                    <option
                                        key={group.id}
                                        value={group.id}
                                    >
                                        {formatClassGroup(
                                            group
                                        )}
                                    </option>

                                ))}

                            </select>

                            <small>
                                Choose the class for this session.
                            </small>

                        </div>


                        {/* SUBJECT */}

                        <div className="form-group">

                            <label>
                                Subject
                            </label>

                            <select
                                value={classSubjectId}
                                onChange={event =>
                                    setClassSubjectId(
                                        event.target.value
                                    )
                                }
                                disabled={
                                    !classGroupId ||
                                    classSubjects.length === 0
                                }
                                required
                            >

                                <option value="">

                                    {!classGroupId
                                        ? "Select class first"
                                        : classSubjects.length === 0
                                            ? "No subjects assigned"
                                            : "Select subject"
                                    }

                                </option>


                                {classSubjects.map(
                                    classSubject => (

                                        <option
                                            key={
                                                classSubject.id
                                            }
                                            value={
                                                classSubject.id
                                            }
                                        >

                                            {
                                                classSubject.subject_code
                                            }

                                            {" • "}

                                            {
                                                classSubject.subject_name
                                            }

                                        </option>

                                    )
                                )}

                            </select>

                            <small>
                                Only subjects assigned to the
                                selected class are shown.
                            </small>

                        </div>


                        {/* DATE */}

                        <div className="form-group">

                            <label>
                                Session Date
                            </label>

                            <input
                                type="date"
                                value={sessionDate}
                                onChange={event =>
                                    setSessionDate(
                                        event.target.value
                                    )
                                }
                                required
                            />

                        </div>


                        {/* START TIME */}

                        <div className="form-group">

                            <label>
                                Start Time
                            </label>

                            <input
                                type="time"
                                value={startTime}
                                onChange={event =>
                                    setStartTime(
                                        event.target.value
                                    )
                                }
                                required
                            />

                        </div>


                        {/* END TIME */}

                        <div className="form-group">

                            <label>
                                End Time
                            </label>

                            <input
                                type="time"
                                value={endTime}
                                onChange={event =>
                                    setEndTime(
                                        event.target.value
                                    )
                                }
                                required
                            />

                        </div>


                        {/* GRACE */}

                        <div className="form-group">

                            <label>
                                Grace Period
                            </label>

                            <div className="input-with-suffix">

                                <input
                                    type="number"
                                    min="0"
                                    max="60"
                                    value={
                                        graceMinutes
                                    }
                                    onChange={event =>
                                        setGraceMinutes(
                                            event.target.value
                                        )
                                    }
                                    required
                                />

                                <span>
                                    min
                                </span>

                            </div>

                            <small>
                                Time allowed before marking
                                students late.
                            </small>

                        </div>


                        {/* BUTTON */}

                        <div className="form-actions">

                            <button
                                type="submit"
                                className="create-session-button"
                                disabled={loading}
                            >

                                {loading
                                    ? "Creating Session..."
                                    : "Create Session"
                                }

                            </button>

                        </div>

                    </form>

                </div>

            )}


            {/* ==================================================
                SESSION HISTORY
            ================================================== */}

            <div className="history-card">

                <div className="history-header">

                    <div>

                        <h2>
                            Session History
                        </h2>

                        <p>
                            Review previously created
                            attendance sessions.
                        </p>

                    </div>

                    <span className="history-count">
                        {sessions.length}
                    </span>

                </div>


                {loadingSessions ? (

                    <div className="state-container">

                        <div className="loading-spinner"></div>

                        <p>
                            Loading sessions...
                        </p>

                    </div>

                ) : sessions.length === 0 ? (

                    <div className="state-container empty-state">

                        <div className="empty-icon">
                            ◷
                        </div>

                        <h3>
                            No sessions yet
                        </h3>

                        <p>
                            Create your first attendance
                            session above.
                        </p>

                    </div>

                ) : (

                    <div className="session-table-container">

                        <table className="session-table">

                            <thead>

                                <tr>

                                    <th>
                                        Session
                                    </th>

                                    <th>
                                        Date
                                    </th>

                                    <th>
                                        Time
                                    </th>

                                    <th>
                                        Class Subject
                                    </th>

                                    <th>
                                        Status
                                    </th>

                                    <th>
                                        Action
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {sessions.map(session => (

                                    <tr
                                        key={session.id}
                                    >

                                        <td>

                                            <span className="session-id">
                                                #{session.id}
                                            </span>

                                        </td>


                                        <td>

                                            <span className="date-value">
                                                {session.session_date}
                                            </span>

                                        </td>


                                        <td>

                                            <span className="time-value">

                                                {session.start_time}

                                                {" – "}

                                                {session.end_time}

                                            </span>

                                        </td>


                                        <td>

                                            <span className="class-subject-badge">

                                                #
                                                {
                                                    session.class_subject_id
                                                }

                                            </span>

                                        </td>


                                        <td>

                                            {session.is_active ? (

                                                <span className="status-badge active-status-badge">

                                                    <span className="status-dot"></span>

                                                    Active

                                                </span>

                                            ) : (

                                                <span className="status-badge completed-status-badge">

                                                    <span className="status-dot"></span>

                                                    Completed

                                                </span>

                                            )}

                                        </td>


                                        <td>

                                            {!session.is_active ? (

                                                <button
                                                    className="view-button"
                                                    onClick={() =>
                                                        viewAttendance(
                                                            session.id
                                                        )
                                                    }
                                                >
                                                    View Attendance
                                                </button>

                                            ) : (

                                                <button
                                                    className="view-button"
                                                    onClick={takeAttendance}
                                                    disabled={takingAttendance}
                                                >
                                                    {takingAttendance
                                                        ? "Opening Camera..."
                                                        : "📷 Take Attendance"}
                                                </button>

                                            )}

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>

    );

}


export default Sessions;