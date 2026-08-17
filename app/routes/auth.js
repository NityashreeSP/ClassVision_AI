const express = require("express");

const {
    Teacher
} = require("../../database/models");

const {
    hashPassword,
    verifyPassword,
    createAccessToken
} = require("../utils/auth");


const router = express.Router();


// ============================================================
// REGISTER TEACHER
// ============================================================

router.post(
    "/register",
    async (req, res) => {

        try {

            const {
                username,
                password,
                name
            } = req.body;


            // ------------------------------------------------
            // Validate input
            // ------------------------------------------------

            if (
                !username ||
                !password ||
                !name
            ) {

                return res.status(400).json({

                    message:
                        "Username, password and name are required."

                });

            }


            // ------------------------------------------------
            // Check existing username
            // ------------------------------------------------

            const existingTeacher =
                await Teacher.findOne({

                    where: {
                        username: username.trim()
                    }

                });


            if (existingTeacher) {

                return res.status(400).json({

                    message:
                        "Username already exists."

                });

            }


            // ------------------------------------------------
            // Hash password
            // ------------------------------------------------

            const passwordHash =
                await hashPassword(
                    password
                );


            // ------------------------------------------------
            // Create teacher
            // ------------------------------------------------

            const teacher =
                await Teacher.create({

                    username:
                        username.trim(),

                    name:
                        name.trim(),

                    password_hash:
                        passwordHash

                });


            // ------------------------------------------------
            // Response
            // ------------------------------------------------

            return res.status(201).json({

                message:
                    "Teacher registered successfully.",

                id:
                    teacher.id,

                username:
                    teacher.username,

                name:
                    teacher.name

            });

        } catch (error) {

            console.error(
                "Register teacher error:",
                error
            );

            return res.status(500).json({

                message:
                    "Failed to register teacher."

            });

        }

    }
);


// ============================================================
// LOGIN
// ============================================================

router.post(
    "/login",
    async (req, res) => {

        try {

            const {
                username,
                password
            } = req.body;


            // ------------------------------------------------
            // Validate input
            // ------------------------------------------------

            if (
                !username ||
                !password
            ) {

                return res.status(400).json({

                    message:
                        "Username and password are required."

                });

            }


            // ------------------------------------------------
            // Find teacher
            // ------------------------------------------------

            const teacher =
                await Teacher.findOne({

                    where: {
                        username:
                            username.trim()
                    }

                });


            if (!teacher) {

                return res.status(401).json({

                    message:
                        "Invalid username or password."

                });

            }


            // ------------------------------------------------
            // Verify password
            // ------------------------------------------------

            const validPassword =
                await verifyPassword(

                    password,

                    teacher.password_hash

                );


            if (!validPassword) {

                return res.status(401).json({

                    message:
                        "Invalid username or password."

                });

            }


            // ------------------------------------------------
            // Create JWT
            // ------------------------------------------------

            const accessToken =
                createAccessToken({

                    sub:
                        String(teacher.id),

                    username:
                        teacher.username

                });


            // ------------------------------------------------
            // Response
            // ------------------------------------------------

            return res.json({

                access_token:
                    accessToken,

                token_type:
                    "bearer"

            });

        } catch (error) {

            console.error(
                "Login error:",
                error
            );

            return res.status(500).json({

                message:
                    "Failed to login."

            });

        }

    }
);


module.exports = router;