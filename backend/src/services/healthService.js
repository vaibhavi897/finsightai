const db = require("../config/db");
const AnalyticsService = require("./analyticsService");

class HealthService {
    static async calculateHealthScore(userId) {
        const date = new Date();
        const currentMonth = date.getMonth() + 1;
        const currentYear = date.getFullYear();

        const summary = await AnalyticsService.getDashboardSummary(userId);
        
        let score = 50; // Base score
        let category = "Average";

        // Savings Rate Factor (Up to 30 points)
        if (summary.savingsRate >= 20) score += 30;
        else if (summary.savingsRate >= 10) score += 15;
        else if (summary.savingsRate < 0) score -= 20;

        // Budget Adherence Factor (Up to 20 points)
        const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`;
        const [[budgetRow]] = await db.promise().query(
            "SELECT SUM(budget_amount) as total_budget FROM budgets WHERE user_id = ? AND month = ?",
            [userId, dateStr]
        );
        const totalBudget = budgetRow.total_budget || 0;
        
        if (totalBudget > 0) {
            const expenseRatio = (summary.totalExpense / totalBudget) * 100;
            if (expenseRatio <= 80) score += 20;
            else if (expenseRatio <= 100) score += 10;
            else score -= 15;
        }

        // Clamp score between 0 and 100
        score = Math.max(0, Math.min(100, score));

        if (score >= 80) category = "Excellent";
        else if (score >= 60) category = "Good";
        else if (score >= 40) category = "Fair";
        else category = "Poor";

        const [result] = await db.promise().query(
            "INSERT INTO financial_scores (user_id, score_value, score_category, calculated_at) VALUES (?, ?, ?, NOW())",
            [userId, score, category]
        );

        let suggestions = "Keep up the good work!";
        if (score < 50) suggestions = "Try to reduce unnecessary expenses and adhere to your budget.";
        else if (score < 80) suggestions = "You're doing well, but there is room for improvement in savings.";

        return { score, status: category, suggestions, category, id: result.insertId };
    }
}

module.exports = HealthService;
