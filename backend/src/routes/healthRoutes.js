const express = require("express");
const router = express.Router();
const healthController = require("../controllers/healthController");
const { authenticate } = require("../middleware/authMiddleware");

router.use(authenticate);

router.get("/score", healthController.getFinancialHealth);

module.exports = router;
