const { verifyToken } = require("../utils/jwt");
const { errorResponse } = require("../utils/responseFormatter");

const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return errorResponse(res, "Access denied. No token provided.", 401);
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token);

    if (!decoded) {
        return errorResponse(res, "Invalid or expired token.", 401);
    }

    req.user = decoded; // { id, role, etc. }
    next();
};

const authorize = (roles = []) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return errorResponse(res, "Forbidden. Insufficient permissions.", 403);
        }
        next();
    };
};

module.exports = { authenticate, authorize };
