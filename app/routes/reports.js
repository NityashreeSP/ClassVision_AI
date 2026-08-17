const express = require("express");

const {
    Student,
    ClassGroup,
    Session,
    Attendance
} = require("../../database/models");

const authMiddleware =
    require("../middleware/authMiddleware");

const router = express.Router();


// ============================================================
// OVERALL ATTENDANCE REPORT
// ============================================================

router.get(
    "/overview",
    authMiddleware,
    async (req, res) => {

        try {

            const totalStudents =
                await Student.count();

            const totalSessions =
                await Session.count();

            const presentCount =
                await Attendance.count({
                    where: {
                        status: "Present"
                    }
                });

            const lateCount =
                await Attendance.count({
                    where: {
                        status: "Late"
                    }
                });

            const absentCount =
                await Attendance.count({
                    where: {
                        status: "Absent"
                    }
                });


            const totalAttendanceRecords =
                presentCount +
                lateCount +
                absentCount;


            let attendancePercentage = 0;

            if (totalAttendanceRecords > 0) {

                attendancePercentage =
                    (
                        (presentCount + lateCount)
                        /
                        totalAttendanceRecords
                    ) * 100;
            }


            return res.json({

                total_students:
                    totalStudents,

                total_sessions:
                    totalSessions,

                present:
                    presentCount,

                late:
                    lateCount,

                absent:
                    absentCount,

                attendance_percentage:
                    Number(
                        attendancePercentage.toFixed(2)
                    )
            });

        } catch (error) {

            console.error(
                "Get attendance overview error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to get attendance overview."
            });
        }
    }
);


// ============================================================
// STUDENT-WISE ATTENDANCE
// ============================================================

router.get(
    "/students",
    authMiddleware,
    async (req, res) => {

        try {

            const students =
                await Student.findAll({

                    order: [
                        ["name", "ASC"]
                    ]

                });


            const result = [];


            for (const student of students) {

                const records =
                    await Attendance.findAll({

                        where: {
                            student_id:
                                student.id
                        }

                    });


                const present =
                    records.filter(
                        record =>
                            record.status === "Present"
                    ).length;


                const late =
                    records.filter(
                        record =>
                            record.status === "Late"
                    ).length;


                const absent =
                    records.filter(
                        record =>
                            record.status === "Absent"
                    ).length;


                const total =
                    present +
                    late +
                    absent;


                let percentage = 0;


                if (total > 0) {

                    percentage =
                        (
                            (present + late)
                            /
                            total
                        ) * 100;
                }


                result.push({

                    student_id:
                        student.id,

                    name:
                        student.name,

                    usn:
                        student.usn,

                    class_group_id:
                        student.class_group_id,

                    present,

                    late,

                    absent,

                    total,

                    attendance_percentage:
                        Number(
                            percentage.toFixed(2)
                        )
                });
            }


            return res.json(result);

        } catch (error) {

            console.error(
                "Get student reports error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to get student reports."
            });
        }
    }
);


// ============================================================
// CLASS-WISE ATTENDANCE
// ============================================================

router.get(
    "/classes",
    authMiddleware,
    async (req, res) => {

        try {

            const classGroups =
                await ClassGroup.findAll({

                    order: [
                        ["id", "ASC"]
                    ]

                });


            const result = [];


            for (const group of classGroups) {

                const students =
                    await Student.findAll({

                        where: {
                            class_group_id:
                                group.id
                        }

                    });


                const studentIds =
                    students.map(
                        student => student.id
                    );


                let records = [];


                if (studentIds.length > 0) {

                    records =
                        await Attendance.findAll({

                            where: {

                                student_id:
                                    studentIds

                            }

                        });
                }


                const present =
                    records.filter(
                        record =>
                            record.status === "Present"
                    ).length;


                const late =
                    records.filter(
                        record =>
                            record.status === "Late"
                    ).length;


                const absent =
                    records.filter(
                        record =>
                            record.status === "Absent"
                    ).length;


                const total =
                    present +
                    late +
                    absent;


                let percentage = 0;


                if (total > 0) {

                    percentage =
                        (
                            (present + late)
                            /
                            total
                        ) * 100;
                }


                result.push({

                    class_group_id:
                        group.id,

                    branch:
                        group.branch,

                    year_of_study:
                        group.year_of_study,

                    semester:
                        group.semester,

                    section:
                        group.section,

                    student_count:
                        students.length,

                    present,

                    late,

                    absent,

                    attendance_percentage:
                        Number(
                            percentage.toFixed(2)
                        )
                });
            }


            return res.json(result);

        } catch (error) {

            console.error(
                "Get class reports error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to get class reports."
            });
        }
    }
);


// ============================================================
// SESSION-WISE ATTENDANCE
// ============================================================

router.get(
    "/sessions",
    authMiddleware,
    async (req, res) => {

        try {

            const sessions =
                await Session.findAll({

                    order: [
                        ["id", "DESC"]
                    ]

                });


            const result = [];


            for (const session of sessions) {

                const records =
                    await Attendance.findAll({

                        where: {
                            session_id:
                                session.id
                        }

                    });


                const present =
                    records.filter(
                        record =>
                            record.status === "Present"
                    ).length;


                const late =
                    records.filter(
                        record =>
                            record.status === "Late"
                    ).length;


                const absent =
                    records.filter(
                        record =>
                            record.status === "Absent"
                    ).length;


                const total =
                    present +
                    late +
                    absent;


                let percentage = 0;


                if (total > 0) {

                    percentage =
                        (
                            (present + late)
                            /
                            total
                        ) * 100;
                }


                result.push({

                    session_id:
                        session.id,

                    session_date:
                        String(
                            session.session_date
                        ),

                    start_time:
                        String(
                            session.start_time
                        ),

                    end_time:
                        String(
                            session.end_time
                        ),

                    present,

                    late,

                    absent,

                    total,

                    attendance_percentage:
                        Number(
                            percentage.toFixed(2)
                        )
                });
            }


            return res.json(result);

        } catch (error) {

            console.error(
                "Get session reports error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to get session reports."
            });
        }
    }
);


module.exports = router;