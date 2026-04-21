const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Check token exists
    if (!authHeader) {
      return res.status(401).json({
        error: "Authorization token required"
      });
    }

    // Format: Bearer token_here
    const parts = authHeader.split(" ");

    if (parts.length !== 2 || parts[0] !== "Bearer") {
      return res.status(401).json({
        error: "Invalid token format"
      });
    }

    const token = parts[1];

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "secret123"
    );

    // Save user info in request
    req.user = decoded;

    next();

  } catch (err) {
    return res.status(401).json({
      error: "Invalid or expired token"
    });
  }
};