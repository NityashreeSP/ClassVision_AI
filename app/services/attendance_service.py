from datetime import datetime

from utils.live_recognizer import recognize_from_camera

from database.db import SessionLocal

from database.models import (
    Session,
    Student,
    Attendance,
    ClassSubject,
    ClassGroup
)


def mark_attendance():

    db = SessionLocal()

    try:

        # =====================================================
        # 1. FIND ACTIVE SESSION
        # =====================================================

        active_session = (
            db.query(Session)
            .filter(
                Session.is_active == True
            )
            .first()
        )

        if not active_session:

            return {
                "success": False,
                "message": "No Active Session Found!"
            }


        # =====================================================
        # 2. CHECK CLASS SUBJECT
        # =====================================================

        if not active_session.class_subject_id:

            return {
                "success": False,
                "message": "Active session has no class subject."
            }


        # =====================================================
        # 3. GET CLASS SUBJECT
        # =====================================================

        class_subject = (
            db.query(ClassSubject)
            .filter(
                ClassSubject.id ==
                active_session.class_subject_id
            )
            .first()
        )

        if not class_subject:

            return {
                "success": False,
                "message": "Class subject not found."
            }


        # =====================================================
        # 4. GET CLASS GROUP
        # =====================================================

        class_group = (
            db.query(ClassGroup)
            .filter(
                ClassGroup.id ==
                class_subject.class_group_id
            )
            .first()
        )

        if not class_group:

            return {
                "success": False,
                "message": "Class group not found."
            }


        # =====================================================
        # 5. FACE RECOGNITION
        # =====================================================

        result = recognize_from_camera()

        if not result["recognized"]:

            return {
                "success": False,
                "message": "Unknown Person"
            }


        recognized_usn = result["usn"]

        confidence = result["confidence"]


        # =====================================================
        # 6. FIND STUDENT
        # =====================================================

        student = (
            db.query(Student)
            .filter(
                Student.usn == recognized_usn
            )
            .first()
        )

        if not student:

            return {
                "success": False,
                "message": "Student not found."
            }


        # =====================================================
        # 7. CLASS FILTERING
        # =====================================================

        if student.class_group_id != class_group.id:

            return {
                "success": False,
                "message":
                    "Student does not belong to this class.",

                "student":
                    student.name,

                "usn":
                    student.usn,

                "student_class_group_id":
                    student.class_group_id,

                "session_class_group_id":
                    class_group.id
            }


        # =====================================================
        # 8. DUPLICATE ATTENDANCE CHECK
        # =====================================================

        existing = (
            db.query(Attendance)
            .filter(
                Attendance.student_id ==
                student.id,

                Attendance.session_id ==
                active_session.id
            )
            .first()
        )

        if existing:

            return {
                "success": False,
                "message":
                    "Attendance already marked!",

                "student":
                    student.name,

                "usn":
                    student.usn,

                "status":
                    existing.status
            }


        # =====================================================
        # 9. PRESENT / LATE LOGIC
        # =====================================================

        current_time = datetime.now().time()

        start_time = active_session.start_time


        minutes_now = (
            current_time.hour * 60
            + current_time.minute
        )

        minutes_start = (
            start_time.hour * 60
            + start_time.minute
        )


        grace_minutes = (
            active_session.grace_minutes
            or 0
        )


        if (
            minutes_now
            <=
            minutes_start + grace_minutes
        ):

            status = "Present"

        else:

            status = "Late"


        # =====================================================
        # 10. CREATE ATTENDANCE
        # =====================================================

        attendance = Attendance(

            student_id=student.id,

            session_id=active_session.id,

            status=status,

            attendance_time=current_time,

            confidence=confidence
        )


        db.add(attendance)

        db.commit()

        db.refresh(attendance)


        # =====================================================
        # 11. RETURN SUCCESS RESPONSE
        # =====================================================

        return {

            "success": True,

            "message":
                "Attendance Recorded Successfully!",

            "student":
                student.name,

            "usn":
                student.usn,

            "class_group_id":
                class_group.id,

            "session_id":
                active_session.id,

            "status":
                status,

            "attendance_time":
                str(current_time),

            "confidence":
                confidence
        }


    except Exception as error:

        db.rollback()

        print(
            "Attendance error:",
            error
        )

        return {

            "success": False,

            "message":
                "Failed to record attendance."
        }


    finally:

        db.close()