import cv2
import json
import sys

from insightface.app import FaceAnalysis

from utils.face_matcher import recognize_face


# ============================================================
# LOAD INSIGHTFACE MODEL
# ============================================================

app = FaceAnalysis(
    name="buffalo_l"
)

app.prepare(
    ctx_id=0,
    det_size=(640, 640)
)


# ============================================================
# LIVE FACE RECOGNITION
# ============================================================

def recognize_from_camera(allowed_usns=None):

    """
    Opens the camera and recognizes one student.

    allowed_usns:
        List of students belonging to the active class.

    Example:
        ["ABC", "TEST001"]

    Returns:
        {
            "recognized": True,
            "usn": "ABC",
            "confidence": 0.63
        }
    """

    # --------------------------------------------------------
    # OPEN CAMERA
    # --------------------------------------------------------

    cap = cv2.VideoCapture(
        0,
        cv2.CAP_DSHOW
    )

    cap.set(
        cv2.CAP_PROP_FRAME_WIDTH,
        640
    )

    cap.set(
        cv2.CAP_PROP_FRAME_HEIGHT,
        480
    )


    if not cap.isOpened():

        print(
            "Could not open camera.",
            flush=True
        )

        return {
            "recognized": False,
            "usn": None,
            "confidence": 0.0
        }


    window_name = "ClassVision AI - Attendance"


    cv2.namedWindow(
        window_name
    )


    print(
        "Attendance camera started.",
        flush=True
    )

    print(
        "Press Q or ESC to close.",
        flush=True
    )


    frame_count = 0


    try:

        while True:

            ret, frame = cap.read()


            if not ret:

                print(
                    "Failed to capture frame.",
                    flush=True
                )

                break


            frame_count += 1


            # =================================================
            # PROCESS EVERY SECOND FRAME
            # =================================================

            if frame_count % 2 == 0:

                faces = app.get(
                    frame
                )


                print(
                    f"Faces detected: {len(faces)}",
                    flush=True
                )


                for face in faces:

                    # -----------------------------------------
                    # FACE RECOGNITION
                    # -----------------------------------------

                    result = recognize_face(
                        face.embedding,
                        allowed_usns
                    )


                    print(
                        "Recognition result:",
                        result,
                        flush=True
                    )


                    # -----------------------------------------
                    # BOUNDING BOX
                    # -----------------------------------------

                    x1, y1, x2, y2 = (
                        face.bbox.astype(int)
                    )


                    # =================================================
                    # RECOGNIZED
                    # =================================================

                    if result["recognized"]:

                        color = (
                            0,
                            255,
                            0
                        )


                        label = (
                            f'{result["usn"]} '
                            f'({result["confidence"]:.2f})'
                        )


                        cv2.rectangle(
                            frame,
                            (x1, y1),
                            (x2, y2),
                            color,
                            2
                        )


                        cv2.putText(
                            frame,
                            label,
                            (x1, y1 - 10),
                            cv2.FONT_HERSHEY_SIMPLEX,
                            0.7,
                            color,
                            2
                        )


                        cv2.imshow(
                            window_name,
                            frame
                        )


                        cv2.waitKey(
                            1000
                        )


                        # -----------------------------------------
                        # IMPORTANT
                        # Return recognized student
                        # -----------------------------------------

                        return result


                    # =================================================
                    # UNKNOWN
                    # =================================================

                    else:

                        color = (
                            0,
                            0,
                            255
                        )


                        cv2.rectangle(
                            frame,
                            (x1, y1),
                            (x2, y2),
                            color,
                            2
                        )


                        cv2.putText(
                            frame,
                            "Unknown",
                            (x1, y1 - 10),
                            cv2.FONT_HERSHEY_SIMPLEX,
                            0.7,
                            color,
                            2
                        )


            # =================================================
            # SHOW CAMERA
            # =================================================

            cv2.imshow(
                window_name,
                frame
            )


            # =================================================
            # KEYBOARD
            # =================================================

            key = (
                cv2.waitKey(1)
                & 0xFF
            )


            if (
                key == ord("q")
                or key == 27
            ):

                print(
                    "Camera closed by user.",
                    flush=True
                )

                break


            # =================================================
            # WINDOW X BUTTON
            # =================================================

            try:

                if cv2.getWindowProperty(
                    window_name,
                    cv2.WND_PROP_VISIBLE
                ) < 1:

                    print(
                        "Camera window closed.",
                        flush=True
                    )

                    break


            except cv2.error:

                break


    finally:

        print(
            "Releasing camera...",
            flush=True
        )


        cap.release()

        cv2.destroyAllWindows()


        for _ in range(3):

            cv2.waitKey(1)


        print(
            "Camera released.",
            flush=True
        )


    # =========================================================
    # NO FACE RECOGNIZED
    # =========================================================

    return {

        "recognized": False,

        "usn": None,

        "confidence": 0.0

    }


# ============================================================
# COMMAND LINE MODE
# ============================================================

if __name__ == "__main__":

    allowed_usns = None


    # --------------------------------------------------------
    # Node sends:
    #
    # ["ABC", "TEST001"]
    # --------------------------------------------------------

    if len(sys.argv) > 1:

        try:

            allowed_usns = json.loads(
                sys.argv[1]
            )


            print(
                "Allowed USNs:",
                allowed_usns,
                flush=True
            )


        except Exception as error:

            print(
                "Failed to parse allowed USNs:",
                error,
                flush=True
            )

            sys.exit(1)


    # --------------------------------------------------------
    # START CAMERA
    # --------------------------------------------------------

    result = recognize_from_camera(
        allowed_usns
    )


    # ========================================================
    # VERY IMPORTANT
    #
    # Node searches for exactly:
    #
    # RESULT:
    # ========================================================

    print(
        "RESULT:" + json.dumps(result),
        flush=True
    )