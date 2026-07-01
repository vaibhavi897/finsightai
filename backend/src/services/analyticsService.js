const db = require("../config/db");

class AnalyticsService {
    static async getMonthlySpending(userId, year) {
        const query = `
            SELECT MONTH(transaction_date) as month, SUM(amount) as total_spent
            FROM transactions
            WHERE user_id = ? AND transaction_type = 'expense' AND YEAR(transaction_date) = ?
            GROUP BY MONTH(transaction_date)
            ORDER BY month ASC
        `;
        const [rows] = await db.promise().query(query, [userId, year]);
        return rows;
    }

    static async getCategoryWiseSpending(userId, month, year) {
        const query = `
            SELECT c.category_name as category, SUM(t.amount) as total
            FROM transactions t
            JOIN categories c ON t.category_id = c.category_id
            WHERE t.user_id = ? AND t.transaction_type = 'expense' AND MONTH(t.transaction_date) = ? AND YEAR(t.transaction_date) = ?
            GROUP BY c.category_name
        `;
        const [rows] = await db.promise().query(query, [userId, month, year]);
        return rows;
    }

    static async getIncomeVsExpense(userId, year) {
        const query = `
            SELECT MONTH(transaction_date) as month, transaction_type as type, SUM(amount) as total
            FROM transactions
            WHERE user_id = ? AND transaction_type IN ('income', 'expense') AND YEAR(transaction_date) = ?
            GROUP BY MONTH(transaction_date), transaction_type
            ORDER BY month ASC
        `;
        const [rows] = await db.promise().query(query, [userId, year]);
        
        // Transform for React charts
        const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        const result = Array.from({ length: 12 }, (_, i) => ({ month: MONTH_NAMES[i], income: 0, expense: 0 }));
        rows.forEach(row => {
            if (row.type === 'income') result[row.month - 1].income = parseFloat(row.total) || 0;
            if (row.type === 'expense') result[row.month - 1].expense = parseFloat(row.total) || 0;
        });
        
        return result;
    }

    static async getDashboardSummary(userId) {
        const date = new Date();
        const currentMonth = date.getMonth() + 1;
        const currentYear = date.getFullYear();

        const [[incomeRow]] = await db.promise().query(
            "SELECT SUM(amount) as total FROM transactions WHERE user_id = ? AND transaction_type = 'income' AND MONTH(transaction_date) = ? AND YEAR(transaction_date) = ?",
            [userId, currentMonth, currentYear]
        );
        const [[expenseRow]] = await db.promise().query(
            "SELECT SUM(amount) as total FROM transactions WHERE user_id = ? AND transaction_type = 'expense' AND MONTH(transaction_date) = ? AND YEAR(transaction_date) = ?",
            [userId, currentMonth, currentYear]
        );

        const totalIncome = parseFloat(incomeRow.total) || 0;
        const totalExpense = parseFloat(expenseRow.total) || 0;
        const savings = totalIncome - totalExpense;

        return {
            totalIncome,
            totalExpense,
            savings,
            savingsRate: totalIncome > 0 ? (savings / totalIncome) * 100 : 0
        };
    }
}

module.exports = AnalyticsService;
