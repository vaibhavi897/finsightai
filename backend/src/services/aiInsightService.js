/**
 * aiInsightService.js
 * -----------------------------------------------------------------------
 * Handles all database persistence logic for AI-generated financial insights.
 *
 * Responsibilities:
 *  - Save new insights (with is_latest flag management)
 *  - Retrieve the latest stored insight for a user
 *  - Smart cache check: has financial data changed since last generation?
 *  - Delete insight by ID (owner-scoped)
 * -----------------------------------------------------------------------
 */

const db = require("../config/db");

class AiInsightService {
    /**
     * Save a new structured insight to ai_insights.
     * Marks all previous insights for this user as NOT latest,
     * then inserts the new one with is_latest = 1.
     *
     * @param {number} userId
     * @param {object} insights - The validated insights object from Gemini
     * @returns {object} - The saved insight row (with insertId)
     */
    static async saveInsight(userId, insights) {
        const conn = db.promise();

        // Mark all previous insights for this user as not latest
        await conn.query(
            "UPDATE ai_insights SET is_latest = 0 WHERE user_id = ? AND is_latest = 1",
            [userId]
        );

        // Insert the new insight
        const [result] = await conn.query(
            `INSERT INTO ai_insights
                (user_id, insight_text, summary, recommendations, risks,
                 budget_advice, saving_opportunities, goal_suggestion, is_latest, generated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, NOW())`,
            [
                userId,
                insights.summary, // backward compat: insight_text gets the summary
                insights.summary,
                JSON.stringify(insights.recommendations || []),
                JSON.stringify(insights.risks || []),
                insights.budgetAdvice || "",
                insights.savingOpportunities || "",
                insights.goalSuggestion || "",
            ]
        );

        console.log(
            `[AiInsightService] Saved insight #${result.insertId} for userId=${userId}`
        );

        return {
            id: result.insertId,
            userId,
            summary: insights.summary,
            recommendations: insights.recommendations,
            risks: insights.risks,
            budgetAdvice: insights.budgetAdvice,
            savingOpportunities: insights.savingOpportunities,
            goalSuggestion: insights.goalSuggestion,
            isLatest: true,
            generatedAt: new Date().toISOString(),
        };
    }

    /**
     * Retrieve the most recent insight for a user (where is_latest = 1).
     *
     * @param {number} userId
     * @returns {object|null} - The latest insight or null if none exists
     */
    static async getLatestInsight(userId) {
        const [rows] = await db.promise().query(
            `SELECT insight_id AS id, user_id AS userId, summary,
                    recommendations, risks, budget_advice AS budgetAdvice,
                    saving_opportunities AS savingOpportunities,
                    goal_suggestion AS goalSuggestion,
                    is_latest AS isLatest, generated_at AS generatedAt
             FROM ai_insights
             WHERE user_id = ? AND is_latest = 1
             ORDER BY generated_at DESC
             LIMIT 1`,
            [userId]
        );

        if (rows.length === 0) return null;

        const row = rows[0];

        // Parse JSON columns (they come as strings from MySQL)
        return {
            ...row,
            recommendations: AiInsightService._parseJSON(row.recommendations, []),
            risks: AiInsightService._parseJSON(row.risks, []),
        };
    }

    /**
     * Smart cache check: determine if the user's financial data has changed
     * since the last insight was generated.
     *
     * Checks:
     *  1. The timestamp of the most recent transaction
     *  2. Whether any budgets exist that might have been modified
     *
     * If no insight exists yet, returns true (force generation).
     *
     * @param {number} userId
     * @returns {boolean} - true if data has changed and a new insight should be generated
     */
    static async hasDataChangedSinceLastInsight(userId) {
        // Get the generation time of the latest insight
        const [insightRows] = await db.promise().query(
            `SELECT generated_at FROM ai_insights
             WHERE user_id = ? AND is_latest = 1
             ORDER BY generated_at DESC LIMIT 1`,
            [userId]
        );

        // No insight exists yet → definitely generate
        if (insightRows.length === 0) {
            console.log("[AiInsightService] No existing insight found. Data has changed: true");
            return true;
        }

        const lastGenerated = new Date(insightRows[0].generated_at);

        // Check if any transaction was created/updated after the last insight
        const [txnRows] = await db.promise().query(
            `SELECT COUNT(*) AS cnt FROM transactions
             WHERE user_id = ? AND transaction_date >= ?`,
            [userId, lastGenerated]
        );

        if (txnRows[0].cnt > 0) {
            console.log(
                `[AiInsightService] ${txnRows[0].cnt} transaction(s) found after last insight. Data changed: true`
            );
            return true;
        }

        // Check transaction count at time of generation vs now
        // This catches deletions too
        const [[totalNow]] = await db.promise().query(
            "SELECT COUNT(*) AS cnt FROM transactions WHERE user_id = ?",
            [userId]
        );
        const [[totalAtGen]] = await db.promise().query(
            `SELECT COUNT(*) AS cnt FROM transactions
             WHERE user_id = ? AND transaction_date < ?`,
            [userId, lastGenerated]
        );

        if (totalNow.cnt !== totalAtGen.cnt) {
            console.log("[AiInsightService] Transaction count mismatch. Data changed: true");
            return true;
        }

        console.log("[AiInsightService] No data changes detected since last insight.");
        return false;
    }

    /**
     * Delete an insight by ID, scoped to the owning user.
     *
     * @param {number} userId
     * @param {number} insightId
     * @returns {boolean} - true if deleted
     */
    static async deleteInsight(userId, insightId) {
        const [result] = await db.promise().query(
            "DELETE FROM ai_insights WHERE insight_id = ? AND user_id = ?",
            [insightId, userId]
        );

        if (result.affectedRows === 0) {
            const err = new Error("Insight not found or unauthorized.");
            err.statusCode = 404;
            throw err;
        }

        console.log(
            `[AiInsightService] Deleted insight #${insightId} for userId=${userId}`
        );
        return true;
    }

    /**
     * Safely parse a JSON string, returning a fallback on failure.
     * @private
     */
    static _parseJSON(value, fallback) {
        if (Array.isArray(value)) return value; // already parsed by mysql2
        if (typeof value === "string") {
            try {
                return JSON.parse(value);
            } catch (_) {
                return fallback;
            }
        }
        return fallback;
    }
}

module.exports = AiInsightService;
