const jwt = require("jsonwebtoken");

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {

     
      return res.status(401).json({ status: "error", message: "Unauthorized: No token provided." });
    }

    const token = authHeader.split(" ")[1];

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded; // Attach user info to request object
    } catch (err) {
      return res.status(401).json({ status: "error", message: "Unauthorized: Invalid token." });
    }

    next();
  } catch (err) {
    next(err);
  }
}

module.exports = authMiddleware; 