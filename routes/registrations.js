const express = require("express");
const router = express.Router();
const controller = require("../controllers/eventsController");

// Register for event
router.post("/", controller.registerForEvent);

// Cancel registration
router.post("/cancel", controller.cancelRegistration);

module.exports = router;
