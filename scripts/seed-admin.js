require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../src/models/User");

async function main() {
  const { MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("Set MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD in .env first.");
  }
  if (ADMIN_PASSWORD.length < 12) throw new Error("Use an admin password of at least 12 characters.");
  await mongoose.connect(MONGODB_URI);
  const email = ADMIN_EMAIL.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  const existing = await User.findOne({ email });
  if (existing) {
    existing.name = ADMIN_NAME || "System Admin";
    existing.passwordHash = passwordHash;
    existing.role = "admin";
    await existing.save();
    console.log("Existing account updated as admin.");
  } else {
    await User.create({ name: ADMIN_NAME || "System Admin", email, passwordHash, role: "admin" });
    console.log("Admin account created.");
  }
  await mongoose.disconnect();
}
main().catch(async (err) => {
  console.error(err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
