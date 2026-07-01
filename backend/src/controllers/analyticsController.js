const AnalyticsService = require("../services/analyticsService");
const { successResponse } = require("../utils/responseFormatter");

exports.getMonthlySpending = async (req, res, next) => {
    try {
        const year = req.query.year || new Date().getFullYear();
        const result = await AnalyticsService.getMonthlySpending(req.user.id, year);
        return successResponse(res, "Monthly spending retrieved", result, 200);
    } catch (error) {
        next(error);
    }
};

exports.getCategoryWiseSpending = async (req, res, next) => {
    try {
        const date = new Date();
        const month = req.query.month || date.getMonth() + 1;
        const year = req.query.year || date.getFullYear();
        const result = await AnalyticsService.getCategoryWiseSpending(req.user.id, month, year);
        return successResponse(res, "Category spending retrieved", result, 200);
    } catch (error) {
        next(error);
    }
};

exports.getIncomeVsExpense = async (req, res, next) => {
    try {
        const year = req.query.year || new Date().getFullYear();
        const result = await AnalyticsService.getIncomeVsExpense(req.user.id, year);
        return successResponse(res, "Income vs Expense retrieved", result, 200);
    } catch (error) {
        next(error);
    }
};

exports.getDashboardSummary = async (req, res, next) => {
    try {
        const result = await AnalyticsService.getDashboardSummary(req.user.id);
        return successResponse(res, "Dashboard summary retrieved", result, 200);
    } catch (error) {
        next(error);
    }
};
