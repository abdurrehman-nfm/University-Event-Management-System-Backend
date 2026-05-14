const mongoose = require("mongoose");

const societySchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    website: { type: String, required: true },
    events: [{ type: mongoose.Schema.Types.ObjectId, ref: "Events" }]
}, { collection: "Societies" });

const Society = mongoose.model("Societies", societySchema);

module.exports = Society;
