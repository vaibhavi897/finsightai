const db = require("../config/db");

/**
 * PredictionService
 * -----------------------------------------------------------------
 * Placeholder for the upcoming Machine Learning microservice.
 * The actual implementation will call a Python Flask/FastAPI service
 * trained on the user's historical transaction data (Version 2.0).
 * -----------------------------------------------------------------
 */
class PredictionService {
    static async getFuturePredictions(userId) {
        try {
            // TODO (v2.0): Replace with actual ML microservice call
            // const mlServiceUrl = process.env.ML_SERVICE_URL;
            // const response = await fetch(`${mlServiceUrl}/predict`, {
            //   method: "POST",
            //   headers: { "Content-Type": "application/json" },
            //   body: JSON.stringify({ userId }),
            // });
            // const { predicted_expense } = await response.json();

            const predicted_expense = null; // ML service not yet implemented

            await db.promise().query(
                "INSERT INTO predictions (user_id, predicted_expense, prediction_month, generated_at) VALUES (?, ?, DATE_ADD(LAST_DAY(CURDATE()), INTERVAL 1 DAY), NOW())",
                [userId, predicted_expense]
            );

            return {
                predicted_expense,
                message: "ML prediction module coming in Version 2.0",
            };
        } catch (error) {
            throw new Error("Prediction service is not yet available.");
        }
    }
}

module.exports = PredictionService;
