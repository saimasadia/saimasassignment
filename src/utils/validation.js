const mongoose = require("mongoose");

function isValidId(id) {
  return typeof id === "string" && mongoose.isValidObjectId(id);
}

function cleanString(value, min, max) {
  return typeof value === "string" && value.trim().length >= min && value.trim().length <= max;
}

function validEventInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return false;
  const titleOk = cleanString(body.title, 3, 100);
  const venueOk = cleanString(body.venue, 2, 150);
  const descriptionOk = body.description === undefined ||
    (typeof body.description === "string" && body.description.length <= 1500);
  const date = new Date(body.date);
  const dateOk = typeof body.date === "string" && !Number.isNaN(date.getTime());
  const seats = Number(body.seatLimit);
  const seatsOk = Number.isInteger(seats) && seats >= 1 && seats <= 100000;
  return titleOk && venueOk && descriptionOk && dateOk && seatsOk;
}

module.exports = { isValidId, validEventInput };
