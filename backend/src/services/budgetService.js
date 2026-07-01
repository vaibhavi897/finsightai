const db = require("../config/db");

class BudgetService {
    static async createBudget(userId, data) {
        const { category_id, amount, month, year } = data;
        const dateStr = `${year}-${String(month).padStart(2, '0')}-01`;
        const [existing] = await db.promise().query(
            "SELECT budget_id FROM budgets WHERE user_id = ? AND category_id = ? AND month = ?",
            [userId, category_id, dateStr]
        );
        if (existing.length > 0) throw new Error("Budget for this category and month already exists");

        const [result] = await db.promise().query(
            "INSERT INTO budgets (user_id, category_id, budget_amount, month) VALUES (?, ?, ?, ?)",
            [userId, category_id, amount, dateStr]
        );
        return { id: result.insertId, ...data };
    }

    static async getBudgets(userId, month, year) {
        let query = "SELECT b.budget_id as id, b.user_id, b.category_id, b.budget_amount as amount, MONTH(b.month) as month, YEAR(b.month) as year, c.category_name FROM budgets b LEFT JOIN categories c ON b.category_id = c.category_id WHERE b.user_id = ?";
        const params = [userId];

        if (month && year) {
            const dateStr = `${year}-${String(month).padStart(2, '0')}-01`;
            query += " AND b.month = ?";
            params.push(dateStr);
        }

        const [rows] = await db.promise().query(query, params);
        return rows;
    }

    static async updateBudget(userId, budgetId, data) {
        const { amount } = data;
        const [result] = await db.promise().query(
            "UPDATE budgets SET budget_amount = ? WHERE budget_id = ? AND user_id = ?",
            [amount, budgetId, userId]
        );
        if (result.affectedRows === 0) throw new Error("Budget not found or unauthorized");
        return { id: budgetId, amount };
    }

    static async deleteBudget(userId, budgetId) {
        const [result] = await db.promise().query("DELETE FROM budgets WHERE budget_id = ? AND user_id = ?", [budgetId, userId]);
        if (result.affectedRows === 0) throw new Error("Budget not found or unauthorized");
        return true;
    }

    static async getBudgetUtilization(userId, month, year) {
        const dateStr = `${year}-${String(month).padStart(2, '0')}-01`;
        const query = `
            SELECT b.budget_id as budget_id, b.category_id, c.category_name, b.budget_amount as budget_amount, 
                   IFNULL(SUM(t.amount), 0) as spent_amount
            FROM budgets b
            LEFT JOIN categories c ON b.category_id = c.category_id
            LEFT JOIN transactions t ON t.category_id = b.category_id 
                AND t.user_id = b.user_id 
                AND t.transaction_type = 'expense' 
                AND MONTH(t.transaction_date) = MONTH(b.month) 
                AND YEAR(t.transaction_date) = YEAR(b.month)
            WHERE b.user_id = ? AND b.month = ?
            GROUP BY b.budget_id
        `;
        const [rows] = await db.promise().query(query, [userId, dateStr]);
        
        return rows.map(row => ({
            ...row,
            utilization_percentage: row.budget_amount > 0 ? (row.spent_amount / row.budget_amount) * 100 : 0,
            status: row.spent_amount > row.budget_amount ? 'Exceeded' : 'Under Budget'
        }));
    }
}

module.exports = BudgetService;
