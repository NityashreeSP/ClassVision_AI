import { useEffect, useState } from "react";
import api from "../../api/api";
import "./Students.css";


function Students() {

    // ============================================================
    // STATE
    // ============================================================

    const [students, setStudents] = useState([]);

    const [usn, setUsn] = useState("");
    const [name, setName] = useState("");
    const [branch, setBranch] = useState("");
    const [section, setSection] = useState("");
    const [image, setImage] = useState(null);
    const [classGroupId, setClassGroupId] = useState("");

    const [classGroups, setClassGroups] = useState([]);

    const [editingStudent, setEditingStudent] = useState(null);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);


    // ============================================================
    // LOAD DATA
    // ============================================================

    useEffect(() => {

        loadStudents();
        loadClassGroups();

    }, []);


    // ============================================================
    // LOAD STUDENTS
    // ============================================================

    async function loadStudents() {

        try {

            const response = await api.get("/students/");

            setStudents(response.data);

        } catch (err) {

            console.log(err);

            setError(
                err.response?.data?.detail ||
                "Failed to load students."
            );

        }

    }


    // ============================================================
    // LOAD CLASS GROUPS
    // ============================================================

    async function loadClassGroups() {

        try {

            const response = await api.get("/class-groups/");

            setClassGroups(response.data);

        } catch (err) {

            console.log(err);

            setError(
                err.response?.data?.detail ||
                "Failed to load class groups."
            );

        }

    }


    // ============================================================
    // REGISTER STUDENT
    // ============================================================

    async function registerStudent(e) {

        e.preventDefault();

        setMessage("");
        setError("");


        // --------------------------------------------------------
        // Validation
        // --------------------------------------------------------

        if (!image) {

            setError(
                "Please select a face image."
            );

            return;

        }


        if (!classGroupId) {

            setError(
                "Please select a class group."
            );

            return;

        }


        // --------------------------------------------------------
        // FormData
        // --------------------------------------------------------

        const formData = new FormData();

        formData.append(
            "usn",
            usn
        );

        formData.append(
            "name",
            name
        );

        formData.append(
            "branch",
            branch
        );

        formData.append(
            "section",
            section
        );

        formData.append(
            "class_group_id",
            classGroupId
        );

        formData.append(
            "image",
            image
        );


        try {

            setLoading(true);


            const response = await api.post(
                "/students/register",
                formData
            );


            // ----------------------------------------------------
            // Update UI
            // ----------------------------------------------------

            setMessage(
                "Student registered successfully!"
            );

            setStudents(prev => [
                ...prev,
                response.data
            ]);


            clearForm();

        } catch (err) {

            console.log(err);

            setError(
                err.response?.data?.detail ||
                "Student registration failed."
            );

        } finally {

            setLoading(false);

        }

    }


    // ============================================================
    // CLEAR FORM
    // ============================================================

    function clearForm() {

        setUsn("");
        setName("");
        setBranch("");
        setSection("");
        setClassGroupId("");
        setImage(null);


        const fileInput =
            document.getElementById(
                "student-image"
            );


        if (fileInput) {

            fileInput.value = "";

        }

    }


    // ============================================================
    // START EDIT
    // ============================================================

    function startEdit(student) {

        setEditingStudent(student);

        setUsn(
            student.usn || ""
        );

        setName(
            student.name || ""
        );

        setBranch(
            student.branch || ""
        );

        setSection(
            student.section || ""
        );

        setClassGroupId(
            student.class_group_id || ""
        );

        setMessage("");
        setError("");


        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    }


    // ============================================================
    // CANCEL EDIT
    // ============================================================

    function cancelEdit() {

        setEditingStudent(null);

        clearForm();

        setMessage("");
        setError("");

    }


    // ============================================================
    // UPDATE STUDENT
    // ============================================================

    async function updateStudent(e) {

        e.preventDefault();

        setMessage("");
        setError("");


        if (!classGroupId) {

            setError(
                "Please select a class group."
            );

            return;

        }


        const formData = new FormData();

        formData.append(
            "usn",
            usn
        );

        formData.append(
            "name",
            name
        );

        formData.append(
            "branch",
            branch
        );

        formData.append(
            "section",
            section
        );

        formData.append(
            "class_group_id",
            classGroupId
        );


        try {

            setLoading(true);


            const response = await api.put(

                `/students/${editingStudent.id}`,

                formData

            );


            setStudents(prev =>

                prev.map(student =>

                    student.id === editingStudent.id

                        ? response.data

                        : student

                )

            );


            setMessage(
                "Student updated successfully!"
            );


            setEditingStudent(null);

            clearForm();

        } catch (err) {

            console.log(err);

            setError(
                err.response?.data?.detail ||
                "Student update failed."
            );

        } finally {

            setLoading(false);

        }

    }


    // ============================================================
    // DELETE STUDENT
    // ============================================================

    async function deleteStudent(studentId) {

        const confirmDelete =
            window.confirm(
                "Are you sure you want to delete this student?"
            );


        if (!confirmDelete) {

            return;

        }


        try {

            await api.delete(
                `/students/${studentId}`
            );


            setStudents(prev =>

                prev.filter(
                    student =>
                        student.id !== studentId
                )

            );


            setMessage(
                "Student deleted successfully."
            );

        } catch (err) {

            console.log(err);

            setError(
                err.response?.data?.detail ||
                "Student deletion failed."
            );

        }

    }


    // ============================================================
    // RENDER
    // ============================================================

    return (

        <div className="students-page">


            {/* ==================================================
                PAGE HEADER
            ================================================== */}

            <div className="students-page-header">

                <div>

                    <h1>
                        Students
                    </h1>

                    <p className="students-page-subtitle">
                        Register students and manage their
                        class information.
                    </p>

                </div>

            </div>


            {/* ==================================================
                REGISTRATION / EDIT CARD
            ================================================== */}

            <div className="registration-card">


                <h2>

                    {editingStudent
                        ? "Edit Student"
                        : "Register New Student"
                    }

                </h2>


                <p className="form-description">

                    {editingStudent

                        ? "Update the student's academic information."

                        : "Add a student and generate their face recognition profile."

                    }

                </p>


                {/* ==================================================
                    SUCCESS MESSAGE
                ================================================== */}

                {message && (

                    <div className="success-message">

                        {message}

                    </div>

                )}


                {/* ==================================================
                    ERROR MESSAGE
                ================================================== */}

                {error && (

                    <div className="error-message">

                        {error}

                    </div>

                )}


                {/* ==================================================
                    FORM
                ================================================== */}

                <form

                    onSubmit={

                        editingStudent

                            ? updateStudent

                            : registerStudent

                    }

                >


                    {/* ------------------------------------------------
                        ROW 1
                    ------------------------------------------------ */}

                    <div className="form-row">


                        {/* USN */}

                        <div className="form-group">

                            <label>
                                USN
                            </label>

                            <input

                                type="text"

                                value={usn}

                                onChange={
                                    e =>
                                        setUsn(
                                            e.target.value
                                        )
                                }

                                placeholder="Enter USN"

                                required

                            />

                        </div>


                        {/* NAME */}

                        <div className="form-group">

                            <label>
                                Student Name
                            </label>

                            <input

                                type="text"

                                value={name}

                                onChange={
                                    e =>
                                        setName(
                                            e.target.value
                                        )
                                }

                                placeholder="Enter student name"

                                required

                            />

                        </div>


                    </div>


                    {/* ------------------------------------------------
                        ROW 2
                    ------------------------------------------------ */}

                    <div className="form-row">


                        {/* BRANCH */}

                        <div className="form-group">

                            <label>
                                Branch
                            </label>

                            <input

                                type="text"

                                value={branch}

                                onChange={
                                    e =>
                                        setBranch(
                                            e.target.value
                                        )
                                }

                                placeholder="Example: CSE"

                                required

                            />

                        </div>


                        {/* SECTION */}

                        <div className="form-group">

                            <label>
                                Section
                            </label>

                            <input

                                type="text"

                                value={section}

                                onChange={
                                    e =>
                                        setSection(
                                            e.target.value
                                        )
                                }

                                placeholder="Example: A"

                                required

                            />

                        </div>


                    </div>


                    {/* ------------------------------------------------
                        CLASS GROUP
                    ------------------------------------------------ */}

                    <div className="form-group">

                        <label>
                            Class Group
                        </label>

                        <select

                            value={classGroupId}

                            onChange={
                                e =>
                                    setClassGroupId(
                                        e.target.value
                                    )
                            }

                            required

                        >

                            <option value="">
                                Select Class Group
                            </option>


                            {classGroups.map(group => (

                                <option

                                    key={group.id}

                                    value={group.id}

                                >

                                    {group.branch}
                                    {" - Year "}
                                    {group.year_of_study}
                                    {" - Sem "}
                                    {group.semester}
                                    {" - Section "}
                                    {group.section}

                                </option>

                            ))}

                        </select>

                    </div>


                    {/* ------------------------------------------------
                        FACE IMAGE
                    ------------------------------------------------ */}

                    {!editingStudent && (

                        <div className="form-group">

                            <label>
                                Face Image
                            </label>

                            <input

                                id="student-image"

                                type="file"

                                accept="image/*"

                                onChange={
                                    e =>
                                        setImage(
                                            e.target.files[0]
                                        )
                                }

                                required

                            />

                            <small>

                                Upload a clear image containing
                                one face. This image will be used
                                for face recognition.

                            </small>

                        </div>

                    )}


                    {/* ==================================================
                        ACTION BUTTONS
                    ================================================== */}

                    <div className="form-actions">


                        <button

                            type="submit"

                            className="register-button"

                            disabled={loading}

                        >

                            {loading

                                ? "Saving..."

                                : editingStudent

                                    ? "Update Student"

                                    : "Register Student"

                            }

                        </button>


                        {editingStudent && (

                            <button

                                type="button"

                                className="cancel-button"

                                onClick={
                                    cancelEdit
                                }

                            >

                                Cancel

                            </button>

                        )}


                    </div>


                </form>

            </div>


            {/* ==================================================
                STUDENT LIST
            ================================================== */}

            <div className="student-list-section">


                {/* ------------------------------------------------
                    LIST HEADER
                ------------------------------------------------ */}

                <div className="student-list-header">

                    <h2 className="student-list-title">

                        Registered Students

                    </h2>


                    <span className="student-count">

                        {students.length}

                        {" "}

                        {students.length === 1
                            ? "Student"
                            : "Students"
                        }

                    </span>

                </div>


                {/* ==================================================
                    EMPTY STATE
                ================================================== */}

                {students.length === 0 ? (

                    <div className="empty-students">

                        <h3>
                            No students registered
                        </h3>

                        <p>
                            Register your first student
                            using the form above.
                        </p>

                    </div>

                ) : (


                    /* ==================================================
                       TABLE
                    ================================================== */

                    <div className="student-table-wrapper">

                        <table className="student-table">


                            <thead>

                                <tr>

                                    <th>
                                        ID
                                    </th>

                                    <th>
                                        USN
                                    </th>

                                    <th>
                                        Student
                                    </th>

                                    <th>
                                        Branch
                                    </th>

                                    <th>
                                        Section
                                    </th>

                                    <th>
                                        Actions
                                    </th>

                                </tr>

                            </thead>


                            <tbody>


                                {students.map(student => (

                                    <tr
                                        key={student.id}
                                    >


                                        {/* ID */}

                                        <td>

                                            {student.id}

                                        </td>


                                        {/* USN */}

                                        <td>

                                            <span className="student-usn">

                                                {student.usn}

                                            </span>

                                        </td>


                                        {/* NAME */}

                                        <td>

                                            <span className="student-name">

                                                {student.name}

                                            </span>

                                        </td>


                                        {/* BRANCH */}

                                        <td>

                                            <span className="branch-badge">

                                                {student.branch}

                                            </span>

                                        </td>


                                        {/* SECTION */}

                                        <td>

                                            {student.section}

                                        </td>


                                        {/* ACTIONS */}

                                        <td>


                                            <button

                                                className="edit-button"

                                                onClick={() =>
                                                    startEdit(
                                                        student
                                                    )
                                                }

                                            >

                                                Edit

                                            </button>


                                            <button

                                                className="delete-button"

                                                onClick={() =>
                                                    deleteStudent(
                                                        student.id
                                                    )
                                                }

                                            >

                                                Delete

                                            </button>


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


export default Students;