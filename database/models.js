const {
    DataTypes
} = require("sequelize");

const {
    sequelize
} = require("./db");


// ============================================================
// CLASS GROUP
// ============================================================

const ClassGroup = sequelize.define(
    "ClassGroup",
    {

        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        branch: {
            type: DataTypes.STRING,
            allowNull: false
        },

        year_of_study: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        semester: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        section: {
            type: DataTypes.STRING,
            allowNull: false
        }

    },
    {
        tableName: "class_groups",
        timestamps: false
    }
);


// ============================================================
// STUDENT
// ============================================================

const Student = sequelize.define(
    "Student",
    {

        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        usn: {
            type: DataTypes.STRING,
            unique: true,
            allowNull: false
        },

        name: {
            type: DataTypes.STRING,
            allowNull: false
        },

        branch: {
            type: DataTypes.STRING,
            allowNull: true
        },

        section: {
            type: DataTypes.STRING,
            allowNull: true
        },

        image_path: {
            type: DataTypes.STRING,
            allowNull: false
        },

        embedding_path: {
            type: DataTypes.STRING,
            allowNull: true
        },

        class_group_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        }

    },
    {
        tableName: "students",
        timestamps: false
    }
);


// ============================================================
// SUBJECT
// ============================================================

const Subject = sequelize.define(
    "Subject",
    {

        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        subject_code: {
            type: DataTypes.STRING,
            unique: true,
            allowNull: false
        },

        subject_name: {
            type: DataTypes.STRING,
            allowNull: false
        },

        faculty_name: {
            type: DataTypes.STRING,
            allowNull: false
        }

    },
    {
        tableName: "subjects",
        timestamps: false
    }
);


// ============================================================
// CLASS SUBJECT
// ============================================================

const ClassSubject = sequelize.define(
    "ClassSubject",
    {

        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        class_group_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        subject_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        }

    },
    {
        tableName: "class_subjects",
        timestamps: false,

        indexes: [

            {
                unique: true,

                fields: [
                    "class_group_id",
                    "subject_id"
                ],

                name: "unique_class_subject"
            }

        ]
    }
);


// ============================================================
// TEACHER
// ============================================================

const Teacher = sequelize.define(
    "Teacher",
    {

        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        username: {
            type: DataTypes.STRING,
            unique: true,
            allowNull: false
        },

        password_hash: {
            type: DataTypes.STRING,
            allowNull: false
        },

        name: {
            type: DataTypes.STRING,
            allowNull: false
        }

    },
    {
        tableName: "teachers",
        timestamps: false
    }
);


// ============================================================
// SESSION
// ============================================================

const Session = sequelize.define(
    "Session",
    {

        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        subject_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        class_subject_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },

        session_date: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },

        start_time: {
            type: DataTypes.TIME,
            allowNull: false
        },

        end_time: {
            type: DataTypes.TIME,
            allowNull: false
        },

        grace_minutes: {
            type: DataTypes.INTEGER,
            defaultValue: 10
        },

        is_active: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        }

    },
    {
        tableName: "sessions",
        timestamps: false
    }
);


// ============================================================
// ATTENDANCE
// ============================================================

const Attendance = sequelize.define(
    "Attendance",
    {

        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        student_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },

        session_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },

        status: {
            type: DataTypes.STRING,
            allowNull: true
        },

        attendance_time: {
            type: DataTypes.TIME,
            allowNull: true
        },

        confidence: {
            type: DataTypes.FLOAT,
            allowNull: true
        }

    },
    {
        tableName: "attendance",
        timestamps: false
    }
);


// ============================================================
// RELATIONSHIPS
// ============================================================


// ClassGroup → Students

ClassGroup.hasMany(
    Student,
    {
        foreignKey: "class_group_id"
    }
);

Student.belongsTo(
    ClassGroup,
    {
        foreignKey: "class_group_id"
    }
);


// ClassGroup → ClassSubjects

ClassGroup.hasMany(
    ClassSubject,
    {
        foreignKey: "class_group_id"
    }
);

ClassSubject.belongsTo(
    ClassGroup,
    {
        foreignKey: "class_group_id"
    }
);


// Subject → ClassSubjects

Subject.hasMany(
    ClassSubject,
    {
        foreignKey: "subject_id"
    }
);

ClassSubject.belongsTo(
    Subject,
    {
        foreignKey: "subject_id"
    }
);


// ClassSubject → Sessions

ClassSubject.hasMany(
    Session,
    {
        foreignKey: "class_subject_id"
    }
);

Session.belongsTo(
    ClassSubject,
    {
        foreignKey: "class_subject_id"
    }
);


// Student → Attendance

Student.hasMany(
    Attendance,
    {
        foreignKey: "student_id"
    }
);

Attendance.belongsTo(
    Student,
    {
        foreignKey: "student_id"
    }
);


// Session → Attendance

Session.hasMany(
    Attendance,
    {
        foreignKey: "session_id"
    }
);

Attendance.belongsTo(
    Session,
    {
        foreignKey: "session_id"
    }
);


// ============================================================
// EXPORT
// ============================================================

module.exports = {

    ClassGroup,

    Student,

    Subject,

    ClassSubject,

    Teacher,

    Session,

    Attendance

};