const express = require("express");

const {
    Subject
} = require("../../database/models");

const authMiddleware =
    require("../middleware/authMiddleware");

const router = express.Router();


// ============================================================
// GET ALL SUBJECTS
// ============================================================

router.get(
    "/",
    authMiddleware,
    async (req, res) => {

        try {

            const subjects =
                await Subject.findAll({
                    order: [["id", "ASC"]]
                });

            return res.json(subjects);

        } catch (error) {

            console.error(
                "Get subjects error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to get subjects."
            });
        }
    }
);


// ============================================================
// GET SUBJECT BY ID
// ============================================================

router.get(
    "/:subject_id",
    authMiddleware,
    async (req, res) => {

        try {

            const subject =
                await Subject.findByPk(
                    req.params.subject_id
                );

            if (!subject) {

                return res.status(404).json({
                    message:
                        "Subject not found."
                });
            }

            return res.json(subject);

        } catch (error) {

            console.error(
                "Get subject error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to get subject."
            });
        }
    }
);


// ============================================================
// CREATE SUBJECT
// ============================================================

router.post(
    "/",
    authMiddleware,
    async (req, res) => {

        try {

            const {
                subject_code,
                subject_name,
                faculty_name
            } = req.body;


            if (
                !subject_code ||
                !subject_name ||
                !faculty_name
            ) {

                return res.status(400).json({
                    message:
                        "subject_code, subject_name and faculty_name are required."
                });
            }


            // Check duplicate subject code

            const existing =
                await Subject.findOne({
                    where: {
                        subject_code:
                            subject_code.trim()
                    }
                });


            if (existing) {

                return res.status(400).json({
                    message:
                        "A subject with this code already exists."
                });
            }


            const subject =
                await Subject.create({

                    subject_code:
                        subject_code.trim(),

                    subject_name:
                        subject_name.trim(),

                    faculty_name:
                        faculty_name.trim()

                });


            return res.status(201).json({

                message:
                    "Subject created successfully.",

                subject

            });

        } catch (error) {

            console.error(
                "Create subject error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to create subject."
            });
        }
    }
);


// ============================================================
// UPDATE SUBJECT
// ============================================================

router.put(
    "/:subject_id",
    authMiddleware,
    async (req, res) => {

        try {

            const subject =
                await Subject.findByPk(
                    req.params.subject_id
                );


            if (!subject) {

                return res.status(404).json({
                    message:
                        "Subject not found."
                });
            }


            const {
                subject_code,
                subject_name,
                faculty_name
            } = req.body;


            if (
                !subject_code ||
                !subject_name ||
                !faculty_name
            ) {

                return res.status(400).json({
                    message:
                        "subject_code, subject_name and faculty_name are required."
                });
            }


            // Check duplicate code

            const duplicate =
                await Subject.findOne({

                    where: {
                        subject_code:
                            subject_code.trim()
                    }

                });


            if (
                duplicate &&
                duplicate.id !== subject.id
            ) {

                return res.status(400).json({
                    message:
                        "Another subject already uses this code."
                });
            }


            subject.subject_code =
                subject_code.trim();

            subject.subject_name =
                subject_name.trim();

            subject.faculty_name =
                faculty_name.trim();


            await subject.save();


            return res.json({

                message:
                    "Subject updated successfully.",

                subject

            });

        } catch (error) {

            console.error(
                "Update subject error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to update subject."
            });
        }
    }
);


// ============================================================
// DELETE SUBJECT
// ============================================================

router.delete(
    "/:subject_id",
    authMiddleware,
    async (req, res) => {

        try {

            const subject =
                await Subject.findByPk(
                    req.params.subject_id
                );


            if (!subject) {

                return res.status(404).json({
                    message:
                        "Subject not found."
                });
            }


            await subject.destroy();


            return res.json({

                message:
                    "Subject deleted successfully.",

                subject_id:
                    Number(req.params.subject_id)

            });

        } catch (error) {

            console.error(
                "Delete subject error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to delete subject."
            });
        }
    }
);


module.exports = router;