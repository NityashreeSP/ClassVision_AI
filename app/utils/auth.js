const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


// ============================================================
// JWT CONFIGURATION
// ============================================================

const SECRET_KEY =
    process.env.JWT_SECRET ||
    "change-this-to-a-long-random-secret-key";

const ALGORITHM = "HS256";

const ACCESS_TOKEN_EXPIRE_MINUTES = 60;


// ============================================================
// PASSWORD HASHING
// ============================================================

async function hashPassword(password) {

    return await bcrypt.hash(
        password,
        10
    );

}


// ============================================================
// PASSWORD VERIFICATION
// ============================================================

async function verifyPassword(
    plainPassword,
    hashedPassword
) {

    return await bcrypt.compare(
        plainPassword,
        hashedPassword
    );

}


// ============================================================
// CREATE JWT TOKEN
// ============================================================

function createAccessToken(
    data,
    expiresInMinutes =
        ACCESS_TOKEN_EXPIRE_MINUTES
) {

    return jwt.sign(
        data,
        SECRET_KEY,
        {
            algorithm: ALGORITHM,
            expiresIn:
                `${expiresInMinutes}m`
        }
    );

}


module.exports = {

    hashPassword,

    verifyPassword,

    createAccessToken,

    SECRET_KEY

};