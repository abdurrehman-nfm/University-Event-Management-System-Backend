const express = require("express");
const router = express.Router();
const Event = require("../Models/eventSchema.js");
const { generateToken, verifyToken } = require('../auth.js');


// Create Event
router.post("/create", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "organizer" && req.user.role.toLowerCase() !== "admin") {
            return res.status(403).json({ message: "Only Organizers and Admins can create events" });
        }

        const event = new Event(req.body);

        const savedEvent = await event.save();

        res.status(201).json({
            message: "Event created successfully",
            event: savedEvent
        });
    } catch (error) {
        res.status(400).json({
            message: "Error creating event",
            error: error.message
        });
    }
});

//Get all events
router.get("/", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can view all events" });
        }

        const events = await Event.find().populate("society", "name").populate("organizer", "name").populate("attendees", "name");

        res.status(200).json(events);

    }
    catch (error) {
        res.status(500).json({
            message: "Error fetching events",
            error: error.message
        });
    }
});

// Delete event
router.delete("/:id", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can delete events" });
        }

        const eventId = req.params.id;

        const deletedEvent = await Event.findByIdAndDelete(eventId);

        if (!deletedEvent) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        res.status(200).json({
            message: "Event deleted successfully",
            deletedEvent
        });
    } catch (error) {
        res.status(400).json({
            message: "Invalid event ID",
            error: error.message
        });
    }
});

// Getting event with details using populate
router.get("/:id", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can view event details" });
        }

        const eventId = req.params.id;

        const event = await Event.findById(eventId)
            .populate("organizer")
            .populate("attendees")
            .populate("society");

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        res.status(200).json(event);
    } catch (error) {
        res.status(400).json({
            message: "Invalid event ID",
            error: error.message
        });
    }
});

// Get all attendees of a specific event
router.get("/:id/attendees", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can view attendees" });
        }

        const eventId = req.params.id;

        const event = await Event.findById(eventId).populate("attendees");

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        res.status(200).json({
            eventName: event.name,
            attendees: event.attendees
        });
    } catch (error) {
        res.status(400).json({
            message: "Invalid event ID",
            error: error.message
        });
    }
});

//Get event by society
router.get("/society/:societyId", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can view society events" });
        }

        const societyId = req.params.societyId;

        const events = await Event.find({ society: societyId });

        if (events.length === 0) {
            return res.status(404).json({
                message: "No events found for this society"
            });
        }

        res.status(200).json(events);
    } catch (error) {
        res.status(400).json({
            message: "Invalid society ID",
            error: error.message
        });
    }
});

// 1. Get Event by Name
router.get("/byName/:name", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can search events" });
        }

        const { name } = req.params;

        const event = await Event.findOne({
            name: { $regex: name, $options: "i" }
        });

        if (!event) {
            return res.status(404).json({ message: "Event not found" });
        }

        res.status(200).json({
            message: "Event found",
            data: event
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 2. Get Total Events Count
router.get("/count/all", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can view statistics" });
        }

        const count = await Event.countDocuments();

        res.status(200).json({
            message: "Total events count",
            count: count
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 3. Get Upcoming Events (by date)
router.get("/upcoming/list", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can view upcoming events" });
        }

        const today = new Date();

        const events = await Event.find({
            date: { $gte: today }
        }).sort({ date: 1 });

        if (events.length === 0) {
            return res.status(404).json({ message: "No upcoming events found" });
        }

        res.status(200).json({
            message: "Upcoming events",
            count: events.length,
            data: events
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 4. Get Events by Purpose
router.get("/byPurpose/:purpose", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can filter events" });
        }

        const { purpose } = req.params;

        const events = await Event.find({
            purpose: purpose
        });

        if (events.length === 0) {
            return res.status(404).json({ message: "No events found for this purpose" });
        }

        res.status(200).json({
            message: `Events for ${purpose}`,
            count: events.length,
            data: events
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 5. Get Events by Location
router.get("/byLocation/:location", verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin" && req.user.role.toLowerCase() !== "organizer") {
            return res.status(403).json({ message: "Only Admins and Organizers can filter by location" });
        }

        const { location } = req.params;

        const events = await Event.find({
            location: location
        });

        if (events.length === 0) {
            return res.status(404).json({ message: "No events found at this location" });
        }

        res.status(200).json({
            message: `Events at ${location}`,
            count: events.length,
            data: events
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;


