const router = require("express").Router();
const mongoose = require("mongoose");
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const { requireAuth } = require("../middleware/auth");
const { isValidId } = require("../utils/validation");

router.use(requireAuth);

router.get("/mine", async (req, res, next) => {
  try {
    const registrations = await Registration.find({ user: req.session.user.id })
      .populate("event").sort({ createdAt: -1 }).lean();
    res.json({ registrations });
  } catch (err) { next(err); }
});

router.post("/:eventId", async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    if (!isValidId(req.params.eventId)) return res.status(400).json({ message: "Invalid event ID." });
    await session.withTransaction(async () => {
      const event = await Event.findOneAndUpdate(
        { _id: req.params.eventId, date: { $gte: new Date() }, seatsAvailable: { $gt: 0 } },
        { $inc: { seatsAvailable: -1 } },
        { new: true, session }
      );
      if (!event) {
        const exists = await Event.exists({ _id: req.params.eventId }).session(session);
        const err = new Error(exists ? "No seats are available, or the event has already started." : "Event not found.");
        err.status = exists ? 409 : 404;
        throw err;
      }
      await Registration.create([{ user: req.session.user.id, event: event._id }], { session });
    });
    res.status(201).json({ message: "Registration successful." });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "You are already registered for this event." });
    next(err);
  } finally { await session.endSession(); }
});

router.delete("/:registrationId", async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    if (!isValidId(req.params.registrationId)) return res.status(400).json({ message: "Invalid registration ID." });
    await session.withTransaction(async () => {
      const registration = await Registration.findOne({
        _id: req.params.registrationId,
        user: req.session.user.id
      }).session(session);
      if (!registration) {
        const err = new Error("Registration not found.");
        err.status = 404;
        throw err;
      }
      await Event.updateOne({ _id: registration.event }, { $inc: { seatsAvailable: 1 } }, { session });
      await Registration.deleteOne({ _id: registration._id }, { session });
    });
    res.json({ message: "Registration cancelled. The seat is available again." });
  } catch (err) { next(err); }
  finally { await session.endSession(); }
});

module.exports = router;
