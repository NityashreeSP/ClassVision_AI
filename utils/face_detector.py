import cv2
from insightface.app import FaceAnalysis

# Initialize FaceAnalysis model (loads once)
app = FaceAnalysis(name="buffalo_l")
app.prepare(ctx_id=0, det_size=(640, 640))


def detect_face(image_path):
    """
    Detects and aligns the face from an image.

    Args:
        image_path (str): Path to the student's image.

    Returns:
        face (dict): Face object if detected, else None.
    """

    image = cv2.imread(image_path)

    if image is None:
        print("Error: Unable to read image.")
        return None

    faces = app.get(image)

    if len(faces) == 0:
        print("No face detected.")
        return None

    # Return the largest face
    face = max(
        faces,
        key=lambda f: (f.bbox[2] - f.bbox[0]) * (f.bbox[3] - f.bbox[1])
    )

    return face