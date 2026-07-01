const jwt = require("jsonwebtoken");

const getSecret = () => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET environment variable is not set.");
    }
    return process.env.JWT_SECRET;
};

const generateToken = (payload) => {
    return jwt.sign(payload, getSecret(), {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });
};

const verifyToken = (token) => {
    try {
        return jwt.verify(token, getSecret());
    } catch {
        return null;
    }
};

module.exports = { generateToken, verifyToken };