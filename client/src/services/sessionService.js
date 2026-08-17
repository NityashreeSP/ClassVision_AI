import api from "../api/api";


// ============================================================
// CREATE SESSION
// ============================================================

export const createSession = async (sessionData) => {

    const response = await api.post(
        "/sessions/",
        sessionData
    );

    return response.data;
};


// ============================================================
// GET ACTIVE SESSION
// ============================================================

export const getActiveSession = async () => {

    const response = await api.get(
        "/sessions/active"
    );

    return response.data;
};


// ============================================================
// END ACTIVE SESSION
// ============================================================

export const endSession = async () => {

    const response = await api.post(
        "/sessions/end"
    );

    return response.data;
};


// ============================================================
// GET ALL SESSIONS
// ============================================================

export const getSessions = async () => {

    const response = await api.get(
        "/sessions/"
    );

    return response.data;
};


// ============================================================
// GET LATEST SESSION
// ============================================================

export const getLatestSession = async () => {

    const response = await api.get(
        "/sessions/latest"
    );

    return response.data;
};


// ============================================================
// GET SESSION BY ID
// ============================================================

export const getSession = async (sessionId) => {

    const response = await api.get(
        `/sessions/${sessionId}`
    );

    return response.data;
};