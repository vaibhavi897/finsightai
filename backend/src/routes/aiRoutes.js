/**
 * aiRoutes.js
 * -----------------------------------------------------------------------
 * Routes for all AI-related endpoints in FinSight AI.
 *
 * Base path: /api/ai  (registered in app.js)
 * All routes require a valid JWT (authenticate middleware).
 *
 * Routes:
 *  POST /api/ai/generate-insights  — Generate personalised financial insights
 *  POST /api/ai/test               — Verify Gemini connectivity
 *
 *  GET  /api/ai/insights           — (Legacy) Kept for backward compatibility
 *  POST /api/ai/chat               — (Legacy) Kept for backward compatibility
 * -----------------------------------------------------------------------
 */

const express = require("express");
const router = express.Router();
const aiController = require("../controllers/aiController");
const { authenticate } = require("../middleware/authMiddleware");

// All AI routes require authentication
router.use(authenticate);

// ─── New Endpoints ────────────────────────────────────────────────────────────

/**
 * POST /api/ai/generate-insights
 * Generates structured financial insights for the authenticated user
 * using live MySQL data passed through Google Gemini AI.
 *
 * Headers: Authorization: Bearer <JWT>
 * Body: {} (no body required — data fetched from DB using JWT user ID)
 * Response: { success, message, data: { insights, generatedAt, dataSource } }
 */
router.post("/generate-insights", aiController.generateInsights);

/**
 * GET /api/ai/latest-insight
 * Retrieves the latest generated financial insight for the authenticated user.
 *
 * Headers: Authorization: Bearer <JWT>
 * Response: { success, message, data: { id, userId, summary, recommendations, risks, budgetAdvice, savingOpportunities, goalSuggestion, isLatest, generatedAt } }
 */
router.get("/latest-insight", aiController.getLatestInsight);

/**
 * POST /api/ai/test
 * Verifies Gemini AI integration independently of financial data.
 *
 * Headers: Authorization: Bearer <JWT>
 * Body: { "message": "Hello Gemini" }
 * Response: { success, message, data: { sentMessage, geminiReply, testedAt } }
 */
router.post("/test", aiController.testGemini);

// ─── Legacy Endpoints (Backward Compatible) ───────────────────────────────────

/**
 * GET /api/ai/insights
 * @deprecated Use POST /api/ai/generate-insights instead.
 */
router.get("/insights", aiController.getAiInsights);

/**
 * POST /api/ai/chat
 * @deprecated Use POST /api/ai/test for simple connectivity checks.
 */
router.post("/chat", aiController.chat);

module.exports = router;
