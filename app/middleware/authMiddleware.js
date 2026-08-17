const jwt = require("jsonwebtoken");

const {
    SECRET_KEY
} = require("../utils/auth");


function authMiddleware(req, res, next) {

    const authHeader =
        req.headers.authorization;


    if (!authHeader) {

        return res.status(401).json({
            message: "Authentication required."
        });

    }


    const parts =
        authHeader.split(" ");


    if (
        parts.length !== 2 ||
        parts[0] !== "Bearer"
    ) {

        return res.status(401).json({
            message: "Invalid authorization header."
        });

    }


    const token =
        parts[1];


    try {

        const decoded =
            jwt.verify(
                token,
                SECRET_KEY,
                {
                    algorithms: ["HS256"]
                }
            );


        req.teacher = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired token."
        });

    }

}


module.exports = authMiddleware;