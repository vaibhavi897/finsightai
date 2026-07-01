const HealthService = require("../services/healthService");
const { successResponse } = require("../utils/responseFormatter");

exports.getFinancialHealth = async (req, res, next) => {
    try {
        const result = await HealthService.calculateHealthScore(req.user.id);
        return successResponse(res, "Financial health score generated", result, 200);
    } catch (error) {
        next(error);
    }
};
