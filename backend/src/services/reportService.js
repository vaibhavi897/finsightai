const db = require("../config/db");
const AnalyticsService = require("./analyticsService");

class ReportService {
    static async generateMonthlyReport(userId, month, year) {
        const categories = await AnalyticsService.getCategoryWiseSpending(userId, month, year);
        const [[income]] = await db.promise().query("SELECT SUM(amount) as total FROM transactions WHERE user_id = ? AND transaction_type = 'income' AND MONTH(transaction_date) = ? AND YEAR(transaction_date) = ?", [userId, month, year]);
        const [[expense]] = await db.promise().query("SELECT SUM(amount) as total FROM transactions WHERE user_id = ? AND transaction_type = 'expense' AND MONTH(transaction_date) = ? AND YEAR(transaction_date) = ?", [userId, month, year]);
        
        return {
            month,
            year,
            totalIncome: income.total || 0,
            totalExpense: expense.total || 0,
            categoryBreakdown: categories
        };
    }

    static async exportToCsv(userId, month, year) {
        const [rows] = await db.promise().query(
            "SELECT transaction_date as date, transaction_type as type, amount, description FROM transactions WHERE user_id = ? AND MONTH(transaction_date) = ? AND YEAR(transaction_date) = ?",
            [userId, month, year]
        );
        
        let csv = "Date,Type,Amount,Description\n";
        rows.forEach(row => {
            const safeDesc = (row.description || '').replace(/,/g, ';');
            csv += `${row.date},${row.type},${row.amount},${safeDesc}\n`;
        });
        return csv;
    }

    static async exportToPdf(userId, month, year) {
        // PDF generation placeholder
        return "PDF generation logic will go here. You can use libraries like pdfkit.";
    }
}

module.exports = ReportService;
