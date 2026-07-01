const BudgetService = require("../services/budgetService");
const { successResponse } = require("../utils/responseFormatter");

exports.createBudget = async (req, res, next) => {
    try {
        const result = await BudgetService.createBudget(req.user.id, req.body);
        return successResponse(res, "Budget created", result, 201);
    } catch (error) {
        next(error);
    }
};

exports.getBudgets = async (req, res, next) => {
    try {
        const { month, year } = req.query;
        const result = await BudgetService.getBudgets(req.user.id, month, year);
        return successResponse(res, "Budgets retrieved", result, 200);
    } catch (error) {
        next(error);
    }
};

exports.updateBudget = async (req, res, next) => {
    try {
        const result = await BudgetService.updateBudget(req.user.id, req.params.id, req.body);
        return successResponse(res, "Budget updated", result, 200);
    } catch (error) {
        next(error);
    }
};

exports.deleteBudget = async (req, res, next) => {
    try {
        await BudgetService.deleteBudget(req.user.id, req.params.id);
        return successResponse(res, "Budget deleted", {}, 200);
    } catch (error) {
        next(error);
    }
};

exports.getBudgetUtilization = async (req, res, next) => {
    try {
        const now = new Date();
        const month = req.query.month || (now.getMonth() + 1);
        const year = req.query.year || now.getFullYear();
        
        const result = await BudgetService.getBudgetUtilization(req.user.id, month, year);
        return successResponse(res, "Budget utilization retrieved", result, 200);
    } catch (error) {
        next(error);
    }
};
