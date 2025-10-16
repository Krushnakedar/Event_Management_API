const express = require("express");
const router = express.Router();
const controller = require("../controllers/usersController");

// Create a user
router.post("/", controller.createUser);

// List users
router.get("/", controller.listUsers);

module.exports = router; // <- this is important
