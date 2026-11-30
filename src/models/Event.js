const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 1500, default: "" },
  date: { type: Date, required: true },
  venue: { type: String, required: true, trim: true, minlength: 2, maxlength: 150 },
  seatLimit: { type: Number, required: true, min: 1, max: 100000 },
  seatsAvailable: { type: Number, required: true, min: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

eventSchema.index({ date: 1 });
module.exports = mongoose.model("Event", eventSchema);
