import jwt from "jsonwebtoken";

// Validate JWT_SECRET is set
if (!process.env.JWT_SECRET) {
  throw new Error(
    "SECURITY ERROR: JWT_SECRET environment variable is not set. Application cannot start."
  );
}

const JWT_SECRET = process.env.JWT_SECRET;

export const isAuthenticated = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication token required",
      },
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const user = jwt.verify(token, JWT_SECRET) as any;
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: {
        code: "INVALID_TOKEN",
        message: "Invalid or expired token",
      },
    });
  }
};
