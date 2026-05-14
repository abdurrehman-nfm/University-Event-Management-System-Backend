const express = require("express");
const router = express.Router();
const { generateToken, verifyToken } = require("../auth.js");
const mongoose = require("mongoose");

const Society = require("../Models/societySchema.js");
const Event = require("../Models/eventSchema.js");
const Users = require("../Models/userSchema.js");

// Create New Society
router.post("/newSociety", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin") {
            return res.status(403).json({ message: "Only Admins can create societies" });
        }
        const data = req.body;

        if (!data.name) {
            return res.status(400).json({ message: "Name of Society is Mandatory" });
        }

        const newSociety = new Society(data);
        const reponse = await newSociety.save();
        console.log("New Society created successfuly");
        res.status(200).json({ message: "New Society created", response: data });
    } catch (error) {
        res
            .status(404)
            .json({ error: "Society craetion failed!", error: error.message });
    }
});

//Get All Societies Data
router.get("/allSociety", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can view societies" });
        }
        const societies = await Society.find().populate("events", "name description date location organizer ");


        res.status(200).json({
            message: "All societies Data Available Are :",
            data: societies,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Data By ID
router.get("/societybyID/:id", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can view society details" });
        }
        const society = await Society.findById(req.params.id);
        const users = await Users.find({ society: req.params.id });
        const events = await Event.find({ society: req.params.id });
        if (!society) {
            return res.status(404).json({ message: "Society not found" });
        }

        res.status(200).json(society, {
            message: "Society Found :",
            members: users,
            events: events,
        });
    } catch (error) {
        res.status(400).json({ message: "Enter Valid ID", error: error.message });
    }
});

// Delete Society
router.delete("/deletebyID/:id", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin") {
            return res.status(403).json({ message: "Only Admins can delete societies" });
        }
        const deleted = await Society.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({ message: "Society not found" });
        }

        res.status(200).json({
            message: "Society deleted successfully",
            deleted,
        });
    } catch (error) {
        res.status(400).json({ message: "Invalid ID", error: error.message });
    }
});

// GET Members of a Society
router.get("/society/:id/members", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can view members" });
        }
        const society = await Society.findById(req.params.id);
        const users = await Users.find({ society: req.params.id });

        if (!society) {
            return res.status(404).json({ message: "Society not found" });
        }

        res.status(200).json({
            message: "Society Found :",
            societyName: society.name,
            members: users
        });
    } catch (error) {
        res.status(400).json({ message: "Invalid ID", error: error.message });
    }
});

// GET Society Events
router.get("/society/:id/events", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can view events" });
        }
        const id = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid ID format" });
        }

        const society = await Society.findById(id);
        const events = await Event.find({ society: id });

        if (!society) {
            return res.status(404).json({ message: "Society not found" });
        }

        res.status(200).json({
            message: "Events of a Society are following : ",
            societyName: society.name,
            events: events
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});























// 1. Update Society by ID
router.put("/updateSociety/:id", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin") {
            return res.status(403).json({ message: "Only Admins can update societies" });
        }
        const id = req.params.id;
        const updateData = req.body;

        const updatedSociety = await Society.findByIdAndUpdate(id, updateData, { new: true });

        if (!updatedSociety) {
            return res.status(404).json({ message: "Society not found" });
        }

        res.status(200).json({
            message: "Society updated successfully",
            data: updatedSociety
        });
    } catch (error) {
        res.status(500).json({ message: "Update failed", error: error.message });
    }
});

// 4. Search Societies by Name or Location
router.get("/searchSociety", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can search societies" });
        }
        const { location } = req.query;

        if (!location) {
            return res.status(400).json({
                message: "Please provide name or location to search"
            });
        }

        let query = {};

        if (location) {
            query.location = { $regex: location, $options: "i" };
        }

        const societies = await Society.find(query);

        if (!societies || societies.length === 0) {
            return res.status(404).json({ message: "No societies found" });
        }

        res.status(200).json({
            message: "Societies found",
            count: societies.length,
            data: societies
        });
    } catch (error) {
        res.status(500).json({ message: "Search failed", error: error.message });
    }
});


// 1. Get Society by Email
router.get("/getByEmail/:email", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can view society emails" });
        }
        const { email } = req.params;

        const society = await Society.findOne({ email });

        if (!society) {
            return res.status(404).json({ message: "Society not found" });
        }

        res.status(200).json({
            message: "Society found",
            data: society
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 2. Get Total Societies Count
router.get("/count/total", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can view statistics" });
        }
        const count = await Society.countDocuments();

        res.status(200).json({
            message: "Total societies count",
            count: count
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 3. Get Society by Name
router.get("/getByName/:name", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can search by name" });
        }
        const { name } = req.params;

        const society = await Society.findOne({
            name: { $regex: name, $options: "i" }
        });

        if (!society) {
            return res.status(404).json({ message: "Society not found" });
        }

        res.status(200).json({
            message: "Society found",
            data: society
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 4. Get Societies in a Location
router.get("/getByLocation/:location", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can filter by location" });
        }
        const { location } = req.params;

        const societies = await Society.find({
            location: { $regex: location, $options: "i" }
        });

        if (societies.length === 0) {
            return res.status(404).json({ message: "No societies found in this location" });
        }

        res.status(200).json({
            message: `Societies in ${location}`,
            count: societies.length,
            data: societies
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 5. Update Society Phone Number
router.patch("/updatePhone/:id", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin") {
            return res.status(403).json({ message: "Only Admins can update phone numbers" });
        }
        const { id } = req.params;
        const { phone } = req.body;

        if (!phone) {
            return res.status(400).json({ message: "Phone number is required" });
        }

        const updated = await Society.findByIdAndUpdate(
            id,
            { phone },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Society not found" });
        }

        res.status(200).json({
            message: "Phone updated successfully",
            data: updated
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 6. Update Society Email
router.patch("/updateEmail/:id", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin") {
            return res.status(403).json({ message: "Only Admins can update emails" });
        }
        const { id } = req.params;
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const updated = await Society.findByIdAndUpdate(
            id,
            { email },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Society not found" });
        }

        res.status(200).json({
            message: "Email updated successfully",
            data: updated
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});



module.exports = router;