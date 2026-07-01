/**
 * geminiService.js
 * -----------------------------------------------------------------------
 * Reusable service for all Google Gemini AI interactions in FinSight AI.
 * All Gemini-related logic is encapsulated here.
 *
 * Responsibilities:
 *  - Initialize the Gemini SDK using GEMINI_API_KEY from environment
 *  - Provide generateFinancialInsights(financialSummary) function
 *  - Provide testConnection(message) function for connectivity checks
 *  - Handle structured JSON extraction / fallback parsing
 *  - Comprehensive error handling (missing key, rate limits, timeouts, etc.)
 *  - Logging of prompt timing and failures (never logs the API key)
 * -----------------------------------------------------------------------
 */

const { GoogleGenerativeAI } = require("@google/generative-ai");

// ─── Constants ────────────────────────────────────────────────────────────────
const MODEL_NAME = "gemini-3.5-flash";
const TIMEOUT_MS = 30000; // 30-second timeout for Gemini requests

// ─── Helper: Initialise Gemini Model ─────────────────────────────────────────
/**
 * Creates and returns a configured Gemini GenerativeModel instance.
 * Throws a clear error if the API key is absent.
 */
function getGeminiModel() {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey.trim() === "") {
        const err = new Error(
            "GEMINI_API_KEY is missing. Please add it to your .env file."
        );
        err.code = "MISSING_API_KEY";
        throw err;
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    return genAI.getGenerativeModel({ model: MODEL_NAME });
}

// ─── Helper: Wrap a Promise with a Timeout ───────────────────────────────────
function withTimeout(promise, ms) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            const err = new Error(
                `Gemini request timed out after ${ms / 1000} seconds.`
            );
            err.code = "GEMINI_TIMEOUT";
            reject(err);
        }, ms);

        promise
            .then((value) => {
                clearTimeout(timer);
                resolve(value);
            })
            .catch((reason) => {
                clearTimeout(timer);
                reject(reason);
            });
    });
}

// ─── Helper: Extract JSON from Gemini Response Text ──────────────────────────
/**
 * Gemini sometimes wraps JSON in markdown code fences (```json ... ```).
 * This function strips fences and parses the JSON.
 * If parsing fails it attempts a best-effort conversion from plain text.
 *
 * @param {string} rawText - The raw string returned by Gemini
 * @returns {object} - Parsed and validated insights object
 */
function extractAndParseJSON(rawText) {
    if (!rawText || typeof rawText !== "string") {
        throw new Error("Gemini returned an empty or non-string response.");
    }

    // Strip markdown code fences if present
    let cleaned = rawText.trim();
    const codeFenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (codeFenceMatch) {
        cleaned = codeFenceMatch[1].trim();
    }

    // Attempt direct JSON parse
    try {
        const parsed = JSON.parse(cleaned);
        return normaliseInsightsShape(parsed);
    } catch (_jsonErr) {
        // JSON parse failed — build a best-effort object from plain text
        console.warn(
            "[GeminiService] JSON parse failed. Falling back to plain-text conversion."
        );
        return buildFallbackInsights(rawText);
    }
}

// ─── Helper: Normalise / Validate Insight Object Shape ───────────────────────
/**
 * Ensures the parsed object has all required fields with sensible defaults.
 */
function normaliseInsightsShape(obj) {
    return {
        summary: typeof obj.summary === "string" ? obj.summary : "No summary available.",
        recommendations: Array.isArray(obj.recommendations)
            ? obj.recommendations.filter((r) => typeof r === "string")
            : [],
        risks: Array.isArray(obj.risks)
            ? obj.risks.filter((r) => typeof r === "string")
            : [],
        budgetAdvice:
            typeof obj.budgetAdvice === "string"
                ? obj.budgetAdvice
                : "No budget advice available.",
        savingOpportunities:
            typeof obj.savingOpportunities === "string"
                ? obj.savingOpportunities
                : (Array.isArray(obj.savingOpportunities)
                      ? obj.savingOpportunities.join(" ")
                      : "No saving opportunities identified."),
        goalSuggestion:
            typeof obj.goalSuggestion === "string"
                ? obj.goalSuggestion
                : "No goal suggestion available.",
    };
}

// ─── Helper: Build Fallback Insights from Plain Text ─────────────────────────
function buildFallbackInsights(rawText) {
    return {
        summary: rawText.substring(0, 500),
        recommendations: [
            "Please review your spending and saving patterns.",
            "Consider setting a monthly budget for each category.",
            "Aim to save at least 20% of your monthly income.",
            "Track your transactions regularly to spot trends.",
            "Consult a certified financial advisor for personalised guidance.",
        ],
        risks: [
            "Could not parse specific risks from AI response.",
            "Manual review recommended.",
        ],
        budgetAdvice:
            "Ensure your expenses do not exceed your monthly income.",
        savingOpportunities:
            "Look for subscriptions or recurring expenses that can be reduced.",
        goalSuggestion:
            "Set a 3-month emergency fund equivalent to 3× your monthly expenses.",
    };
}

// ─── Core: Build Financial Advisor Prompt ─────────────────────────────────────
/**
 * Generates a high-quality, structured prompt for Gemini to act as a
 * Certified Personal Financial Advisor.
 *
 * @param {object} financialSummary - Aggregated financial data
 * @returns {string} - Fully formatted prompt string
 */
function buildFinancialAdvisorPrompt(financialSummary) {
    const {
        income = 0,
        expense = 0,
        savings = 0,
        financialHealthScore = 0,
        budgetUtilization = [],
        topCategories = [],
        monthlyTrend = [],
    } = financialSummary;

    const budgetSummaryText =
        budgetUtilization.length > 0
            ? budgetUtilization
                  .map(
                      (b) =>
                          `  • ${b.category_name}: Budget ₹${Number(b.budget_amount).toFixed(2)}, Spent ₹${Number(b.spent_amount).toFixed(2)} (${Number(b.utilization_percentage).toFixed(1)}% used) — ${b.status}`
                  )
                  .join("\n")
            : "  No budget data available for this month.";

    const topCategoriesText =
        topCategories.length > 0
            ? topCategories
                  .map(
                      (c) =>
                          `  • ${c.category}: ₹${Number(c.total).toFixed(2)}`
                  )
                  .join("\n")
            : "  No category spending data available.";

    const monthlyTrendText =
        monthlyTrend.length > 0
            ? monthlyTrend
                  .filter((m) => m.income > 0 || m.expense > 0)
                  .slice(-6) // last 6 months
                  .map(
                      (m) =>
                          `  • ${m.month}: Income ₹${Number(m.income).toFixed(2)}, Expense ₹${Number(m.expense).toFixed(2)}`
                  )
                  .join("\n")
            : "  No monthly trend data available.";

    const savingsRate =
        income > 0 ? (((income - expense) / income) * 100).toFixed(2) : "0.00";

    return `
You are a Certified Personal Financial Advisor with expertise in personal budgeting, investment planning, and financial risk management.

Analyse the following financial data for a user and provide actionable, professional, and personalised financial advice.

═══════════════════════════════════════
FINANCIAL SNAPSHOT (Current Month)
═══════════════════════════════════════
  Total Income:          ₹${Number(income).toFixed(2)}
  Total Expenses:        ₹${Number(expense).toFixed(2)}
  Net Savings:           ₹${Number(savings).toFixed(2)}
  Savings Rate:          ${savingsRate}%
  Financial Health Score: ${financialHealthScore} / 100

═══════════════════════════════════════
BUDGET UTILIZATION (Current Month)
═══════════════════════════════════════
${budgetSummaryText}

═══════════════════════════════════════
TOP SPENDING CATEGORIES
═══════════════════════════════════════
${topCategoriesText}

═══════════════════════════════════════
MONTHLY INCOME VS EXPENSE TREND (Last 6 Months)
═══════════════════════════════════════
${monthlyTrendText}

═══════════════════════════════════════
YOUR TASK
═══════════════════════════════════════
Based on the above data, generate a comprehensive financial advisory report containing exactly the following sections:

1. **Financial Summary** — A 2–3 sentence professional overview of the user's current financial health.
2. **Top 5 Personalized Recommendations** — Specific, actionable steps the user should take immediately. Avoid generic advice. Reference the actual numbers and categories above.
3. **Spending Risks** — 2–3 specific risks identified from the data (e.g., categories approaching or exceeding budget, low savings rate, irregular income).
4. **Budget Advice** — Concise, practical budget management tip tailored to this user's data.
5. **Saving Opportunities** — Specific areas where the user can cut costs and redirect to savings, based on their top categories.
6. **Goal Suggestion** — One concrete, measurable savings or investment goal suitable for the user's current financial position.

STRICT RESPONSE RULES:
- Return ONLY valid, minified JSON. No markdown. No explanations outside JSON. No code fences.
- Use the exact JSON structure below:

{
  "summary": "<2-3 sentence professional financial summary>",
  "recommendations": [
    "<specific recommendation 1>",
    "<specific recommendation 2>",
    "<specific recommendation 3>",
    "<specific recommendation 4>",
    "<specific recommendation 5>"
  ],
  "risks": [
    "<specific risk 1>",
    "<specific risk 2>",
    "<specific risk 3>"
  ],
  "budgetAdvice": "<concise, tailored budget advice>",
  "savingOpportunities": "<specific saving opportunity based on spending categories>",
  "goalSuggestion": "<one concrete, measurable financial goal>"
}
`.trim();
}

// ─── Exported: generateFinancialInsights ─────────────────────────────────────
/**
 * Main function: generates structured financial insights via Gemini AI.
 *
 * @param {object} financialSummary - Aggregated financial data passed from controller
 * @returns {Promise<object>} - Structured insights object
 */
async function generateFinancialInsights(financialSummary) {
    const startTime = Date.now();
    console.log(
        "[GeminiService] Starting financial insights generation at",
        new Date().toISOString()
    );

    // Validate API key presence early
    const model = getGeminiModel();

    // Build the prompt
    const prompt = buildFinancialAdvisorPrompt(financialSummary);
    console.log(
        `[GeminiService] Prompt built (${prompt.length} chars). Sending to Gemini...`
    );

    try {
        const result = await withTimeout(
            model.generateContent(prompt),
            TIMEOUT_MS
        );

        const rawText = result.response.text();
        const elapsed = Date.now() - startTime;
        console.log(
            `[GeminiService] Gemini response received in ${elapsed}ms.`
        );

        const insights = extractAndParseJSON(rawText);
        console.log("[GeminiService] Insights successfully parsed.");

        return insights;
    } catch (err) {
        const elapsed = Date.now() - startTime;
        console.error(
            `[GeminiService] API failure after ${elapsed}ms — Code: ${err.code || "UNKNOWN"} — ${err.message}`
        );
        handleGeminiError(err);
    }
}

// ─── Exported: testConnection ─────────────────────────────────────────────────
/**
 * Lightweight connectivity test — sends a simple message to Gemini and
 * returns the raw text response. Does NOT use financial data.
 *
 * @param {string} message - A plain-text test message
 * @returns {Promise<object>} - { reply: string }
 */
async function testConnection(message) {
    const startTime = Date.now();
    console.log(
        "[GeminiService] testConnection called at",
        new Date().toISOString()
    );

    const model = getGeminiModel();

    const testPrompt = `You are a helpful assistant. Respond briefly to: "${message}"`;

    try {
        const result = await withTimeout(
            model.generateContent(testPrompt),
            TIMEOUT_MS
        );

        const reply = result.response.text();
        const elapsed = Date.now() - startTime;
        console.log(`[GeminiService] Test response received in ${elapsed}ms.`);

        return { reply: reply.trim() };
    } catch (err) {
        const elapsed = Date.now() - startTime;
        console.error(
            `[GeminiService] testConnection failure after ${elapsed}ms — ${err.message}`
        );
        handleGeminiError(err);
    }
}

// ─── Helper: Classify and Re-throw Gemini Errors ─────────────────────────────
/**
 * Maps raw Gemini/network errors to clean, consistent Error objects
 * with descriptive messages and HTTP-safe codes.
 */
function handleGeminiError(err) {
    // API Key error (already thrown by getGeminiModel)
    if (err.code === "MISSING_API_KEY") throw err;

    // Timeout
    if (err.code === "GEMINI_TIMEOUT") throw err;

    const msg = err.message || "";

    // Rate limit
    if (
        msg.includes("429") ||
        msg.toLowerCase().includes("rate limit") ||
        msg.toLowerCase().includes("quota")
    ) {
        const rateErr = new Error(
            "Gemini AI rate limit exceeded. Please wait a moment and try again."
        );
        rateErr.code = "RATE_LIMIT";
        rateErr.statusCode = 429;
        throw rateErr;
    }

    // Network / connectivity
    if (
        msg.toLowerCase().includes("network") ||
        msg.toLowerCase().includes("enotfound") ||
        msg.toLowerCase().includes("econnrefused") ||
        msg.toLowerCase().includes("fetch")
    ) {
        const netErr = new Error(
            "Network error while connecting to Gemini API. Check your internet connection."
        );
        netErr.code = "NETWORK_ERROR";
        netErr.statusCode = 503;
        throw netErr;
    }

    // Invalid API key
    if (
        msg.includes("400") ||
        msg.includes("401") ||
        msg.includes("403") ||
        msg.toLowerCase().includes("api key") ||
        msg.toLowerCase().includes("invalid")
    ) {
        const authErr = new Error(
            "Invalid or unauthorized Gemini API key. Please check GEMINI_API_KEY in your .env file."
        );
        authErr.code = "INVALID_API_KEY";
        authErr.statusCode = 401;
        throw authErr;
    }

    // Generic fallback
    const genericErr = new Error(
        `Gemini API error: ${msg || "Unknown error occurred."}`
    );
    genericErr.code = "GEMINI_ERROR";
    genericErr.statusCode = 500;
    throw genericErr;
}

// ─── Exports ──────────────────────────────────────────────────────────────────
module.exports = {
    generateFinancialInsights,
    testConnection,
};
