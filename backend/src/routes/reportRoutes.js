const express = require("express");
const router = express.Router();
const reportController = require("../controllers/reportController");
const { authenticate } = require("../middleware/authMiddleware");

router.use(authenticate);

router.get("/monthly", reportController.getMonthlyReport);
router.get("/export/csv", reportController.exportCsv);
router.get("/export/pdf", reportController.exportPdf);

module.exports = router;
