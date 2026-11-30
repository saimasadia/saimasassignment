function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ message: "Please log in first." });
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user) return res.status(401).json({ message: "Please log in first." });
  if (req.session.user.role !== "admin") return res.status(403).json({ message: "Admin access only." });
  next();
}

module.exports = { requireAuth, requireAdmin };
