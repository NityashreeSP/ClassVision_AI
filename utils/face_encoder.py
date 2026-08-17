import os
import numpy as np

from utils.face_detector import detect_face


def generate_embedding(image_path, usn):
    """
    Generates a face embedding from the student's image
    and saves it as a .npy file.

    Returns:
        embedding_path if successful
        None otherwise
    """

    face = detect_face(image_path)

    if face is None:
        return None

    embedding = face.embedding

    # Create embeddings folder if it doesn't exist
    os.makedirs("embeddings", exist_ok=True)

    embedding_path = os.path.join("embeddings", f"{usn}.npy")

    np.save(embedding_path, embedding)

    print(f"Embedding saved to: {embedding_path}")

    return embedding_path