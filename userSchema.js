const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

//Schema Creation
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["Organizer", "Attendee", "Admin"], default: "Attendee", required: true },
    gender: { type: String, enum: ["Male", "Female", "Other"], required: true },
    age: { type: Number, required: true },
    phone: { type: String, required: true, unique: true },
    society: { type: mongoose.Schema.Types.ObjectId, ref: "Societies" }
}, { collection: "Users" });


//Model Creation
const User = mongoose.model("Users", userSchema);

module.exports = User;
