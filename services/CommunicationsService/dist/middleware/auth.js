import jwt from "jsonwebtoken";
const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-key-that-is-long";
export const isAuthenticated = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            error: {
                code: "UNAUTHORIZED",
                message: "Authentication required: No token provided"
            }
        });
    }
    const token = authHeader.split(" ")[1];
    try {
        const user = jwt.verify(token, JWT_SECRET);
        if (!user) {
            return res.status(401).json({
                success: false,
                error: {
                    code: "FORBIDDEN",
                    message: "Authentication failed: Invalid or expired token",
                },
                timestamp: new Date().toISOString()
            });
        }
        req.user = user;
        next();
    }
    catch (error) {
        return res.status(401).json({
            success: false,
            error: {
                code: "UNAUTHORIZED",
                message: "Authentication failed: Invalid or expired token"
            }
        });
    }
};
// Optional authentication - allows requests without tokens
export const optionalAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.split(" ")[1];
        try {
            const user = jwt.verify(token, JWT_SECRET);
            req.user = user;
        }
        catch (error) {
            // Invalid token, but continue without auth silently
        }
    }
    next();
};
