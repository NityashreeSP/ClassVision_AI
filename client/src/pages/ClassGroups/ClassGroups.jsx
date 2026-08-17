import { useEffect, useState } from "react";
import api from "../../api/api";
import "./ClassGroups.css";


function ClassGroups() {

    // ============================================================
    // STATE
    // ============================================================

    const [classGroups, setClassGroups] = useState([]);

    const [form, setForm] = useState({
        branch: "",
        year_of_study: "",
        semester: "",
        section: ""
    });

    const [editingId, setEditingId] = useState(null);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [loading, setLoading] = useState(false);
    const [loadingGroups, setLoadingGroups] = useState(true);


    // ============================================================
    // LOAD CLASS GROUPS
    // ============================================================

    useEffect(() => {

        loadClassGroups();

    }, []);


    async function loadClassGroups() {

        try {

            setLoadingGroups(true);

            const response =
                await api.get("/class-groups/");

            setClassGroups(response.data);

        } catch (err) {

            console.error(err);

            setError(
                err.response?.data?.detail ||
                "Failed to load class groups."
            );

        } finally {

            setLoadingGroups(false);

        }

    }


    // ============================================================
    // HANDLE INPUT
    // ============================================================

    function handleChange(event) {

        const {
            name,
            value
        } = event.target;


        setForm(prev => ({

            ...prev,

            [name]: value

        }));

    }


    // ============================================================
    // RESET FORM
    // ============================================================

    function resetForm() {

        setForm({

            branch: "",
            year_of_study: "",
            semester: "",
            section: ""

        });

        setEditingId(null);

    }


    // ============================================================
    // CREATE / UPDATE
    // ============================================================

    async function handleSubmit(event) {

        event.preventDefault();

        setMessage("");
        setError("");


        // --------------------------------------------------------
        // Validation
        // --------------------------------------------------------

        if (
            !form.branch.trim() ||
            !form.year_of_study ||
            !form.semester ||
            !form.section.trim()
        ) {

            setError(
                "Please fill in all fields."
            );

            return;

        }


        try {

            setLoading(true);


            const payload = {

                branch:
                    form.branch
                        .trim()
                        .toUpperCase(),

                year_of_study:
                    Number(
                        form.year_of_study
                    ),

                semester:
                    Number(
                        form.semester
                    ),

                section:
                    form.section
                        .trim()
                        .toUpperCase()

            };


            // ----------------------------------------------------
            // UPDATE
            // ----------------------------------------------------

            if (editingId) {

                await api.put(

                    `/class-groups/${editingId}`,

                    payload

                );


                setMessage(
                    "Class group updated successfully."
                );

            }


            // ----------------------------------------------------
            // CREATE
            // ----------------------------------------------------

            else {

                const response =
                    await api.post(

                        "/class-groups/",

                        payload

                    );


                setMessage(
                    "Class group created successfully."
                );

            }


            resetForm();

            await loadClassGroups();

        } catch (err) {

            console.error(err);

            const detail =
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Something went wrong.";

            setError(detail);

        } finally {

            setLoading(false);

        }

    }


    // ============================================================
    // EDIT
    // ============================================================

    function handleEdit(group) {

        setEditingId(group.id);

        setForm({

            branch:
                group.branch || "",

            year_of_study:
                group.year_of_study || "",

            semester:
                group.semester || "",

            section:
                group.section || ""

        });

        setMessage("");
        setError("");


        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    }


    // ============================================================
    // DELETE
    // ============================================================

    async function handleDelete(id) {

        const confirmed =
            window.confirm(
                "Are you sure you want to delete this class group?"
            );


        if (!confirmed) {

            return;

        }


        setMessage("");
        setError("");


        try {

            setLoading(true);


            await api.delete(
                `/class-groups/${id}`
            );


            setMessage(
                "Class group deleted successfully."
            );


            await loadClassGroups();

        } catch (err) {

            console.error(err);

            const detail =
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to delete class group.";

            setError(detail);

        } finally {

            setLoading(false);

        }

    }


    // ============================================================
    // RENDER
    // ============================================================

    return (

        <div className="class-groups-page">


            {/* ==================================================
                PAGE HEADER
            ================================================== */}

            <div className="class-groups-header">

                <div>

                    <h1>
                        Class Groups
                    </h1>

                    <p className="page-description">
                        Organize students by branch, year,
                        semester and section.
                    </p>

                </div>


                <div className="group-summary">

                    <span className="summary-number">
                        {classGroups.length}
                    </span>

                    <span className="summary-label">
                        {classGroups.length === 1
                            ? "Class Group"
                            : "Class Groups"
                        }
                    </span>

                </div>

            </div>


            {/* ==================================================
                MESSAGES
            ================================================== */}

            {message && (

                <div className="success-message">

                    <span className="message-icon">
                        ✓
                    </span>

                    {message}

                </div>

            )}


            {error && (

                <div className="error-message">

                    <span className="message-icon">
                        !
                    </span>

                    {error}

                </div>

            )}


            {/* ==================================================
                CREATE / EDIT CARD
            ================================================== */}

            <div className="class-group-card">


                <div className="card-header">

                    <div>

                        <h2>

                            {editingId
                                ? "Edit Class Group"
                                : "Create Class Group"
                            }

                        </h2>

                        <p>

                            {editingId
                                ? "Update the details of this class group."
                                : "Create a class group to organize your students."
                            }

                        </p>

                    </div>

                </div>


                <form

                    className="class-group-form"

                    onSubmit={handleSubmit}

                >


                    {/* ==================================================
                        BRANCH
                    ================================================== */}

                    <div className="form-group">

                        <label htmlFor="branch">
                            Branch
                        </label>

                        <input

                            id="branch"

                            type="text"

                            name="branch"

                            placeholder="Example: CSE"

                            value={form.branch}

                            onChange={handleChange}

                            required

                        />

                        <small>
                            Enter the academic branch.
                        </small>

                    </div>


                    {/* ==================================================
                        YEAR
                    ================================================== */}

                    <div className="form-group">

                        <label htmlFor="year_of_study">
                            Year of Study
                        </label>

                        <select

                            id="year_of_study"

                            name="year_of_study"

                            value={form.year_of_study}

                            onChange={handleChange}

                            required

                        >

                            <option value="">
                                Select year
                            </option>

                            <option value="1">
                                1st Year
                            </option>

                            <option value="2">
                                2nd Year
                            </option>

                            <option value="3">
                                3rd Year
                            </option>

                            <option value="4">
                                4th Year
                            </option>

                        </select>

                    </div>


                    {/* ==================================================
                        SEMESTER
                    ================================================== */}

                    <div className="form-group">

                        <label htmlFor="semester">
                            Semester
                        </label>

                        <select

                            id="semester"

                            name="semester"

                            value={form.semester}

                            onChange={handleChange}

                            required

                        >

                            <option value="">
                                Select semester
                            </option>

                            <option value="1">
                                Semester 1
                            </option>

                            <option value="2">
                                Semester 2
                            </option>

                            <option value="3">
                                Semester 3
                            </option>

                            <option value="4">
                                Semester 4
                            </option>

                            <option value="5">
                                Semester 5
                            </option>

                            <option value="6">
                                Semester 6
                            </option>

                            <option value="7">
                                Semester 7
                            </option>

                            <option value="8">
                                Semester 8
                            </option>

                        </select>

                    </div>


                    {/* ==================================================
                        SECTION
                    ================================================== */}

                    <div className="form-group">

                        <label htmlFor="section">
                            Section
                        </label>

                        <input

                            id="section"

                            type="text"

                            name="section"

                            placeholder="Example: A"

                            value={form.section}

                            onChange={handleChange}

                            required

                        />

                        <small>
                            Example: A, B, C
                        </small>

                    </div>


                    {/* ==================================================
                        BUTTONS
                    ================================================== */}

                    <div className="form-buttons">

                        <button

                            type="submit"

                            className="primary-button"

                            disabled={loading}

                        >

                            {loading

                                ? "Saving..."

                                : editingId
                                    ? "Update Class Group"
                                    : "Create Class Group"

                            }

                        </button>


                        {editingId && (

                            <button

                                type="button"

                                className="cancel-button"

                                onClick={() => {

                                    resetForm();

                                    setMessage("");
                                    setError("");

                                }}

                                disabled={loading}

                            >

                                Cancel

                            </button>

                        )}

                    </div>

                </form>

            </div>


            {/* ==================================================
                REGISTERED CLASS GROUPS
            ================================================== */}

            <div className="registered-section">


                <div className="section-header">

                    <div>

                        <h2>
                            Registered Class Groups
                        </h2>

                        <p>
                            Manage all classes currently
                            available in the system.
                        </p>

                    </div>

                    <span className="group-count">

                        {classGroups.length}

                    </span>

                </div>


                {/* ==================================================
                    LOADING
                ================================================== */}

                {loadingGroups ? (

                    <div className="table-state">

                        <div className="loading-spinner"></div>

                        <p>
                            Loading class groups...
                        </p>

                    </div>

                ) : classGroups.length === 0 ? (


                    /* ==================================================
                       EMPTY STATE
                    ================================================== */

                    <div className="table-state empty-state">

                        <div className="empty-icon">
                            +
                        </div>

                        <h3>
                            No class groups yet
                        </h3>

                        <p>
                            Create your first class group
                            using the form above.
                        </p>

                    </div>

                ) : (


                    /* ==================================================
                       TABLE
                    ================================================== */

                    <div className="table-container">

                        <table className="class-group-table">

                            <thead>

                                <tr>

                                    <th>
                                        ID
                                    </th>

                                    <th>
                                        Branch
                                    </th>

                                    <th>
                                        Year
                                    </th>

                                    <th>
                                        Semester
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

                                {classGroups.map(group => (

                                    <tr
                                        key={group.id}
                                    >

                                        <td>

                                            <span className="id-badge">
                                                #{group.id}
                                            </span>

                                        </td>


                                        <td>

                                            <span className="branch-badge">
                                                {group.branch}
                                            </span>

                                        </td>


                                        <td>

                                            <span className="year-text">
                                                Year {group.year_of_study}
                                            </span>

                                        </td>


                                        <td>

                                            Semester {group.semester}

                                        </td>


                                        <td>

                                            <span className="section-badge">
                                                {group.section}
                                            </span>

                                        </td>


                                        <td className="actions">

                                            <button

                                                className="edit-button"

                                                onClick={() =>
                                                    handleEdit(group)
                                                }

                                                disabled={loading}

                                            >

                                                Edit

                                            </button>


                                            <button

                                                className="delete-button"

                                                onClick={() =>
                                                    handleDelete(group.id)
                                                }

                                                disabled={loading}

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


export default ClassGroups;