const express = require("express");
const router = express.Router();
const analyticsController = require("../controllers/analyticsController");
const { authenticate } = require("../middleware/authMiddleware");

router.use(authenticate);

router.get("/monthly", analyticsController.getMonthlySpending);
router.get("/category", analyticsController.getCategoryWiseSpending);
router.get("/income-vs-expense", analyticsController.getIncomeVsExpense);
router.get("/dashboard", analyticsController.getDashboardSummary);

module.exports = router;
