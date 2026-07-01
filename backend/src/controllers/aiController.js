/**
 * aiController.js
 * -----------------------------------------------------------------------
 * Handles all AI-related HTTP endpoints for FinSight AI.
 *
 * Endpoints:
 *  POST /api/ai/generate-insights  — Generate personalised financial advice
 *  POST /api/ai/test               — Verify Gemini connectivity
 *
 * Notes:
 *  - User identity is read from req.user.id (populated by JWT middleware)
 *  - Financial data is always pulled live from MySQL via AnalyticsService
 *  - No mock data is used
 *  - AI responses are NOT persisted to DB in this phase (returned directly)
 * -----------------------------------------------------------------------
 */

const GeminiService = require("../services/geminiService");
const AnalyticsService = require("../services/analyticsService");
const BudgetService = require("../services/budgetService");
const HealthService = require("../services/healthService");
const AiInsightService = require("../services/aiInsightService");
const { successResponse, errorResponse } = require("../utils/responseFormatter");

// ─── POST /api/ai/generate-insights ──────────────────────────────────────────
/**
 * Generates personalised financial insights for the authenticated user.
 *
 * Flow:
 *  1. Read user ID from JWT (req.user.id)
 *  2. Fetch live financial data from existing analytics / budget / health services
 *  3. Assemble a structured financialSummary object
 *  4. Pass summary to GeminiService.generateFinancialInsights()
 *  5. Return structured JSON insights to the client
 */
exports.generateInsights = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const date = new Date();
        const currentMonth = date.getMonth() + 1;
        const currentYear = date.getFullYear();

        console.log(
            `[AIController] generateInsights called for userId=${userId} (${currentMonth}/${currentYear})`
        );

        // ── 1. Dashboard summary (income, expense, savings, savingsRate) ──
        const summary = await AnalyticsService.getDashboardSummary(userId);

        // ── 2. Category-wise spending (top spending categories) ──
        const topCategories = await AnalyticsService.getCategoryWiseSpending(
            userId,
            currentMonth,
            currentYear
        );

        // ── 3. Monthly income vs expense trend (full year) ──
        const monthlyTrend = await AnalyticsService.getIncomeVsExpense(
            userId,
            currentYear
        );

        // ── 4. Budget utilization for current month ──
        let budgetUtilization = [];
        try {
            budgetUtilization = await BudgetService.getBudgetUtilization(
                userId,
                currentMonth,
                currentYear
            );
        } catch (budgetErr) {
            // Budget data is optional — log and continue
            console.warn(
                "[AIController] Could not fetch budget utilization:",
                budgetErr.message
            );
        }

        // ── 5. Financial health score ──
        let financialHealthScore = 50; // default
        try {
            const healthResult = await HealthService.calculateHealthScore(userId);
            financialHealthScore = healthResult.score;
        } catch (healthErr) {
            console.warn(
                "[AIController] Could not fetch health score:",
                healthErr.message
            );
        }

        // ── 6. Assemble financial summary object (NO raw SQL / DB tables) ──
        const financialSummary = {
            income: summary.totalIncome,
            expense: summary.totalExpense,
            savings: summary.savings,
            savingsRate: summary.savingsRate,
            financialHealthScore,
            budgetUtilization,                     // array of { category_name, budget_amount, spent_amount, utilization_percentage, status }
            topCategories,                         // array of { category, total }
            monthlyTrend,                          // array of { month, income, expense }
        };

        console.log("[AIController] Financial summary assembled. Calling GeminiService...");

        // ── 7. Generate insights via Gemini ──
        const insights = await GeminiService.generateFinancialInsights(financialSummary);

        // ── 8. Persist the generated insights to MySQL ──
        const savedInsight = await AiInsightService.saveInsight(userId, insights);

        return successResponse(
            res,
            "Financial insights generated successfully.",
            savedInsight,
            200
        );
    } catch (error) {
        console.error("[AIController] generateInsights error:", error.message);
        next(error);
    }
};

// ─── GET /api/ai/latest-insight ──────────────────────────────────────────────
/**
 * Retrieves the latest stored financial insight for the authenticated user.
 */
exports.getLatestInsight = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const latestInsight = await AiInsightService.getLatestInsight(userId);
        return successResponse(
            res,
            latestInsight ? "Latest financial insight retrieved successfully." : "No financial insights found.",
            latestInsight,
            200
        );
    } catch (error) {
        console.error("[AIController] getLatestInsight error:", error.message);
        next(error);
    }
};

// ─── POST /api/ai/test ────────────────────────────────────────────────────────
/**
 * Verifies that the Gemini integration is functional independently of
 * financial data. Useful for health-checks and debugging.
 *
 * Body: { "message": "Hello Gemini" }
 */
exports.testGemini = async (req, res, next) => {
    try {
        const { message } = req.body;

        if (!message || typeof message !== "string" || message.trim() === "") {
            return errorResponse(
                res,
                "Request body must include a non-empty 'message' string.",
                400
            );
        }

        console.log(
            `[AIController] testGemini called by userId=${req.user.id} with message: "${message}"`
        );

        const result = await GeminiService.testConnection(message.trim());

        return successResponse(
            res,
            "Gemini AI connection test successful.",
            {
                sentMessage: message.trim(),
                geminiReply: result.reply,
                testedAt: new Date().toISOString(),
            },
            200
        );
    } catch (error) {
        console.error("[AIController] testGemini error:", error.message);
        next(error);
    }
};

// ─── Legacy: GET /api/ai/insights (preserved for backward compatibility) ──────
/**
 * @deprecated Use POST /api/ai/generate-insights instead.
 * Kept to avoid breaking existing routes.
 */
exports.getAiInsights = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const date = new Date();
        const currentMonth = date.getMonth() + 1;
        const currentYear = date.getFullYear();

        const summary = await AnalyticsService.getDashboardSummary(userId);
        const topCategories = await AnalyticsService.getCategoryWiseSpending(
            userId,
            currentMonth,
            currentYear
        );
        const monthlyTrend = await AnalyticsService.getIncomeVsExpense(userId, currentYear);

        let budgetUtilization = [];
        try {
            budgetUtilization = await BudgetService.getBudgetUtilization(userId, currentMonth, currentYear);
        } catch (_) {}

        let financialHealthScore = 50;
        try {
            const h = await HealthService.calculateHealthScore(userId);
            financialHealthScore = h.score;
        } catch (_) {}

        const financialSummary = {
            income: summary.totalIncome,
            expense: summary.totalExpense,
            savings: summary.savings,
            savingsRate: summary.savingsRate,
            financialHealthScore,
            budgetUtilization,
            topCategories,
            monthlyTrend,
        };

        const insights = await GeminiService.generateFinancialInsights(financialSummary);

        return successResponse(res, "AI Insights generated", { insights }, 200);
    } catch (error) {
        next(error);
    }
};

// ─── Legacy: POST /api/ai/chat (preserved for backward compatibility) ─────────
exports.chat = async (req, res, next) => {
    try {
        const { prompt } = req.body;
        if (!prompt) return errorResponse(res, "Prompt is required.", 400);

        const result = await GeminiService.testConnection(prompt);
        return successResponse(res, "AI response generated", { response: result.reply }, 200);
    } catch (error) {
        next(error);
    }
};
