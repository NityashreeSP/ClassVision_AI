import os
import numpy as np

from config import EMBEDDINGS_FOLDER


def load_embeddings():
    """
    Load all registered face embeddings.

    Returns:
        dict
        {
            "U25CS001": embedding,
            "U25CS002": embedding,
            ...
        }
    """

    embeddings = {}

    if not os.path.exists(EMBEDDINGS_FOLDER):
        return embeddings

    for file in os.listdir(EMBEDDINGS_FOLDER):

        if file.endswith(".npy"):

            usn = os.path.splitext(file)[0]

            embedding_path = os.path.join(
                EMBEDDINGS_FOLDER,
                file
            )

            embedding = np.load(
                embedding_path
            )

            embeddings[usn] = embedding

    return embeddings


def load_embeddings_for_students(student_usns):
    """
    Load embeddings only for the given students.

    Args:
        student_usns:
            List of USNs belonging to the active class.

    Example:
        ["U25CS001", "U25CS002"]

    Returns:
        dict containing only those students' embeddings.
    """

    embeddings = {}

    if not os.path.exists(EMBEDDINGS_FOLDER):
        return embeddings

    for usn in student_usns:

        embedding_path = os.path.join(
            EMBEDDINGS_FOLDER,
            f"{usn}.npy"
        )

        if os.path.exists(embedding_path):

            embedding = np.load(
                embedding_path
            )

            embeddings[usn] = embedding

    return embeddings