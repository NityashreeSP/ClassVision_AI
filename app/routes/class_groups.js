const express = require("express");

const {
    ClassGroup,
    Student,
    ClassSubject
} = require("../../database/models");

const authMiddleware =
    require("../middleware/authMiddleware");

const router = express.Router();


// ============================================================
// GET ALL CLASS GROUPS
// ============================================================

router.get(
    "/",
    authMiddleware,
    async (req, res) => {

        try {

            const groups =
                await ClassGroup.findAll({
                    order: [["id", "ASC"]]
                });

            return res.json(
                groups.map(group => ({
                    id: group.id,
                    branch: group.branch,
                    year_of_study:
                        group.year_of_study,
                    semester:
                        group.semester,
                    section:
                        group.section
                }))
            );

        } catch (error) {

            console.error(
                "Get class groups error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to get class groups."
            });
        }
    }
);


// ============================================================
// CREATE CLASS GROUP
// ============================================================

router.post(
    "/",
    authMiddleware,
    async (req, res) => {

        try {

            let {
                branch,
                year_of_study,
                semester,
                section
            } = req.body;


            branch =
                branch.trim().toUpperCase();

            section =
                section.trim().toUpperCase();


            // Check duplicate

            const existingGroup =
                await ClassGroup.findOne({
                    where: {
                        branch,
                        year_of_study:
                            Number(year_of_study),
                        semester:
                            Number(semester),
                        section
                    }
                });


            if (existingGroup) {

                return res.status(400).json({
                    message:
                        "This class group already exists."
                });
            }


            // Create

            const group =
                await ClassGroup.create({

                    branch,

                    year_of_study:
                        Number(year_of_study),

                    semester:
                        Number(semester),

                    section
                });


            return res.status(201).json({

                id: group.id,

                branch:
                    group.branch,

                year_of_study:
                    group.year_of_study,

                semester:
                    group.semester,

                section:
                    group.section
            });

        } catch (error) {

            console.error(
                "Create class group error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to create class group."
            });
        }
    }
);


// ============================================================
// UPDATE CLASS GROUP
// ============================================================

router.put(
    "/:group_id",
    authMiddleware,
    async (req, res) => {

        try {

            const {
                group_id
            } = req.params;


            let {
                branch,
                year_of_study,
                semester,
                section
            } = req.body;


            const group =
                await ClassGroup.findByPk(
                    group_id
                );


            if (!group) {

                return res.status(404).json({
                    message:
                        "Class group not found."
                });
            }


            branch =
                branch.trim().toUpperCase();

            section =
                section.trim().toUpperCase();


            // Check duplicate

            const duplicate =
                await ClassGroup.findOne({

                    where: {

                        branch,

                        year_of_study:
                            Number(year_of_study),

                        semester:
                            Number(semester),

                        section
                    }
                });


            if (
                duplicate &&
                duplicate.id !== Number(group_id)
            ) {

                return res.status(400).json({
                    message:
                        "Another class group with these details already exists."
                });
            }


            // Update

            group.branch = branch;

            group.year_of_study =
                Number(year_of_study);

            group.semester =
                Number(semester);

            group.section = section;


            await group.save();


            return res.json({

                message:
                    "Class group updated successfully.",

                id:
                    group.id,

                branch:
                    group.branch,

                year_of_study:
                    group.year_of_study,

                semester:
                    group.semester,

                section:
                    group.section
            });

        } catch (error) {

            console.error(
                "Update class group error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to update class group."
            });
        }
    }
);


// ============================================================
// DELETE CLASS GROUP
// ============================================================

router.delete(
    "/:group_id",
    authMiddleware,
    async (req, res) => {

        try {

            const {
                group_id
            } = req.params;


            const group =
                await ClassGroup.findByPk(
                    group_id
                );


            if (!group) {

                return res.status(404).json({
                    message:
                        "Class group not found."
                });
            }


            // Check assigned students

            const studentCount =
                await Student.count({

                    where: {
                        class_group_id:
                            group_id
                    }
                });


            if (studentCount > 0) {

                return res.status(400).json({

                    message:
                        `Cannot delete this class group. ${studentCount} student(s) are assigned to it.`
                });
            }


            // Check assigned subjects

            const classSubjectCount =
                await ClassSubject.count({

                    where: {
                        class_group_id:
                            group_id
                    }
                });


            if (classSubjectCount > 0) {

                return res.status(400).json({

                    message:
                        "Cannot delete this class group because subjects are assigned to it."
                });
            }


            // Delete

            await group.destroy();


            return res.json({

                message:
                    "Class group deleted successfully.",

                id:
                    Number(group_id)
            });

        } catch (error) {

            console.error(
                "Delete class group error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to delete class group."
            });
        }
    }
);


// ============================================================
// ASSIGN STUDENT TO CLASS GROUP
// ============================================================

router.put(
    "/:group_id/students/:student_id",
    authMiddleware,
    async (req, res) => {

        try {

            const {
                group_id,
                student_id
            } = req.params;


            // Find class group

            const group =
                await ClassGroup.findByPk(
                    group_id
                );


            if (!group) {

                return res.status(404).json({
                    message:
                        "Class group not found."
                });
            }


            // Find student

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


            // Assign

            student.class_group_id =
                Number(group_id);


            await student.save();


            return res.json({

                message:
                    "Student assigned successfully.",

                student_id:
                    student.id,

                student:
                    student.name,

                class_group_id:
                    group.id,

                branch:
                    group.branch,

                year_of_study:
                    group.year_of_study,

                semester:
                    group.semester,

                section:
                    group.section
            });

        } catch (error) {

            console.error(
                "Assign student error:",
                error
            );

            return res.status(500).json({
                message:
                    "Failed to assign student."
            });
        }
    }
);


module.exports = router;