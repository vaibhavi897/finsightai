const express = require("express");
const router = express.Router();
const transactionController = require("../controllers/transactionController");
const { validateTransaction } = require("../validators/transactionValidator");
const { authenticate } = require("../middleware/authMiddleware");

router.use(authenticate); // Protect all transaction routes

router.post("/", validateTransaction, transactionController.createTransaction);
router.get("/", transactionController.getTransactions);
router.get("/:id", transactionController.getTransactionById);
router.put("/:id", validateTransaction, transactionController.updateTransaction);
router.delete("/:id", transactionController.deleteTransaction);

module.exports = router;
