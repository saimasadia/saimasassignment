const router = require("express").Router();
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { requireAuth } = require("../middleware/auth");

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 60 ||
        typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        typeof password !== "string" || password.length < 8 || password.length > 72) {
      return res.status(400).json({ message: "Enter a valid name, email and password (8–72 characters)." });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash, role: "user" });
    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
      req.session.csrfToken = require("crypto").randomBytes(32).toString("hex");
      req.session.save((saveErr) => {
        if (saveErr) return next(saveErr);
        res.status(201).json({ message: "Account created successfully.", user: req.session.user, csrfToken: req.session.csrfToken });
      });
    });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "Email is already registered." });
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string" || password.length > 72) {
      return res.status(400).json({ message: "Email and password are required." });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
      req.session.csrfToken = require("crypto").randomBytes(32).toString("hex");
      req.session.save((saveErr) => {
        if (saveErr) return next(saveErr);
        res.json({ message: "Logged in successfully.", user: req.session.user, csrfToken: req.session.csrfToken });
      });
    });
  } catch (err) { next(err); }
});

router.post("/logout", requireAuth, (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie("event.sid", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
    res.json({ message: "Logged out successfully." });
  });
});

module.exports = router;
