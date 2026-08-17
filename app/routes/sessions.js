const express = require("express");

const {
    Session,
    ClassSubject,
    ClassGroup,
    Subject
} = require("../../database/models");

const authMiddleware =
    require("../middleware/authMiddleware");

const router = express.Router();


// ============================================================
// CREATE SESSION
// ============================================================

router.post(
    "/",
    authMiddleware,
    async (req, res) => {

        try {

            const {
                subject_id,
                class_subject_id,
                session_date,
                start_time,
                end_time,
                grace_minutes
            } = req.body;

            if (
                !subject_id ||
                !class_subject_id ||
                !session_date ||
                !start_time ||
                !end_time
            ) {
                return res.status(400).json({
                    message:
                        "subject_id, class_subject_id, session_date, start_time and end_time are required."
                });
            }

            const classSubject =
                await ClassSubject.findByPk(
                    class_subject_id
                );

            if (!classSubject) {
                return res.status(404).json({
                    message: "Class subject not found."
                });
            }

            const subject =
                await Subject.findByPk(
                    subject_id
                );

            if (!subject) {
                return res.status(404).json({
                    message: "Subject not found."
                });
            }

            const activeSession =
                await Session.findOne({
                    where: {
                        is_active: true
                    }
                });

            if (activeSession) {
                return res.status(400).json({
                    message:
                        "Another session is already active."
                });
            }

            const session =
                await Session.create({

                    subject_id:
                        Number(subject_id),

                    class_subject_id:
                        Number(class_subject_id),

                    session_date:
                        session_date,

                    start_time:
                        start_time,

                    end_time:
                        end_time,

                    grace_minutes:
                        grace_minutes !== undefined
                            ? Number(grace_minutes)
                            : 10,

                    is_active: true
                });

            return res.status(201).json({

                message:
                    "Session created successfully.",

                id:
                    session.id,

                subject_id:
                    session.subject_id,

                class_subject_id:
                    session.class_subject_id,

                session_date:
                    session.session_date,

                start_time:
                    session.start_time,

                end_time:
                    session.end_time,

                grace_minutes:
                    session.grace_minutes,

                is_active:
                    session.is_active
            });

        } catch (error) {

            console.error(
                "Create session error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to create session."
            });
        }
    }
);


// ============================================================
// GET ACTIVE SESSION
// ============================================================

router.get(
    "/active",
    authMiddleware,
    async (req, res) => {

        try {

            const session =
                await Session.findOne({

                    where: {
                        is_active: true
                    },

                    include: [
                        {
                            model: ClassSubject,

                            include: [
                                {
                                    model: ClassGroup
                                },
                                {
                                    model: Subject
                                }
                            ]
                        }
                    ]
                });

            if (!session) {
                return res.status(404).json({
                    message:
                        "No active session found."
                });
            }

            return res.json(session);

        } catch (error) {

            console.error(
                "Get active session error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to get active session."
            });
        }
    }
);


// ============================================================
// END ACTIVE SESSION
// ============================================================

router.post(
    "/end",
    authMiddleware,
    async (req, res) => {

        try {

            const session =
                await Session.findOne({

                    where: {
                        is_active: true
                    }
                });

            if (!session) {
                return res.status(404).json({
                    message:
                        "No active session found."
                });
            }

            session.is_active = false;

            await session.save();

            return res.json({

                message:
                    "Session ended successfully.",

                session_id:
                    session.id
            });

        } catch (error) {

            console.error(
                "End session error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to end session."
            });
        }
    }
);


// ============================================================
// GET LATEST SESSION
// ============================================================

router.get(
    "/latest",
    authMiddleware,
    async (req, res) => {

        try {

            const session =
                await Session.findOne({

                    order: [
                        ["id", "DESC"]
                    ],

                    include: [
                        {
                            model: ClassSubject,

                            include: [
                                {
                                    model: ClassGroup
                                },
                                {
                                    model: Subject
                                }
                            ]
                        }
                    ]
                });

            if (!session) {
                return res.status(404).json({
                    message:
                        "No sessions found."
                });
            }

            return res.json(session);

        } catch (error) {

            console.error(
                "Get latest session error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to get latest session."
            });
        }
    }
);


// ============================================================
// GET ALL SESSIONS
// ============================================================

router.get(
    "/",
    authMiddleware,
    async (req, res) => {

        try {

            const sessions =
                await Session.findAll({

                    order: [
                        ["id", "DESC"]
                    ],

                    include: [
                        {
                            model: ClassSubject,

                            include: [
                                {
                                    model: ClassGroup
                                },
                                {
                                    model: Subject
                                }
                            ]
                        }
                    ]
                });

            return res.json(sessions);

        } catch (error) {

            console.error(
                "Get sessions error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to get sessions."
            });
        }
    }
);


// ============================================================
// GET SESSION BY ID
// ============================================================

router.get(
    "/:session_id",
    authMiddleware,
    async (req, res) => {

        try {

            const session =
                await Session.findByPk(
                    req.params.session_id,
                    {
                        include: [
                            {
                                model: ClassSubject,

                                include: [
                                    {
                                        model: ClassGroup
                                    },
                                    {
                                        model: Subject
                                    }
                                ]
                            }
                        ]
                    }
                );

            if (!session) {
                return res.status(404).json({
                    message:
                        "Session not found."
                });
            }

            return res.json(session);

        } catch (error) {

            console.error(
                "Get session error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to get session."
            });
        }
    }
);


module.exports = router;