const express = require("express");
const router = express.Router();
const budgetController = require("../controllers/budgetController");
const { validateBudget } = require("../validators/budgetValidator");
const { authenticate } = require("../middleware/authMiddleware");

router.use(authenticate);

router.post("/", validateBudget, budgetController.createBudget);
router.get("/", budgetController.getBudgets);
router.get("/utilization", budgetController.getBudgetUtilization);
router.put("/:id", validateBudget, budgetController.updateBudget);
router.delete("/:id", budgetController.deleteBudget);

module.exports = router;
