const express = require("express");
const router = express.Router();
const eventsController = require("../controllers/eventsController");

// ------------------ ROUTES ------------------

// Create a new event
// POST /api/events
router.post("/", eventsController.createEvent);

// Get event details by ID (including registered users)
// GET /api/events/:id
router.get("/:id", eventsController.getEventDetails);

// Register a user for an event (with concurrency control)
// POST /api/events/register
router.post("/register", eventsController.registerForEvent);

// Cancel an existing registration
// POST /api/events/cancel
router.post("/cancel", eventsController.cancelRegistration);

// List all upcoming events (sorted by date, then location)
// GET /api/events/upcoming
router.get("/list/upcoming", eventsController.listUpcoming);

// Get event statistics (capacity usage, remaining slots, etc.)
// GET /api/events/:id/stats
router.get("/:id/stats", eventsController.eventStats);

module.exports = router;
