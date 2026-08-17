const express = require("express");
const cors = require("cors");
const subjectRouter =
    require("./app/routes/subjects");
const authRouter =
    require("./app/routes/auth");
const classSubjectRouter =
    require("./app/routes/class_subjects");
const studentRouter =
    require("./app/routes/students");
const reportsRouter =
    require("./app/routes/reports");
const sessionRouter =
    require("./app/routes/sessions");
const attendanceRouter =
    require("./app/routes/attendance");
const classGroupRouter =
    require("./app/routes/class_groups");

const {
    connectDatabase,
    createTables
} = require("./database/db");

const authMiddleware =
    require("./app/middleware/authMiddleware");


const app = express();

const PORT = 8000;


// ============================================================
// MIDDLEWARE
// ============================================================

// CORS
app.use(
    cors({
        origin: [
            "http://localhost:5173",
            "http://localhost:5174"
        ],
        credentials: true
    })
);


// JSON BODY PARSER
app.use(express.json());


// URL ENCODED BODY PARSER
app.use(
    express.urlencoded({
        extended: true
    })
);


// ============================================================
// ROUTES
// ============================================================

app.use(
    "/auth",
    authRouter
);

app.use(
    "/students",
    studentRouter
);

app.use(
    "/sessions",
    sessionRouter
);

app.use(
    "/class-groups",
    classGroupRouter
);

app.use(
    "/class-subjects",
    classSubjectRouter
);


app.use(
    "/subjects",
    subjectRouter
);

app.use(
    "/attendance",
    attendanceRouter
);

app.use(
    "/reports",
    reportsRouter
);



// ============================================================
// HOME
// ============================================================

app.get("/", (req, res) => {

    res.json({
        message:
            "Welcome to ClassVision AI 🚀"
    });

});


// ============================================================
// TEST PROTECTED ROUTE
// ============================================================

app.get(
    "/protected-test",
    authMiddleware,
    (req, res) => {

        res.json({

            message:
                "Authentication successful! 🔐",

            teacher:
                req.teacher

        });

    }
);


// ============================================================
// START SERVER
// ============================================================

async function startServer() {

    try {

        await connectDatabase();

        await createTables();

        app.listen(
            PORT,
            "127.0.0.1",
            () => {

                console.log(
                    `ClassVision AI server running on http://127.0.0.1:${PORT}`
                );

            }
        );

    } catch (error) {

        console.error(
            "Failed to start server.",
            error
        );

        process.exit(1);

    }

}


startServer();