const express = require("express");
const router = express.Router();
const profileController = require("../controllers/profileController");
const { validateProfileUpdate, validatePasswordChange } = require("../validators/profileValidator");
const { authenticate } = require("../middleware/authMiddleware");

router.use(authenticate);

router.get("/", profileController.getProfile);
router.put("/", validateProfileUpdate, profileController.updateProfile);
router.put("/password", validatePasswordChange, profileController.changePassword);

module.exports = router;
