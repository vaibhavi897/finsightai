const db = require("../config/db");

class TransactionService {
    static async createTransaction(userId, data) {
        const amount = data.amount;
        const type = data.type || data.transaction_type;
        const date = data.date || data.transaction_date;
        let category_id = data.category_id;
        if (data.category && !category_id) {
            const [rows] = await db.promise().query("SELECT category_id FROM categories WHERE category_name = ?", [data.category]);
            if (rows.length > 0) category_id = rows[0].category_id;
            else {
                const [res] = await db.promise().query("INSERT INTO categories (category_name) VALUES (?)", [data.category]);
                category_id = res.insertId;
            }
        }
        category_id = category_id || 1;
        const description = data.description || '';
        
        const [result] = await db.promise().query(
            "INSERT INTO transactions (user_id, category_id, amount, transaction_type, transaction_date, description) VALUES (?, ?, ?, ?, ?, ?)",
            [userId, category_id, amount, type, date, description]
        );
        return { id: result.insertId, transaction_id: result.insertId, ...data };
    }

    static async getTransactions(userId, filters) {
        let query = "SELECT t.transaction_id as id, t.user_id, t.category_id, c.category_name as category, t.amount, t.transaction_type as type, t.transaction_date as date, t.description FROM transactions t LEFT JOIN categories c ON t.category_id = c.category_id WHERE t.user_id = ?";
        const params = [userId];

        if (filters.type) {
            query += " AND t.transaction_type = ?";
            params.push(filters.type);
        }
        if (filters.category_id) {
            query += " AND t.category_id = ?";
            params.push(filters.category_id);
        }
        if (filters.startDate && filters.endDate) {
            query += " AND t.transaction_date BETWEEN ? AND ?";
            params.push(filters.startDate, filters.endDate);
        }
        query += " ORDER BY t.transaction_date DESC";

        const [rows] = await db.promise().query(query, params);
        return rows;
    }

    static async getTransactionById(userId, transactionId) {
        const [rows] = await db.promise().query("SELECT t.transaction_id as id, t.user_id, t.category_id, c.category_name as category, t.amount, t.transaction_type as type, t.transaction_date as date, t.description FROM transactions t LEFT JOIN categories c ON t.category_id = c.category_id WHERE t.transaction_id = ? AND t.user_id = ?", [transactionId, userId]);
        if (rows.length === 0) throw new Error("Transaction not found or unauthorized");
        return rows[0];
    }

    static async updateTransaction(userId, transactionId, data) {
        const amount = data.amount;
        const type = data.type || data.transaction_type;
        const date = data.date || data.transaction_date;
        let category_id = data.category_id;
        if (data.category && !category_id) {
            const [rows] = await db.promise().query("SELECT category_id FROM categories WHERE category_name = ?", [data.category]);
            if (rows.length > 0) category_id = rows[0].category_id;
            else {
                const [res] = await db.promise().query("INSERT INTO categories (category_name) VALUES (?)", [data.category]);
                category_id = res.insertId;
            }
        }
        category_id = category_id || 1;
        const description = data.description || '';

        const [result] = await db.promise().query(
            "UPDATE transactions SET amount = ?, transaction_type = ?, category_id = ?, transaction_date = ?, description = ? WHERE transaction_id = ? AND user_id = ?",
            [amount, type, category_id, date, description, transactionId, userId]
        );
        if (result.affectedRows === 0) throw new Error("Transaction not found or unauthorized");
        return { id: transactionId, transaction_id: transactionId, ...data };
    }

    static async deleteTransaction(userId, transactionId) {
        const [result] = await db.promise().query("DELETE FROM transactions WHERE transaction_id = ? AND user_id = ?", [transactionId, userId]);
        if (result.affectedRows === 0) throw new Error("Transaction not found or unauthorized");
        return true;
    }
}

module.exports = TransactionService;
