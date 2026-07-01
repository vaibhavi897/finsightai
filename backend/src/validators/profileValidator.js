const { errorResponse } = require("../utils/responseFormatter");

const validateProfileUpdate = (req, res, next) => {
    const { name } = req.body;
    if (!name || name.trim() === "") {
        return errorResponse(res, "Name is required.", 400);
    }
    next();
};

const validatePasswordChange = (req, res, next) => {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
        return errorResponse(res, "Old and new passwords are required.", 400);
    }
    if (newPassword.length < 6) {
        return errorResponse(res, "New password must be at least 6 characters.", 400);
    }
    next();
};

module.exports = { validateProfileUpdate, validatePasswordChange };
