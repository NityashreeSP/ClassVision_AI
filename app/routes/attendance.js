const express = require("express");
const { spawn } = require("child_process");

const {
    Attendance,
    Student,
    Session,
    ClassSubject,
    ClassGroup
} = require("../../database/models");

const authMiddleware =
    require("../middleware/authMiddleware");

const router = express.Router();


// ============================================================
// START FACE RECOGNITION ATTENDANCE
// ============================================================

router.post(
    "/start",
    authMiddleware,
    async (req, res) => {

        let pythonProcess = null;

        try {

            // ====================================================
            // FIND ACTIVE SESSION
            // ====================================================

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


            console.log(
                "Active session:",
                session.id
            );


            // ====================================================
            // GET CLASS GROUP
            // ====================================================

            const classSubject =
                session.ClassSubject;


            if (!classSubject) {

                return res.status(400).json({

                    message:
                        "Class subject not found for this session."

                });

            }


            const classGroup =
                classSubject.ClassGroup;


            if (!classGroup) {

                return res.status(400).json({

                    message:
                        "Class group not found for this session."

                });

            }


            console.log(
                "Class group:",
                classGroup.id
            );


            // ====================================================
            // GET STUDENTS IN CLASS
            // ====================================================

            const students =
                await Student.findAll({

                    where: {

                        class_group_id:
                            classGroup.id

                    }

                });


            if (students.length === 0) {

                return res.status(400).json({

                    message:
                        "No students registered in this class."

                });

            }


            // ====================================================
            // ALLOWED USNs
            // ====================================================

            const allowedUSNs =
                students
                    .map(
                        student =>
                            student.usn
                    )
                    .filter(Boolean);


            console.log(
                "Allowed USNs:",
                allowedUSNs
            );


            if (allowedUSNs.length === 0) {

                return res.status(400).json({

                    message:
                        "No valid student USNs found for this class."

                });

            }


            // ====================================================
            // START PYTHON
            // ====================================================

            console.log(
                "Starting Python face recognition..."
            );


            pythonProcess =
                spawn(

                    "python",

                    [
                        "-u",
                        "live_recognition.py",
                        JSON.stringify(
                            allowedUSNs
                        )
                    ],

                    {
                        cwd:
                            process.cwd()
                    }

                );


            let output = "";
            let errorOutput = "";

            let resultHandled = false;


            // ====================================================
            // PYTHON STDOUT
            // ====================================================

            pythonProcess.stdout.on(
                "data",
                (data) => {

                    const text =
                        data.toString();


                    console.log(
                        "PYTHON STDOUT:",
                        text
                    );


                    output += text;

                }
            );


            // ====================================================
            // PYTHON STDERR
            // ====================================================

            pythonProcess.stderr.on(
                "data",
                (data) => {

                    const text =
                        data.toString();


                    console.log(
                        "PYTHON STDERR:",
                        text
                    );


                    errorOutput += text;

                }
            );


            // ====================================================
            // PYTHON ERROR
            // ====================================================

            pythonProcess.on(
                "error",
                (error) => {

                    console.error(
                        "Python process error:",
                        error
                    );

                }
            );


            // ====================================================
            // PROCESS CLOSE
            // ====================================================

            pythonProcess.on(
                "close",
                async (code) => {

                    console.log(
                        "Python process closed.",
                        "Code:",
                        code
                    );


                    console.log(
                        "Complete Python output:",
                        output
                    );


                    // =================================================
                    // PREVENT DOUBLE RESPONSE
                    // =================================================

                    if (resultHandled) {

                        return;

                    }


                    // =================================================
                    // PYTHON PROCESS FAILED
                    // =================================================

                    if (code !== 0) {

                        console.error(
                            "Python error:",
                            errorOutput
                        );


                        resultHandled = true;


                        if (!res.headersSent) {

                            return res.status(500).json({

                                message:
                                    "Face recognition process failed.",

                                error:
                                    errorOutput ||
                                    "Python process exited with an error."

                            });

                        }

                        return;

                    }


                    // =================================================
                    // FIND RESULT
                    // =================================================

                    const marker =
                        "RESULT:";


                    const resultIndex =
                        output.lastIndexOf(
                            marker
                        );


                    if (resultIndex === -1) {

                        console.error(
                            "No RESULT returned by Python."
                        );


                        resultHandled = true;


                        if (!res.headersSent) {

                            return res.status(500).json({

                                message:
                                    "Face recognition returned no result.",

                                python_output:
                                    output

                            });

                        }

                        return;

                    }


                    // =================================================
                    // EXTRACT JSON
                    // =================================================

                    const resultText =
                        output
                            .substring(
                                resultIndex +
                                marker.length
                            )
                            .trim();


                    console.log(
                        "Python RESULT:",
                        resultText
                    );


                    let result;


                    try {

                        result =
                            JSON.parse(
                                resultText
                            );

                    } catch (error) {

                        console.error(
                            "Failed to parse Python RESULT:",
                            resultText
                        );


                        resultHandled = true;


                        if (!res.headersSent) {

                            return res.status(500).json({

                                message:
                                    "Invalid face recognition result.",

                                result:
                                    resultText

                            });

                        }

                        return;

                    }


                    // =================================================
                    // NO FACE RECOGNIZED
                    // =================================================

                    if (
                        !result.recognized ||
                        !result.usn
                    ) {

                        resultHandled = true;


                        if (!res.headersSent) {

                            return res.json({

                                recognized:
                                    false,

                                message:
                                    "No registered face recognized.",

                                confidence:
                                    result.confidence ||
                                    0

                            });

                        }

                        return;

                    }


                    // =================================================
                    // FIND STUDENT
                    // =================================================

                    const student =
                        await Student.findOne({

                            where: {

                                usn:
                                    result.usn,

                                class_group_id:
                                    classGroup.id

                            }

                        });


                    if (!student) {

                        resultHandled = true;


                        if (!res.headersSent) {

                            return res.status(404).json({

                                message:
                                    "Recognized student does not belong to this class.",

                                usn:
                                    result.usn

                            });

                        }

                        return;

                    }


                    console.log(
                        "Recognized student:",
                        student.name,
                        student.usn
                    );


                    // =================================================
                    // CHECK DUPLICATE
                    // =================================================

                    const existing =
                        await Attendance.findOne({

                            where: {

                                student_id:
                                    student.id,

                                session_id:
                                    session.id

                            }

                        });


                    if (existing) {

                        resultHandled = true;


                        if (!res.headersSent) {

                            return res.status(400).json({

                                message:
                                    "Attendance already marked for this student in this session.",

                                student: {

                                    id:
                                        student.id,

                                    usn:
                                        student.usn,

                                    name:
                                        student.name

                                }

                            });

                        }

                        return;

                    }


                    // =================================================
                    // DETERMINE PRESENT / LATE
                    // =================================================

                    const now =
                        new Date();


                    /*
                     * Build session start using:
                     *
                     * session.session_date
                     * +
                     * session.start_time
                     */


                    const sessionDate =
                        String(
                            session.session_date
                        );


                    const startTime =
                        String(
                            session.start_time
                        );


                    const [year, month, day] =
                        sessionDate
                            .split("-")
                            .map(Number);


                    const [
                        hours,
                        minutes,
                        seconds = 0
                    ] =
                        startTime
                            .split(":")
                            .map(Number);


                    const sessionStart =
                        new Date(
                            year,
                            month - 1,
                            day,
                            hours,
                            minutes,
                            seconds,
                            0
                        );


                    const graceMinutes =
                        Number(
                            session.grace_minutes || 0
                        );


                    const graceEnd =
                        new Date(
                            sessionStart.getTime() +
                            (
                                graceMinutes *
                                60 *
                                1000
                            )
                        );


                    let status;


                    if (
                        now <= graceEnd
                    ) {

                        status =
                            "Present";

                    } else {

                        status =
                            "Late";

                    }


                    console.log(
                        "Session start:",
                        sessionStart
                    );

                    console.log(
                        "Grace end:",
                        graceEnd
                    );

                    console.log(
                        "Current time:",
                        now
                    );

                    console.log(
                        "Attendance status:",
                        status
                    );


                    // =================================================
                    // CREATE ATTENDANCE
                    // =================================================

                    const attendance =
                        await Attendance.create({

                            student_id:
                                student.id,

                            session_id:
                                session.id,

                            status:
                                status,

                            attendance_time:
                                now
                                    .toTimeString()
                                    .split(" ")[0],

                            confidence:
                                result.confidence

                        });


                    console.log(
                        "Attendance created:",
                        attendance.id
                    );


                    // =================================================
                    // SEND SUCCESS RESPONSE
                    // =================================================

                    resultHandled = true;


                    if (!res.headersSent) {

                        return res.status(201).json({

                            message:
                                "Attendance marked successfully.",

                            recognized:
                                true,

                            student: {

                                id:
                                    student.id,

                                usn:
                                    student.usn,

                                name:
                                    student.name

                            },

                            session_id:
                                session.id,

                            status:
                                status,

                            confidence:
                                result.confidence,

                            attendance:
                                attendance

                        });

                    }

                }
            );


        } catch (error) {

            console.error(
                "Start attendance error:",
                error
            );


            if (
                pythonProcess &&
                !pythonProcess.killed
            ) {

                try {

                    pythonProcess.kill();

                } catch (killError) {

                    console.error(
                        "Failed to stop Python process:",
                        killError
                    );

                }

            }


            if (!res.headersSent) {

                return res.status(500).json({

                    message:
                        "Failed to start attendance.",

                    error:
                        error.message

                });

            }

        }

    }
);


// ============================================================
// MARK ATTENDANCE MANUALLY
// ============================================================

router.post(
    "/",
    authMiddleware,
    async (req, res) => {

        try {

            const {
                student_id,
                session_id,
                status,
                attendance_time,
                confidence
            } = req.body;


            // ------------------------------------------------
            // VALIDATE
            // ------------------------------------------------

            if (
                !student_id ||
                !session_id ||
                !status
            ) {

                return res.status(400).json({

                    message:
                        "student_id, session_id and status are required."

                });

            }


            // ------------------------------------------------
            // STUDENT
            // ------------------------------------------------

            const student =
                await Student.findByPk(
                    student_id
                );


            if (!student) {

                return res.status(404).json({

                    message:
                        "Student not found."

                });

            }


            // ------------------------------------------------
            // SESSION
            // ------------------------------------------------

            const session =
                await Session.findByPk(
                    session_id
                );


            if (!session) {

                return res.status(404).json({

                    message:
                        "Session not found."

                });

            }


            // ------------------------------------------------
            // DUPLICATE
            // ------------------------------------------------

            const existing =
                await Attendance.findOne({

                    where: {

                        student_id:
                            Number(student_id),

                        session_id:
                            Number(session_id)

                    }

                });


            if (existing) {

                return res.status(400).json({

                    message:
                        "Attendance already marked for this student in this session."

                });

            }


            // ------------------------------------------------
            // CREATE
            // ------------------------------------------------

            const attendance =
                await Attendance.create({

                    student_id:
                        Number(student_id),

                    session_id:
                        Number(session_id),

                    status:
                        status,

                    attendance_time:
                        attendance_time ||
                        null,

                    confidence:
                        confidence ??
                        null

                });


            return res.status(201).json({

                message:
                    "Attendance marked successfully.",

                attendance

            });


        } catch (error) {

            console.error(
                "Mark attendance error:",
                error
            );


            return res.status(500).json({

                message:
                    "Failed to mark attendance.",

                error:
                    error.message

            });

        }

    }
);


// ============================================================
// GET ATTENDANCE FOR SESSION
// ============================================================

router.get(
    "/session/:session_id",
    authMiddleware,
    async (req, res) => {

        try {

            const {
                session_id
            } = req.params;


            const attendance =
                await Attendance.findAll({

                    where: {

                        session_id:
                            Number(session_id)

                    },

                    include: [

                        {
                            model: Student
                        }

                    ],

                    order: [

                        [
                            "id",
                            "ASC"
                        ]

                    ]

                });


            return res.json(

                attendance.map(
                    record => ({

                        id:
                            record.id,

                        student_id:
                            record.student_id,

                        usn:
                            record.Student
                                ? record.Student.usn
                                : null,

                        student_name:
                            record.Student
                                ? record.Student.name
                                : null,

                        session_id:
                            record.session_id,

                        status:
                            record.status,

                        attendance_time:
                            record.attendance_time,

                        confidence:
                            record.confidence

                    })
                )

            );


        } catch (error) {

            console.error(
                "Get session attendance error:",
                error
            );


            return res.status(500).json({

                message:
                    "Failed to get session attendance."

            });

        }

    }
);


// ============================================================
// GET ATTENDANCE FOR STUDENT
// ============================================================

router.get(
    "/student/:student_id",
    authMiddleware,
    async (req, res) => {

        try {

            const {
                student_id
            } = req.params;


            const attendance =
                await Attendance.findAll({

                    where: {

                        student_id:
                            Number(student_id)

                    },

                    include: [

                        {
                            model: Session
                        }

                    ],

                    order: [

                        [
                            "id",
                            "DESC"
                        ]

                    ]

                });


            return res.json(
                attendance
            );


        } catch (error) {

            console.error(
                "Get student attendance error:",
                error
            );


            return res.status(500).json({

                message:
                    "Failed to get student attendance."

            });

        }

    }
);


// ============================================================
// UPDATE ATTENDANCE
// ============================================================

router.put(
    "/:attendance_id",
    authMiddleware,
    async (req, res) => {

        try {

            const {
                attendance_id
            } = req.params;


            const attendance =
                await Attendance.findByPk(
                    attendance_id
                );


            if (!attendance) {

                return res.status(404).json({

                    message:
                        "Attendance record not found."

                });

            }


            const {
                status,
                attendance_time,
                confidence
            } = req.body;


            if (
                status !== undefined
            ) {

                attendance.status =
                    status;

            }


            if (
                attendance_time !== undefined
            ) {

                attendance.attendance_time =
                    attendance_time;

            }


            if (
                confidence !== undefined
            ) {

                attendance.confidence =
                    confidence;

            }


            await attendance.save();


            return res.json({

                message:
                    "Attendance updated successfully.",

                attendance

            });


        } catch (error) {

            console.error(
                "Update attendance error:",
                error
            );


            return res.status(500).json({

                message:
                    "Failed to update attendance."

            });

        }

    }
);


module.exports = router;