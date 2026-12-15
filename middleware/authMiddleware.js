const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            success: false,
            message: "Access Denied. Token Missing."
        });
    }

    if (!authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Invalid Authorization Format"
        });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Token Missing"
        });
    }

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = {
            id: verified.id || verified.userId,
            role: verified.role
        };

        if (!req.user.id) {
            return res.status(403).json({
                success: false,
                message: "User ID not found in token"
            });
        }

        next();
    }
    catch (error) {
        console.error("JWT verification failed:", error.message);
        return res.status(403).json({
            success: false,
            message: "Invalid or Expired Token"
        });
    }
};


module.exports = verifyToken;