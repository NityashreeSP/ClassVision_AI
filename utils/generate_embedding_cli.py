import sys
import os
import json


# ============================================================
# ADD PROJECT ROOT TO PYTHON PATH
# ============================================================

PROJECT_ROOT = os.path.dirname(
    os.path.dirname(
        os.path.abspath(__file__)
    )
)

sys.path.insert(0, PROJECT_ROOT)


from utils.face_encoder import generate_embedding

# ============================================================
# MAIN
# ============================================================

if __name__ == "__main__":

    if len(sys.argv) != 3:

        print(
            "RESULT:" +
            json.dumps({
                "success": False,
                "message": "Invalid arguments."
            })
        )

        sys.exit(1)


    image_path = sys.argv[1]

    usn = sys.argv[2]


    try:

        embedding_path = generate_embedding(
            image_path,
            usn
        )


        if embedding_path is None:

            print(
                "RESULT:" +
                json.dumps({
                    "success": False,
                    "message": "No face detected."
                })
            )

            sys.exit(0)


        print(
            "RESULT:" +
            json.dumps({
                "success": True,
                "embedding_path": embedding_path
            })
        )

        sys.exit(0)


    except Exception as error:

        print(
            "RESULT:" +
            json.dumps({
                "success": False,
                "message": str(error)
            })
        )

        sys.exit(1)