import cv2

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
# OPEN CAMERA
# ============================================================

cap = cv2.VideoCapture(
    0,
    cv2.CAP_DSHOW
)


if not cap.isOpened():

    print(
        "Could not open camera."
    )

    exit()


print(
    "ClassVision AI - Live Recognition"
)

print(
    "Press Q to quit."
)


# ============================================================
# LIVE LOOP
# ============================================================

while True:

    ret, frame = cap.read()


    if not ret:

        print(
            "Failed to capture frame."
        )

        break


    # --------------------------------------------------------
    # Detect faces
    # --------------------------------------------------------

    faces = app.get(
        frame
    )


    # --------------------------------------------------------
    # Process each face
    # --------------------------------------------------------

    for face in faces:

        embedding = face.embedding


        result = recognize_face(
            embedding
        )


        # ----------------------------------------------------
        # Bounding box
        # ----------------------------------------------------

        x1, y1, x2, y2 = (
            face.bbox.astype(int)
        )


        # ----------------------------------------------------
        # Recognized
        # ----------------------------------------------------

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


        # ----------------------------------------------------
        # Unknown
        # ----------------------------------------------------

        else:

            color = (
                0,
                0,
                255
            )


            label = "Unknown"


        # ----------------------------------------------------
        # Draw bounding box
        # ----------------------------------------------------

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


    # --------------------------------------------------------
    # Display
    # --------------------------------------------------------

    cv2.imshow(
        "ClassVision Live Recognition",
        frame
    )


    # --------------------------------------------------------
    # Quit
    # --------------------------------------------------------

    if (
        cv2.waitKey(1)
        & 0xFF
        == ord("q")
    ):

        break


# ============================================================
# CLEANUP
# ============================================================

cap.release()

cv2.destroyAllWindows()