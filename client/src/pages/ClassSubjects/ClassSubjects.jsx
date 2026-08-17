import { useEffect, useState } from "react";

import api from "../../api/api";

import "./ClassSubjects.css";


function ClassSubjects() {

    // ============================================================
    // STATE
    // ============================================================

    const [classGroups, setClassGroups] = useState([]);

    const [subjects, setSubjects] = useState([]);

    const [assignedSubjects, setAssignedSubjects] = useState([]);

    const [selectedClass, setSelectedClass] = useState("");

    const [selectedSubject, setSelectedSubject] = useState("");

    const [loading, setLoading] = useState(false);

    const [loadingAssignments, setLoadingAssignments] =
        useState(false);

    const [message, setMessage] = useState("");

    const [error, setError] = useState("");


    // ============================================================
    // LOAD INITIAL DATA
    // ============================================================

    useEffect(() => {

        loadClassGroups();

        loadSubjects();

    }, []);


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
                response.data
            );

        } catch (err) {

            console.error(
                "Load class groups error:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Failed to load class groups."
            );

        }

    }


    // ============================================================
    // LOAD SUBJECTS
    // ============================================================

    async function loadSubjects() {

        try {

            const response =
                await api.get(
                    "/subjects/"
                );

            setSubjects(
                response.data
            );

        } catch (err) {

            console.error(
                "Load subjects error:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Failed to load subjects."
            );

        }

    }


    // ============================================================
    // LOAD ASSIGNED SUBJECTS
    // ============================================================

    async function loadAssignedSubjects(
        classGroupId
    ) {

        if (!classGroupId) {

            setAssignedSubjects([]);

            return;

        }


        try {

            setLoadingAssignments(
                true
            );

            setError("");

            const response =
                await api.get(

                    `/class-subjects/class/${classGroupId}`

                );


            setAssignedSubjects(
                response.data
            );

        } catch (err) {

            console.error(
                "Load assigned subjects error:",
                err
            );

            setAssignedSubjects([]);

            setError(
                err.response?.data?.message ||
                "Failed to load assigned subjects."
            );

        } finally {

            setLoadingAssignments(
                false
            );

        }

    }


    // ============================================================
    // CLASS GROUP CHANGE
    // ============================================================

    function handleClassChange(event) {

        const classGroupId =
            event.target.value;


        setSelectedClass(
            classGroupId
        );

        setSelectedSubject("");

        setMessage("");

        setError("");


        loadAssignedSubjects(
            classGroupId
        );

    }


    // ============================================================
    // ASSIGN SUBJECT
    // ============================================================

    async function handleAssign(event) {

        event.preventDefault();

        setMessage("");

        setError("");


        if (
            !selectedClass ||
            !selectedSubject
        ) {

            setError(
                "Please select both a class group and a subject."
            );

            return;

        }


        try {

            setLoading(true);


            const response =
                await api.post(

                    "/class-subjects/",

                    {
                        class_group_id:
                            Number(
                                selectedClass
                            ),

                        subject_id:
                            Number(
                                selectedSubject
                            )
                    }

                );


            setMessage(
                response.data?.message ||
                "Subject assigned successfully."
            );


            setSelectedSubject("");


            // Refresh assignments
            await loadAssignedSubjects(
                selectedClass
            );


        } catch (err) {

            console.error(
                "Assign subject error:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Failed to assign subject."
            );

        } finally {

            setLoading(false);

        }

    }


    // ============================================================
    // REMOVE SUBJECT
    // ============================================================

    async function handleRemove(
        classSubjectId
    ) {

        const confirmed =
            window.confirm(
                "Are you sure you want to remove this subject from the class?"
            );


        if (!confirmed) {

            return;

        }


        setMessage("");

        setError("");


        try {

            setLoading(true);


            const response =
                await api.delete(

                    `/class-subjects/${classSubjectId}`

                );


            setMessage(
                response.data?.message ||
                "Subject removed successfully."
            );


            await loadAssignedSubjects(
                selectedClass
            );


        } catch (err) {

            console.error(
                "Remove subject error:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Failed to remove subject from class."
            );

        } finally {

            setLoading(false);

        }

    }


    // ============================================================
    // FORMAT CLASS GROUP
    // ============================================================

    function formatClassGroup(
        group
    ) {

        return `${group.branch} • Year ${group.year_of_study} • Sem ${group.semester} • Section ${group.section}`;

    }


    // ============================================================
    // SELECTED CLASS
    // ============================================================

    const selectedClassGroup =
        classGroups.find(

            group =>
                String(group.id) ===
                String(selectedClass)

        );


    // ============================================================
    // RENDER
    // ============================================================

    return (

        <div className="class-subjects-page">


            {/* ====================================================
                HEADER
            ==================================================== */}

            <div className="class-subjects-header">

                <div>

                    <h1>
                        Class Subjects
                    </h1>

                    <p>
                        Manage the subjects assigned to each class group.
                    </p>

                </div>


                <div className="assignment-count">

                    <span>
                        {assignedSubjects.length}
                    </span>

                    <small>
                        Assigned Subjects
                    </small>

                </div>

            </div>


            {/* ====================================================
                MESSAGES
            ==================================================== */}

            {message && (

                <div className="cs-message success">

                    <span>
                        ✓
                    </span>

                    {message}

                </div>

            )}


            {error && (

                <div className="cs-message error">

                    <span>
                        !
                    </span>

                    {error}

                </div>

            )}


            {/* ====================================================
                ASSIGN SUBJECT CARD
            ==================================================== */}

            <div className="cs-card">

                <div className="cs-card-header">

                    <div>

                        <h2>
                            Assign Subject
                        </h2>

                        <p>
                            Add a subject to a class group.
                        </p>

                    </div>

                </div>


                <form
                    className="assignment-form"
                    onSubmit={handleAssign}
                >


                    {/* CLASS GROUP */}

                    <div className="cs-form-group">

                        <label>
                            Class Group
                        </label>

                        <select
                            value={selectedClass}
                            onChange={
                                handleClassChange
                            }
                            required
                        >

                            <option value="">
                                Select class group
                            </option>


                            {classGroups.map(
                                group => (

                                    <option
                                        key={group.id}
                                        value={group.id}
                                    >

                                        {
                                            formatClassGroup(
                                                group
                                            )
                                        }

                                    </option>

                                )
                            )}

                        </select>

                    </div>


                    {/* SUBJECT */}

                    <div className="cs-form-group">

                        <label>
                            Subject
                        </label>

                        <select

                            value={
                                selectedSubject
                            }

                            onChange={
                                event =>
                                    setSelectedSubject(
                                        event.target.value
                                    )
                            }

                            required

                        >

                            <option value="">
                                Select subject
                            </option>


                            {subjects.map(
                                subject => (

                                    <option
                                        key={
                                            subject.id
                                        }
                                        value={
                                            subject.id
                                        }
                                    >

                                        {
                                            subject.subject_code
                                        }

                                        {" — "}

                                        {
                                            subject.subject_name
                                        }

                                    </option>

                                )
                            )}

                        </select>

                    </div>


                    {/* BUTTON */}

                    <button

                        type="submit"

                        className="assign-button"

                        disabled={
                            loading ||
                            !selectedClass ||
                            !selectedSubject
                        }

                    >

                        {loading

                            ? "Assigning..."

                            : "Assign Subject"

                        }

                    </button>

                </form>

            </div>


            {/* ====================================================
                SELECTED CLASS INFORMATION
            ==================================================== */}

            {selectedClassGroup && (

                <div className="selected-class-card">

                    <div className="selected-class-icon">
                        C
                    </div>

                    <div>

                        <span>
                            Selected Class
                        </span>

                        <h3>
                            {
                                formatClassGroup(
                                    selectedClassGroup
                                )
                            }
                        </h3>

                    </div>

                </div>

            )}


            {/* ====================================================
                ASSIGNED SUBJECTS
            ==================================================== */}

            <div className="cs-card assigned-card">

                <div className="cs-card-header">

                    <div>

                        <h2>
                            Assigned Subjects
                        </h2>

                        <p>
                            Subjects currently assigned to the selected class.
                        </p>

                    </div>


                    {selectedClass && (

                        <span className="subject-count">

                            {assignedSubjects.length}

                        </span>

                    )}

                </div>


                {!selectedClass ? (

                    <div className="cs-empty-state">

                        <div className="empty-icon">
                            →
                        </div>

                        <h3>
                            Select a class group
                        </h3>

                        <p>
                            Choose a class group above to view its assigned subjects.
                        </p>

                    </div>

                ) : loadingAssignments ? (

                    <div className="cs-empty-state">

                        <div className="loading-spinner"></div>

                        <p>
                            Loading assigned subjects...
                        </p>

                    </div>

                ) : assignedSubjects.length === 0 ? (

                    <div className="cs-empty-state">

                        <div className="empty-icon">
                            +
                        </div>

                        <h3>
                            No subjects assigned
                        </h3>

                        <p>
                            Assign a subject to this class using the form above.
                        </p>

                    </div>

                ) : (

                    <div className="assigned-table-wrapper">

                        <table className="assigned-table">

                            <thead>

                                <tr>

                                    <th>
                                        Subject
                                    </th>

                                    <th>
                                        Code
                                    </th>

                                    <th>
                                        Faculty
                                    </th>

                                    <th>
                                        Action
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {assignedSubjects.map(
                                    record => (

                                        <tr
                                            key={
                                                record.id
                                            }
                                        >

                                            <td>

                                                <div className="subject-name-cell">

                                                    <div className="subject-avatar">
                                                        {record.subject_code?.charAt(0) || "S"}
                                                    </div>

                                                    <div>

                                                        <strong>
                                                            {
                                                                record.subject_name
                                                            }
                                                        </strong>

                                                        <span>
                                                            Subject
                                                        </span>

                                                    </div>

                                                </div>

                                            </td>


                                            <td>

                                                <span className="code-badge">

                                                    {
                                                        record.subject_code
                                                    }

                                                </span>

                                            </td>


                                            <td>

                                                {
                                                    record.faculty_name ||
                                                    "—"
                                                }

                                            </td>


                                            <td>

                                                <button

                                                    className="remove-button"

                                                    onClick={() =>
                                                        handleRemove(
                                                            record.id
                                                        )
                                                    }

                                                    disabled={
                                                        loading
                                                    }

                                                >

                                                    Remove

                                                </button>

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


export default ClassSubjects;