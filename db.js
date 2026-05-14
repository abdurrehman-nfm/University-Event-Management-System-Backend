const mongoose = require('mongoose');

const mongoURL = "mongodb://localhost:27017/EventHub";

mongoose.connect(mongoURL);

const db = mongoose.connection;

db.on("error", (error) => {
    console.log(error);
});

db.on("connected", () => {
    console.log("Connected to MongoDB");
});

db.on("disconnected", () => {
    console.log("Disconnected from MongoDB");
});

module.exports = db;