const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const {
    Student,
    ClassGroup
} = require("../../database/models");

const authMiddleware =
    require("../middleware/authMiddleware");


const router = express.Router();


// ============================================================
// MULTER CONFIGURATION
// ============================================================

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 10 * 1024 * 1024
    }
});


// ============================================================
// HELPER
// RUN PYTHON FACE EMBEDDING
// ============================================================

function generateEmbedding(
    imagePath,
    usn
) {

    return new Promise(
        (resolve, reject) => {

            const pythonProcess =
                spawn(
                    "python",
                    [
                        "utils/generate_embedding_cli.py",
                        imagePath,
                        usn
                    ],
                    {
                        cwd: process.cwd()
                    }
                );


            let output = "";
            let errorOutput = "";


            pythonProcess.stdout.on(
                "data",
                (data) => {

                    output += data.toString();

                }
            );


            pythonProcess.stderr.on(
                "data",
                (data) => {

                    errorOutput +=
                        data.toString();

                }
            );


            pythonProcess.on(
                "close",
                (code) => {

                    // Find our RESULT line
                    const marker =
                        "RESULT:";

                    const index =
                        output.lastIndexOf(
                            marker
                        );


                    if (index === -1) {

                        console.error(
                            "Python output:",
                            output
                        );

                        console.error(
                            "Python error:",
                            errorOutput
                        );

                        return reject(
                            new Error(
                                "Face embedding process failed."
                            )
                        );

                    }


                    const resultText =
                        output
                            .substring(
                                index + marker.length
                            )
                            .trim();


                    try {

                        const result =
                            JSON.parse(
                                resultText
                            );


                        resolve(result);

                    } catch (error) {

                        console.error(
                            "Invalid Python result:",
                            resultText
                        );

                        reject(error);

                    }

                }
            );

        }
    );

}


// ============================================================
// GET ALL STUDENTS
// ============================================================

router.get(
    "/",
    authMiddleware,
    async (req, res) => {

        try {

            const students =
                await Student.findAll({

                    order: [
                        ["id", "ASC"]
                    ]

                });


            return res.json(
                students
            );

        } catch (error) {

            console.error(
                "Get students error:",
                error
            );

            return res.status(500).json({

                message:
                    "Failed to get students."

            });

        }

    }
);


// ============================================================
// REGISTER STUDENT + FACE
// ============================================================

router.post(
    "/register",
    authMiddleware,
    upload.single("image"),

    async (req, res) => {

        let imagePath = null;
        let embeddingPath = null;


        try {

            console.log("REQ BODY:", req.body);
console.log("REQ FILE:", req.file);

const {
    usn,
    name,
    branch,
    section,
    class_group_id
} = req.body || {};


            // ------------------------------------------------
            // Validate fields
            // ------------------------------------------------

            if (
                !usn ||
                !name ||
                !branch ||
                !section ||
                !class_group_id
            ) {

                return res.status(400).json({

                    message:
                        "All student fields are required."

                });

            }


            // ------------------------------------------------
            // Validate image
            // ------------------------------------------------

            if (!req.file) {

                return res.status(400).json({

                    message:
                        "Student image is required."

                });

            }


            if (
                !req.file.mimetype ||
                !req.file.mimetype.startsWith(
                    "image/"
                )
            ) {

                return res.status(400).json({

                    message:
                        "Please upload a valid image."

                });

            }


            // ------------------------------------------------
            // Clean values
            // ------------------------------------------------

            const cleanUSN =
                usn.trim();

            const cleanName =
                name.trim();

            const cleanBranch =
                branch.trim();

            const cleanSection =
                section.trim();

            const classGroupId =
                Number(class_group_id);


            // ------------------------------------------------
            // Check duplicate USN
            // ------------------------------------------------

            const existingStudent =
                await Student.findOne({

                    where: {
                        usn: cleanUSN
                    }

                });


            if (existingStudent) {

                return res.status(400).json({

                    message:
                        "Student with this USN already exists."

                });

            }


            // ------------------------------------------------
            // Check class group
            // ------------------------------------------------

            const classGroup =
                await ClassGroup.findByPk(
                    classGroupId
                );


            if (!classGroup) {

                return res.status(404).json({

                    message:
                        "Class group not found."

                });

            }


            // ------------------------------------------------
            // Create dataset folder
            // ------------------------------------------------

            const datasetFolder =
                path.join(
                    process.cwd(),
                    "dataset"
                );


            await fs.promises.mkdir(
                datasetFolder,
                {
                    recursive: true
                }
            );


            // ------------------------------------------------
            // Determine extension
            // ------------------------------------------------

            let extension =
                path.extname(
                    req.file.originalname
                ).toLowerCase();


            if (!extension) {

                extension = ".jpg";

            }


            // Only allow common image extensions

            const allowedExtensions = [
                ".jpg",
                ".jpeg",
                ".png",
                ".webp"
            ];


            if (
                !allowedExtensions.includes(
                    extension
                )
            ) {

                extension = ".jpg";

            }


            // ------------------------------------------------
            // Image path
            // ------------------------------------------------

            imagePath =
                path.join(
                    datasetFolder,
                    `${cleanUSN}${extension}`
                );


            // ------------------------------------------------
            // Save image
            // ------------------------------------------------

            await fs.promises.writeFile(
                imagePath,
                req.file.buffer
            );


            // ------------------------------------------------
            // Generate embedding
            // ------------------------------------------------

            const embeddingResult =
                await generateEmbedding(
                    imagePath,
                    cleanUSN
                );


            if (
                !embeddingResult.success
            ) {

                // Remove image because
                // face registration failed

                if (
                    fs.existsSync(
                        imagePath
                    )
                ) {

                    await fs.promises.unlink(
                        imagePath
                    );

                }


                return res.status(400).json({

                    message:
                        "No face detected in the uploaded image."

                });

            }


            embeddingPath =
                embeddingResult.embedding_path;


            // ------------------------------------------------
            // Create student
            // ------------------------------------------------

            const student =
                await Student.create({

                    usn:
                        cleanUSN,

                    name:
                        cleanName,

                    branch:
                        cleanBranch,

                    section:
                        cleanSection,

                    image_path:
                        path.relative(
                            process.cwd(),
                            imagePath
                        ),

                    embedding_path:
                        embeddingPath,

                    class_group_id:
                        classGroupId

                });


            // ------------------------------------------------
            // Response
            // ------------------------------------------------

            return res.status(201).json(
                student
            );


        } catch (error) {

            console.error(
                "Registration error:",
                error
            );


            // ---------------------------------------------
            // Cleanup image
            // ---------------------------------------------

            if (
                imagePath &&
                fs.existsSync(
                    imagePath
                )
            ) {

                try {

                    await fs.promises.unlink(
                        imagePath
                    );

                } catch {}

            }


            // ---------------------------------------------
            // Cleanup embedding
            // ---------------------------------------------

            if (
                embeddingPath &&
                fs.existsSync(
                    embeddingPath
                )
            ) {

                try {

                    await fs.promises.unlink(
                        embeddingPath
                    );

                } catch {}

            }


            return res.status(500).json({

                message:
                    "Student registration failed."

            });

        }

    }
);


// ============================================================
// GET STUDENT BY ID
// ============================================================

router.get(
    "/:student_id",
    authMiddleware,
    async (req, res) => {

        try {

            const student =
                await Student.findByPk(
                    req.params.student_id
                );


            if (!student) {

                return res.status(404).json({

                    message:
                        "Student not found."

                });

            }


            return res.json(
                student
            );

        } catch (error) {

            console.error(
                "Get student error:",
                error
            );

            return res.status(500).json({

                message:
                    "Failed to get student."

            });

        }

    }
);


// ============================================================
// UPDATE STUDENT
// ============================================================

router.put(
    "/:student_id",
    authMiddleware,
    upload.none(),

    async (req, res) => {

        try {

            const {
                usn,
                name,
                branch,
                section,
                class_group_id
            } = req.body;


            const student =
                await Student.findByPk(
                    req.params.student_id
                );


            if (!student) {

                return res.status(404).json({

                    message:
                        "Student not found."

                });

            }


            // ------------------------------------------------
            // Check class group
            // ------------------------------------------------

            const classGroup =
                await ClassGroup.findByPk(
                    Number(class_group_id)
                );


            if (!classGroup) {

                return res.status(404).json({

                    message:
                        "Class group not found."

                });

            }


            // ------------------------------------------------
            // Check duplicate USN
            // ------------------------------------------------

            const existingStudent =
                await Student.findOne({

                    where: {
                        usn: usn.trim()
                    }

                });


            if (
                existingStudent &&
                existingStudent.id !==
                    student.id
            ) {

                return res.status(400).json({

                    message:
                        "Another student already uses this USN."

                });

            }


            // ------------------------------------------------
            // Update
            // ------------------------------------------------

            student.usn =
                usn.trim();

            student.name =
                name.trim();

            student.branch =
                branch.trim();

            student.section =
                section.trim();

            student.class_group_id =
                Number(class_group_id);


            await student.save();


            return res.json(
                student
            );


        } catch (error) {

            console.error(
                "Update student error:",
                error
            );

            return res.status(500).json({

                message:
                    "Failed to update student."

            });

        }

    }
);


// ============================================================
// DELETE STUDENT
// ============================================================

router.delete(
    "/:student_id",
    authMiddleware,
    async (req, res) => {

        try {

            const student =
                await Student.findByPk(
                    req.params.student_id
                );


            if (!student) {

                return res.status(404).json({

                    message:
                        "Student not found."

                });

            }


            // ------------------------------------------------
            // Save paths before deleting
            // ------------------------------------------------

            const imagePath =
                student.image_path;

            const embeddingPath =
                student.embedding_path;


            // ------------------------------------------------
            // Delete database record
            // ------------------------------------------------

            await student.destroy();


            // ------------------------------------------------
            // Delete image
            // ------------------------------------------------

            if (imagePath) {

                const fullImagePath =
                    path.isAbsolute(
                        imagePath
                    )
                        ? imagePath
                        : path.join(
                            process.cwd(),
                            imagePath
                        );


                if (
                    fs.existsSync(
                        fullImagePath
                    )
                ) {

                    await fs.promises.unlink(
                        fullImagePath
                    );

                }

            }


            // ------------------------------------------------
            // Delete embedding
            // ------------------------------------------------

            if (embeddingPath) {

                const fullEmbeddingPath =
                    path.isAbsolute(
                        embeddingPath
                    )
                        ? embeddingPath
                        : path.join(
                            process.cwd(),
                            embeddingPath
                        );


                if (
                    fs.existsSync(
                        fullEmbeddingPath
                    )
                ) {

                    await fs.promises.unlink(
                        fullEmbeddingPath
                    );

                }

            }


            return res.json({

                message:
                    "Student deleted successfully.",

                student_id:
                    Number(
                        req.params.student_id
                    )

            });


        } catch (error) {

            console.error(
                "Delete student error:",
                error
            );

            return res.status(500).json({

                message:
                    "Failed to delete student."

            });

        }

    }
);


module.exports = router;