const jwt = require("jsonwebtoken");

function auth(requiredRole) {
  return (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Autentikasi diperlukan" });
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET || "geostudy-dev-secret");
      if (requiredRole && req.user.role !== requiredRole) {
        return res.status(403).json({ message: "Akses ditolak" });
      }
      next();
    } catch {
      res.status(401).json({ message: "Token tidak valid atau kedaluwarsa" });
    }
  };
}

module.exports = { auth };
