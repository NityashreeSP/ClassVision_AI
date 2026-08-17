const express = require("express");

const {
    ClassSubject,
    ClassGroup,
    Subject
} = require("../../database/models");

const authMiddleware =
    require("../middleware/authMiddleware");

const router = express.Router();


// ============================================================
// GET SUBJECTS ASSIGNED TO A CLASS
// ============================================================

router.get(
    "/class/:class_group_id",
    authMiddleware,
    async (req, res) => {

        try {

            const {
                class_group_id
            } = req.params;


            const records =
                await ClassSubject.findAll({

                    where: {
                        class_group_id:
                            Number(class_group_id)
                    },

                    include: [
                        {
                            model: Subject
                        }
                    ]
                });


            return res.json(

                records.map(record => ({

                    id:
                        record.id,

                    class_group_id:
                        record.class_group_id,

                    subject_id:
                        record.Subject.id,

                    subject_code:
                        record.Subject.subject_code,

                    subject_name:
                        record.Subject.subject_name,

                    faculty_name:
                        record.Subject.faculty_name

                }))

            );

        } catch (error) {

            console.error(
                "Get class subjects error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to get class subjects."
            });
        }
    }
);


// ============================================================
// ASSIGN SUBJECT TO CLASS
// ============================================================

router.post(
    "/",
    authMiddleware,
    async (req, res) => {

        try {

            const {
                class_group_id,
                subject_id
            } = req.body;


            // ------------------------------------------------
            // Check class group
            // ------------------------------------------------

            const classGroup =
                await ClassGroup.findByPk(
                    class_group_id
                );


            if (!classGroup) {

                return res.status(404).json({
                    message:
                        "Class group not found."
                });
            }


            // ------------------------------------------------
            // Check subject
            // ------------------------------------------------

            const subject =
                await Subject.findByPk(
                    subject_id
                );


            if (!subject) {

                return res.status(404).json({
                    message:
                        "Subject not found."
                });
            }


            // ------------------------------------------------
            // Check duplicate
            // ------------------------------------------------

            const existing =
                await ClassSubject.findOne({

                    where: {

                        class_group_id:
                            Number(class_group_id),

                        subject_id:
                            Number(subject_id)
                    }
                });


            if (existing) {

                return res.status(400).json({
                    message:
                        "Subject is already assigned to this class."
                });
            }


            // ------------------------------------------------
            // Create assignment
            // ------------------------------------------------

            const classSubject =
                await ClassSubject.create({

                    class_group_id:
                        Number(class_group_id),

                    subject_id:
                        Number(subject_id)
                });


            return res.status(201).json({

                message:
                    "Subject assigned successfully.",

                id:
                    classSubject.id,

                class_group_id:
                    classSubject.class_group_id,

                subject_id:
                    classSubject.subject_id,

                subject:
                    subject.subject_name

            });

        } catch (error) {

            console.error(
                "Assign subject error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to assign subject."
            });
        }
    }
);


// ============================================================
// REMOVE SUBJECT FROM CLASS
// ============================================================

router.delete(
    "/:class_subject_id",
    authMiddleware,
    async (req, res) => {

        try {

            const {
                class_subject_id
            } = req.params;


            const record =
                await ClassSubject.findByPk(
                    class_subject_id
                );


            if (!record) {

                return res.status(404).json({
                    message:
                        "Class subject assignment not found."
                });
            }


            await record.destroy();


            return res.json({

                message:
                    "Subject removed from class successfully."

            });

        } catch (error) {

            console.error(
                "Remove class subject error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to remove subject from class."
            });
        }
    }
);


module.exports = router;