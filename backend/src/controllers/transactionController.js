const TransactionService = require("../services/transactionService");
const { successResponse } = require("../utils/responseFormatter");

exports.createTransaction = async (req, res, next) => {
    try {
        const result = await TransactionService.createTransaction(req.user.id, req.body);
        return successResponse(res, "Transaction created", result, 201);
    } catch (error) {
        next(error);
    }
};

exports.getTransactions = async (req, res, next) => {
    try {
        const result = await TransactionService.getTransactions(req.user.id, req.query);
        return successResponse(res, "Transactions retrieved", result, 200);
    } catch (error) {
        next(error);
    }
};

exports.getTransactionById = async (req, res, next) => {
    try {
        const result = await TransactionService.getTransactionById(req.user.id, req.params.id);
        return successResponse(res, "Transaction retrieved", result, 200);
    } catch (error) {
        next(error);
    }
};

exports.updateTransaction = async (req, res, next) => {
    try {
        const result = await TransactionService.updateTransaction(req.user.id, req.params.id, req.body);
        return successResponse(res, "Transaction updated", result, 200);
    } catch (error) {
        next(error);
    }
};

exports.deleteTransaction = async (req, res, next) => {
    try {
        await TransactionService.deleteTransaction(req.user.id, req.params.id);
        return successResponse(res, "Transaction deleted", {}, 200);
    } catch (error) {
        next(error);
    }
};
