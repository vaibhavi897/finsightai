const { errorResponse } = require("../utils/responseFormatter");

const validateTransaction = (req, res, next) => {
    const amount = req.body.amount;
    const type = req.body.type || req.body.transaction_type;
    const category_id = req.body.category_id;
    const category = req.body.category;
    const date = req.body.date || req.body.transaction_date;

    if (!amount || isNaN(amount) || amount <= 0) {
        return errorResponse(res, "Valid amount is required.", 400);
    }
    if (!type || !["income", "expense", "investment"].includes(type.toLowerCase())) {
        return errorResponse(res, "Type must be income, expense, or investment.", 400);
    }
    // Accept either category_id (number) or category (text name)
    if (!category_id && !category) {
        return errorResponse(res, "Category is required.", 400);
    }
    if (!date || isNaN(Date.parse(date))) {
        return errorResponse(res, "Valid date is required (YYYY-MM-DD).", 400);
    }
    next();
};

module.exports = { validateTransaction };
