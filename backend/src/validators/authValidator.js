const { errorResponse } = require("../utils/responseFormatter");

const validateRegister = (req, res, next) => {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
        return errorResponse(res, "Name, email, and password are required.", 400);
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return errorResponse(res, "Invalid email format.", 400);
    }
    if (password.length < 6) {
        return errorResponse(res, "Password must be at least 6 characters.", 400);
    }
    next();
};

const validateLogin = (req, res, next) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return errorResponse(res, "Email and password are required.", 400);
    }
    next();
};

module.exports = { validateRegister, validateLogin };