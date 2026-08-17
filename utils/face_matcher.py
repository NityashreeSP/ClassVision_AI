import numpy as np

from config import SIMILARITY_THRESHOLD

from utils.embedding_manager import (
    load_embeddings,
    load_embeddings_for_students
)


def cosine_similarity(
    embedding1,
    embedding2
):
    """
    Calculate cosine similarity between two embeddings.
    """

    dot_product = np.dot(
        embedding1,
        embedding2
    )

    norm1 = np.linalg.norm(
        embedding1
    )

    norm2 = np.linalg.norm(
        embedding2
    )

    if norm1 == 0 or norm2 == 0:

        return 0.0

    return dot_product / (
        norm1 * norm2
    )


def recognize_face(
    live_embedding,
    allowed_usns=None
):
    """
    Compare the live embedding with registered students.

    If allowed_usns is provided, only those students
    will be considered.

    Args:
        live_embedding:
            Face embedding from camera.

        allowed_usns:
            List of USNs allowed for this session.

            Example:
            ["U25CS001", "U25CS002"]

            If None, all registered students are used.
    """

    # --------------------------------------------------------
    # Load embeddings
    # --------------------------------------------------------

    if allowed_usns is None:

        embeddings = load_embeddings()

    else:

        embeddings = load_embeddings_for_students(
            allowed_usns
        )


    # --------------------------------------------------------
    # No embeddings available
    # --------------------------------------------------------

    if not embeddings:

        return {
            "recognized": False,
            "usn": None,
            "confidence": 0.0
        }


    # --------------------------------------------------------
    # Find best match
    # --------------------------------------------------------

    best_match = None

    best_score = -1.0


    for usn, stored_embedding in embeddings.items():

        score = cosine_similarity(
            live_embedding,
            stored_embedding
        )

        if score > best_score:

            best_score = score

            best_match = usn


    # --------------------------------------------------------
    # Check threshold
    # --------------------------------------------------------

    if best_score >= SIMILARITY_THRESHOLD:

        return {

            "recognized": True,

            "usn": best_match,

            "confidence":
                round(
                    float(best_score),
                    4
                )
        }


    return {

        "recognized": False,

        "usn": None,

        "confidence":
            round(
                float(best_score),
                4
            )
    }