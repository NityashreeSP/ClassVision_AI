import api from "../api/api";


// ============================================================
// START FACE RECOGNITION
// ============================================================

export const startAttendance = async () => {

    const response =
        await api.post(
            "/attendance/start"
        );

    return response.data;
};


// ============================================================
// GET SESSION ATTENDANCE
// ============================================================

export const getSessionAttendance =
    async (sessionId) => {

        const response =
            await api.get(
                `/attendance/session/${sessionId}`
            );

        return response.data;
    };