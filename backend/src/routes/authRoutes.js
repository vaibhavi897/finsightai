const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { validateRegister, validateLogin } = require("../validators/authValidator");
const { authenticate } = require("../middleware/authMiddleware");

router.post("/register", validateRegister, authController.register);
router.post("/login", validateLogin, authController.login);
router.post("/logout", authenticate, authController.logout);

module.exports = router;