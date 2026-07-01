const ProfileService = require("../services/profileService");
const { successResponse } = require("../utils/responseFormatter");

exports.getProfile = async (req, res, next) => {
    try {
        const result = await ProfileService.getProfile(req.user.id);
        return successResponse(res, "Profile retrieved", result, 200);
    } catch (error) {
        next(error);
    }
};

exports.updateProfile = async (req, res, next) => {
    try {
        const result = await ProfileService.updateProfile(req.user.id, req.body);
        return successResponse(res, "Profile updated", result, 200);
    } catch (error) {
        next(error);
    }
};

exports.changePassword = async (req, res, next) => {
    try {
        const { oldPassword, newPassword } = req.body;
        await ProfileService.changePassword(req.user.id, oldPassword, newPassword);
        return successResponse(res, "Password changed successfully", {}, 200);
    } catch (error) {
        next(error);
    }
};
