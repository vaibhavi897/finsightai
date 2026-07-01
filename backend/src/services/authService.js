const bcrypt = require("bcrypt");
const db = require("../config/db");
const { generateToken } = require("../utils/jwt");

class AuthService {
    static async registerUser(name, email, password, user_type = 'student') {
        const [existingUsers] = await db.promise().query("SELECT user_id FROM users WHERE email = ?", [email]);
        if (existingUsers.length > 0) {
            throw new Error("Email already registered");
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await db.promise().query(
            "INSERT INTO users (full_name, email, password_hash, user_type) VALUES (?, ?, ?, ?)",
            [name, email, hashedPassword, user_type]
        );

        const token = generateToken({ id: result.insertId, email, role: user_type });
        return { user: { id: result.insertId, name, email, user_type }, token };
    }

    static async loginUser(email, password) {
        const [users] = await db.promise().query("SELECT * FROM users WHERE email = ?", [email]);
        if (users.length === 0) {
            throw new Error("Invalid credentials");
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            throw new Error("Invalid credentials");
        }

        const token = generateToken({ id: user.user_id, email: user.email, role: user.user_type });
        return { user: { id: user.user_id, name: user.full_name, email: user.email }, token };
    }
}

module.exports = AuthService;