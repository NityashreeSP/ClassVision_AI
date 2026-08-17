import cv2
import os


def capture_image(usn):
    """
    Captures a single image from the webcam and saves it as:
    dataset/<USN>/profile.jpg
    """

    # Create student's folder if it doesn't exist
    student_folder = os.path.join("dataset", usn)
    os.makedirs(student_folder, exist_ok=True)

    image_path = os.path.join(student_folder, "profile.jpg")

    cap = cv2.VideoCapture(0)

    if not cap.isOpened():
        print("Error: Cannot access webcam.")
        return None

    print("\nPress SPACE to capture the image.")
    print("Press ESC to cancel.\n")

    while True:
        ret, frame = cap.read()

        if not ret:
            print("Failed to capture frame.")
            break

        cv2.imshow("Student Registration", frame)

        key = cv2.waitKey(1)

        # SPACE -> Capture
        if key == 32:
            cv2.imwrite(image_path, frame)
            print(f"Image saved at: {image_path}")
            break

        # ESC -> Cancel
        elif key == 27:
            print("Capture cancelled.")
            image_path = None
            break

    cap.release()
    cv2.destroyAllWindows()

    return image_path