const PredictionService = require("../services/predictionService");
const { successResponse } = require("../utils/responseFormatter");

exports.getPrediction = async (req, res, next) => {
    try {
        const result = await PredictionService.getFuturePredictions(req.user.id);
        return successResponse(res, "Prediction generated", result, 200);
    } catch (error) {
        next(error);
    }
};
