const { errorResponse } = require("../utils/responseFormatter");

const validateBudget = (req, res, next) => {
    const { category_id, amount, month, year } = req.body;
    if (!category_id) {
        return errorResponse(res, "Category ID is required.", 400);
    }
    if (!amount || isNaN(amount) || amount <= 0) {
        return errorResponse(res, "Valid amount is required.", 400);
    }
    if (!month || isNaN(month) || month < 1 || month > 12) {
        return errorResponse(res, "Valid month (1-12) is required.", 400);
    }
    if (!year || isNaN(year)) {
        return errorResponse(res, "Valid year is required.", 400);
    }
    next();
};

module.exports = { validateBudget };
