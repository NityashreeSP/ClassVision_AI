import { createBrowserRouter } from "react-router-dom";

import Layout from "./components/layout/Layout";

import Login from "./pages/Login/Login";
import ClassSubjects from "./pages/ClassSubjects/ClassSubjects";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import Dashboard from "./pages/Dashboard/Dashboard";
import Students from "./pages/Students/Students";
import ClassGroups from "./pages/ClassGroups/ClassGroups";
import Subjects from "./pages/Subjects/Subjects";
import Sessions from "./pages/Sessions/Sessions";
import Attendance from "./pages/Attendance/Attendance";
import Reports from "./pages/Reports/Reports";


const router = createBrowserRouter([

    // ========================================================
    // LOGIN
    // ========================================================

    {
        path: "/login",
        element: <Login />
    },


    // ========================================================
    // PROTECTED APPLICATION
    // ========================================================

    {
        element: <ProtectedRoute />,

        children: [

            {
                path: "/",
                element: <Layout />,

                children: [

                    {
                        index: true,
                        element: <Dashboard />
                    },

                    {
                        path: "students",
                        element: <Students />
                    },

                    {
                        path: "class-groups",
                        element: <ClassGroups />
                    },

                    {
                        path: "subjects",
                        element: <Subjects />
                    },
                    {
    path: "class-subjects",
    element: <ClassSubjects />
},

                    {
                        path: "sessions",
                        element: <Sessions />
                    },

                    {
                        path: "attendance",
                        element: <Attendance />
                    },

                    {
                        path: "reports",
                        element: <Reports />
                    }

                ]
            }

        ]
    }

]);


export default router;