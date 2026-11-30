const router = require("express").Router();
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { isValidId, validEventInput } = require("../utils/validation");

router.get("/", async (_req, res, next) => {
  try {
    const events = await Event.find({ date: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } })
      .sort({ date: 1 }).lean();
    res.json({ events });
  } catch (err) { next(err); }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ message: "Invalid event ID." });
    const event = await Event.findById(req.params.id).lean();
    if (!event) return res.status(404).json({ message: "Event not found." });
    res.json({ event });
  } catch (err) { next(err); }
});

router.post("/", requireAdmin, async (req, res, next) => {
  try {
    if (!validEventInput(req.body)) return res.status(400).json({ message: "Please provide valid event details." });
    const event = await Event.create({
      title: req.body.title.trim(),
      description: typeof req.body.description === "string" ? req.body.description.trim() : "",
      date: new Date(req.body.date),
      venue: req.body.venue.trim(),
      seatLimit: Number(req.body.seatLimit),
      seatsAvailable: Number(req.body.seatLimit),
      createdBy: req.session.user.id
    });
    res.status(201).json({ message: "Event created.", event });
  } catch (err) { next(err); }
});

router.put("/:id", requireAdmin, async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ message: "Invalid event ID." });
    if (!validEventInput(req.body)) return res.status(400).json({ message: "Please provide valid event details." });
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found." });
    const registered = event.seatLimit - event.seatsAvailable;
    const newLimit = Number(req.body.seatLimit);
    if (newLimit < registered) return res.status(400).json({ message: `Seat limit cannot be below the ${registered} existing registrations.` });
    event.title = req.body.title.trim();
    event.description = typeof req.body.description === "string" ? req.body.description.trim() : "";
    event.date = new Date(req.body.date);
    event.venue = req.body.venue.trim();
    event.seatLimit = newLimit;
    event.seatsAvailable = newLimit - registered;
    await event.save();
    res.json({ message: "Event updated.", event });
  } catch (err) { next(err); }
});

router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ message: "Invalid event ID." });
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found." });
    await Registration.deleteMany({ event: event._id });
    res.json({ message: "Event and its registrations deleted." });
  } catch (err) { next(err); }
});

module.exports = router;
