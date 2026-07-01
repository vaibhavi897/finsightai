const express = require("express");
const router = express.Router();
const predictionController = require("../controllers/predictionController");
const { authenticate } = require("../middleware/authMiddleware");

router.use(authenticate);

router.get("/", predictionController.getPrediction);

module.exports = router;
