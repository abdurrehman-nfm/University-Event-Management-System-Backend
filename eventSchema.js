const mongoose = require("mongoose");

//Schema Creation
const eventSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    purpose: { type: String, enum: ["Education", "Entertainment", "Charity", "Other"], required: true },
    location: { type: String, default: "UCP", required: true },
    date: { type: Date, default: Date.now, required: true },
    time: { type: String, default: "00:00", required: true },
    organizer: [{ type: mongoose.Schema.Types.ObjectId, ref: "Users", required: true }],
    attendees: [{ type: mongoose.Schema.Types.ObjectId, ref: "Users", required: true }],
    society: { type: mongoose.Schema.Types.ObjectId, ref: "Societies", required: true }
}, { collection: "Events" });

//Model Creation
const Event = mongoose.model("Events", eventSchema);

module.exports = Event;
