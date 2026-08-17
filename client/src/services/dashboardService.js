import api from "../api/api";


// ============================================================
// GET STUDENTS
// ============================================================

export const getStudents = async () => {

    const response = await api.get("/students/");

    return response.data;

};


// ============================================================
// GET CLASS GROUPS
// ============================================================

export const getClassGroups = async () => {

    const response = await api.get("/class-groups/");

    return response.data;

};


// ============================================================
// GET SUBJECTS
// ============================================================

export const getSubjects = async () => {

    const response = await api.get("/subjects/");

    return response.data;

};


// ============================================================
// GET ACTIVE SESSION
// ============================================================

export const getActiveSession = async () => {

    const response = await api.get("/sessions/active");

    return response.data;

};


// ============================================================
// GET ATTENDANCE FOR A SESSION
// ============================================================

export const getSessionAttendance = async (sessionId) => {

    const response = await api.get(
        `/attendance/session/${sessionId}`
    );

    return response.data;

};