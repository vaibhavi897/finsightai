const db = require("../config/db");
const bcrypt = require("bcrypt");

class ProfileService {
    static async getProfile(userId) {
        const [rows] = await db.promise().query("SELECT user_id as id, full_name as name, email, created_at FROM users WHERE user_id = ?", [userId]);
        if (rows.length === 0) throw new Error("User not found");
        return rows[0];
    }

    static async updateProfile(userId, data) {
        const { name } = data;
        const [result] = await db.promise().query(
            "UPDATE users SET full_name = ? WHERE user_id = ?",
            [name, userId]
        );
        if (result.affectedRows === 0) throw new Error("Update failed");
        return { id: userId, name };
    }

    static async changePassword(userId, oldPassword, newPassword) {
        const [rows] = await db.promise().query("SELECT password_hash FROM users WHERE user_id = ?", [userId]);
        if (rows.length === 0) throw new Error("User not found");

        const isMatch = await bcrypt.compare(oldPassword, rows[0].password_hash);
        if (!isMatch) throw new Error("Incorrect old password");

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await db.promise().query("UPDATE users SET password_hash = ? WHERE user_id = ?", [hashedPassword, userId]);
        return true;
    }
}

module.exports = ProfileService;
