import { useEffect, useState } from "react";
import api from "../../api/api";
import "./Subjects.css";

function Subjects() {

    const [subjects, setSubjects] = useState([]);
    const [classGroups, setClassGroups] = useState([]);

    const [subjectCode, setSubjectCode] = useState("");
    const [subjectName, setSubjectName] = useState("");
    const [facultyName, setFacultyName] = useState("");

    const [selectedClass, setSelectedClass] = useState("");
    const [selectedSubject, setSelectedSubject] = useState("");

    const [editingSubject, setEditingSubject] = useState(null);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);


    // ============================================================
    // LOAD DATA
    // ============================================================

    useEffect(() => {

        loadSubjects();
        loadClassGroups();

    }, []);


    // ============================================================
    // LOAD SUBJECTS
    // ============================================================

    async function loadSubjects() {

        try {

            const response =
                await api.get("/subjects/");

            setSubjects(
                response.data
            );

        } catch (err) {

            console.log(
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
    // LOAD CLASS GROUPS
    // ============================================================

    async function loadClassGroups() {

        try {

            const response =
                await api.get("/class-groups/");

            setClassGroups(
                response.data
            );

        } catch (err) {

            console.log(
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
    // CREATE SUBJECT
    // ============================================================

    async function createSubject(e) {

        e.preventDefault();

        setMessage("");
        setError("");

        try {

            setLoading(true);

            const response =
                await api.post(
                    "/subjects/",
                    {
                        subject_code:
                            subjectCode.trim(),

                        subject_name:
                            subjectName.trim(),

                        faculty_name:
                            facultyName.trim()
                    }
                );


            // Backend returns:
            // {
            //     message: "...",
            //     subject: {...}
            // }

            setSubjects(prev => [

                ...prev,

                response.data.subject

            ]);


            setMessage(
                "Subject added successfully."
            );


            clearSubjectForm();

        } catch (err) {

            console.log(
                "Create subject error:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Failed to add subject."
            );

        } finally {

            setLoading(false);

        }
    }


    // ============================================================
    // START EDITING
    // ============================================================

    function startEdit(subject) {

        setEditingSubject(
            subject
        );

        setSubjectCode(
            subject.subject_code
        );

        setSubjectName(
            subject.subject_name
        );

        setFacultyName(
            subject.faculty_name
        );

        setMessage("");
        setError("");


        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });
    }


    // ============================================================
    // UPDATE SUBJECT
    // ============================================================

    async function updateSubject(e) {

        e.preventDefault();

        setMessage("");
        setError("");

        try {

            setLoading(true);

            const response =
                await api.put(

                    `/subjects/${editingSubject.id}`,

                    {
                        subject_code:
                            subjectCode.trim(),

                        subject_name:
                            subjectName.trim(),

                        faculty_name:
                            facultyName.trim()
                    }

                );


            // Backend returns:
            // {
            //     message: "...",
            //     subject: {...}
            // }

            setSubjects(prev =>

                prev.map(subject =>

                    subject.id ===
                    editingSubject.id

                        ? response.data.subject

                        : subject

                )

            );


            setMessage(
                "Subject updated successfully."
            );


            setEditingSubject(
                null
            );


            clearSubjectForm();

        } catch (err) {

            console.log(
                "Update subject error:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Failed to update subject."
            );

        } finally {

            setLoading(false);

        }
    }


    // ============================================================
    // DELETE SUBJECT
    // ============================================================

    async function deleteSubject(
        subjectId
    ) {

        const confirmDelete =
            window.confirm(
                "Are you sure you want to delete this subject?"
            );


        if (!confirmDelete) {

            return;

        }


        setMessage("");
        setError("");


        try {

            await api.delete(
                `/subjects/${subjectId}`
            );


            setSubjects(prev =>

                prev.filter(

                    subject =>
                        subject.id !==
                        subjectId

                )

            );


            setMessage(
                "Subject deleted successfully."
            );

        } catch (err) {

            console.log(
                "Delete subject error:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Failed to delete subject."
            );
        }
    }


    // ============================================================
    // CLEAR FORM
    // ============================================================

    function clearSubjectForm() {

        setSubjectCode("");
        setSubjectName("");
        setFacultyName("");

    }


    // ============================================================
    // ASSIGN SUBJECT TO CLASS
    // ============================================================

    async function assignSubject() {

        setMessage("");
        setError("");


        if (
            !selectedClass ||
            !selectedSubject
        ) {

            setError(
                "Please select both class and subject."
            );

            return;
        }


        try {

            setLoading(true);


            await api.post(

                "/class-subjects/",

                {
                    class_group_id:
                        Number(selectedClass),

                    subject_id:
                        Number(selectedSubject)
                }

            );


            setMessage(
                "Subject assigned to class successfully."
            );


            setSelectedSubject("");

        } catch (err) {

            console.log(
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
    // UI
    // ============================================================

    return (

        <div>

            <h1>
                Subjects
            </h1>


            {/* ====================================================
                ADD / EDIT SUBJECT
            ==================================================== */}

            <div className="subject-card">

                <h2>

                    {editingSubject

                        ? "Edit Subject"

                        : "Add Subject"

                    }

                </h2>


                {message && (

                    <div className="success-message">

                        {message}

                    </div>

                )}


                {error && (

                    <div className="error-message">

                        {error}

                    </div>

                )}


                <form
                    onSubmit={
                        editingSubject
                            ? updateSubject
                            : createSubject
                    }
                >

                    <div className="form-row">


                        {/* SUBJECT CODE */}

                        <div className="form-group">

                            <label>
                                Subject Code
                            </label>

                            <input

                                type="text"

                                value={
                                    subjectCode
                                }

                                onChange={
                                    e =>
                                        setSubjectCode(
                                            e.target.value
                                        )
                                }

                                placeholder="Example: BCS701"

                                required

                            />

                        </div>


                        {/* SUBJECT NAME */}

                        <div className="form-group">

                            <label>
                                Subject Name
                            </label>

                            <input

                                type="text"

                                value={
                                    subjectName
                                }

                                onChange={
                                    e =>
                                        setSubjectName(
                                            e.target.value
                                        )
                                }

                                placeholder="Example: DBMS"

                                required

                            />

                        </div>

                    </div>


                    {/* FACULTY */}

                    <div className="form-group">

                        <label>
                            Faculty Name
                        </label>

                        <input

                            type="text"

                            value={
                                facultyName
                            }

                            onChange={
                                e =>
                                    setFacultyName(
                                        e.target.value
                                    )
                            }

                            placeholder="Enter faculty name"

                            required

                        />

                    </div>


                    {/* SAVE BUTTON */}

                    <button

                        type="submit"

                        className="primary-button"

                        disabled={
                            loading
                        }

                    >

                        {loading

                            ? "Saving..."

                            : editingSubject

                                ? "Update Subject"

                                : "Add Subject"

                        }

                    </button>


                    {/* CANCEL EDIT */}

                    {editingSubject && (

                        <button

                            type="button"

                            className="cancel-button"

                            onClick={() => {

                                setEditingSubject(
                                    null
                                );

                                clearSubjectForm();

                                setMessage("");
                                setError("");

                            }}

                        >

                            Cancel

                        </button>

                    )}

                </form>

            </div>


            {/* ====================================================
                SUBJECT LIST
            ==================================================== */}

            <div className="subject-card">

                <h2>
                    Subjects
                </h2>


                <table className="subject-table">

                    <thead>

                        <tr>

                            <th>
                                ID
                            </th>

                            <th>
                                Code
                            </th>

                            <th>
                                Subject
                            </th>

                            <th>
                                Faculty
                            </th>

                            <th>
                                Actions
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        {subjects.map(
                            subject => (

                                <tr
                                    key={
                                        subject.id
                                    }
                                >

                                    <td>
                                        {
                                            subject.id
                                        }
                                    </td>

                                    <td>
                                        {
                                            subject.subject_code
                                        }
                                    </td>

                                    <td>
                                        {
                                            subject.subject_name
                                        }
                                    </td>

                                    <td>
                                        {
                                            subject.faculty_name
                                        }
                                    </td>

                                    <td>


                                        {/* EDIT */}

                                        <button

                                            className="edit-button"

                                            onClick={() =>
                                                startEdit(
                                                    subject
                                                )
                                            }

                                        >

                                            Edit

                                        </button>


                                        {/* DELETE */}

                                        <button

                                            className="delete-button"

                                            onClick={() =>
                                                deleteSubject(
                                                    subject.id
                                                )
                                            }

                                        >

                                            Delete

                                        </button>


                                    </td>

                                </tr>

                            )
                        )}

                    </tbody>

                </table>

            </div>


            {/* ====================================================
                ASSIGN SUBJECT TO CLASS
            ==================================================== */}

            <div className="subject-card">

                <h2>
                    Assign Subject To Class
                </h2>


                {/* CLASS GROUP */}

                <div className="form-group">

                    <label>
                        Class Group
                    </label>


                    <select

                        value={
                            selectedClass
                        }

                        onChange={
                            e =>
                                setSelectedClass(
                                    e.target.value
                                )
                        }

                    >

                        <option value="">
                            Select Class Group
                        </option>


                        {classGroups.map(
                            group => (

                                <option

                                    key={
                                        group.id
                                    }

                                    value={
                                        group.id
                                    }

                                >

                                    {group.branch}

                                    {" - Year "}

                                    {
                                        group.year_of_study
                                    }

                                    {" - Sem "}

                                    {
                                        group.semester
                                    }

                                    {" - Section "}

                                    {
                                        group.section
                                    }

                                </option>

                            )
                        )}

                    </select>

                </div>


                {/* SUBJECT */}

                <div className="form-group">

                    <label>
                        Subject
                    </label>


                    <select

                        value={
                            selectedSubject
                        }

                        onChange={
                            e =>
                                setSelectedSubject(
                                    e.target.value
                                )
                        }

                    >

                        <option value="">
                            Select Subject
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

                                    {" - "}

                                    {
                                        subject.subject_name
                                    }

                                </option>

                            )
                        )}

                    </select>

                </div>


                {/* ASSIGN */}

                <button

                    className="primary-button"

                    onClick={
                        assignSubject
                    }

                    disabled={
                        loading
                    }

                >

                    {loading
                        ? "Assigning..."
                        : "Assign Subject"
                    }

                </button>

            </div>

        </div>

    );
}


export default Subjects;