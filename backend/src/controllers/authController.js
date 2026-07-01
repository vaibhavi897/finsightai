const AuthService = require("../services/authService");
const { successResponse } = require("../utils/responseFormatter");

exports.register = async (req, res, next) => {
    try {
        const { name, full_name, email, password, user_type } = req.body;
        const userName = full_name || name; // support both field names
        const result = await AuthService.registerUser(userName, email, password, user_type || 'student');
        return successResponse(res, "User registered successfully", result, 201);
    } catch (error) {
        next(error);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const result = await AuthService.loginUser(email, password);
        return successResponse(res, "Login successful", result, 200);
    } catch (error) {
        next(error);
    }
};

exports.logout = async (req, res, next) => {
    try {
        // Client-side should discard the token. Optional backend blacklist implementation can go here.
        return successResponse(res, "Logout successful", {}, 200);
    } catch (error) {
        next(error);
    }
};