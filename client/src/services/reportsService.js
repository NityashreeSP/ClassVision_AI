import api from "../api/api";


// ============================================================
// OVERVIEW
// ============================================================

export const getReportOverview = async () => {

    const response = await api.get(
        "/reports/overview"
    );

    return response.data;
};


// ============================================================
// STUDENT REPORTS
// ============================================================

export const getStudentReports = async () => {

    const response = await api.get(
        "/reports/students"
    );

    return response.data;
};


// ============================================================
// CLASS REPORTS
// ============================================================

export const getClassReports = async () => {

    const response = await api.get(
        "/reports/classes"
    );

    return response.data;
};


// ============================================================
// SESSION REPORTS
// ============================================================

export const getSessionReports = async () => {

    const response = await api.get(
        "/reports/sessions"
    );

    return response.data;
};