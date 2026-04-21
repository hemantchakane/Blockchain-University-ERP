module.exports = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      // Check req.user exists
      if (!req.user) {
        return res.status(401).json({
          error: "Unauthorized"
        });
      }

      const userRole = req.user.role;

      if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({
          error: "Access denied"
        });
      }

      next();

    } catch (err) {
      return res.status(500).json({
        error: "Role verification failed"
      });
    }
  };
};