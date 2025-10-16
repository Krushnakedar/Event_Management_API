const db = require("../models");
const { Op } = require("sequelize");
const Event = db.Event;
const User = db.User;
const Registration = db.Registration;

// Helper: check if ISO date string is in the past
function isPast(date) {
  return new Date(date) < new Date();
}

// ------------------ CREATE EVENT ------------------
exports.createEvent = async (req, res) => {
  try {
    const { title, datetime, location, capacity } = req.body;

    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 1000) {
      return res
        .status(400)
        .json({ message: "Capacity must be integer between 1 and 1000" });
    }

    const event = await Event.create({ title, datetime, location, capacity });
    res
      .status(201)
      .json({
        id: event.id,
        title: event.title,
        datetime: event.datetime,
        location: event.location,
        capacity: event.capacity,
      });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ------------------ GET EVENT DETAILS ------------------
exports.getEventDetails = async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id, {
      include: [{ model: User, through: { attributes: [] } }],
    });

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({
      id: event.id,
      title: event.title,
      datetime: event.datetime,
      location: event.location,
      capacity: event.capacity,
      registeredUsers: event.Users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ------------------ REGISTER FOR EVENT ------------------
exports.registerForEvent = async (req, res) => {
  const { eventId, userId } = req.body;

  const t = await db.sequelize.transaction();
  try {
    // Lock the event row to prevent race conditions
    const event = await Event.findByPk(eventId, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    if (!event) {
      await t.rollback();
      return res.status(404).json({ message: "Event not found" });
    }

    // Prevent registration for past events
    if (isPast(event.datetime)) {
      await t.rollback();
      return res
        .status(400)
        .json({ message: "Cannot register for past events" });
    }

    // Check for duplicate registration
    const existing = await Registration.findOne({
      where: { eventId, userId },
      transaction: t,
    });
    if (existing) {
      await t.rollback();
      return res
        .status(409)
        .json({ message: "User already registered for this event" });
    }

    // Check capacity
    const count = await Registration.count({
      where: { eventId },
      transaction: t,
    });
    if (count >= event.capacity) {
      await t.rollback();
      return res.status(400).json({ message: "Event is full" });
    }

    // Ensure user exists
    const user = await User.findByPk(userId, { transaction: t });
    if (!user) {
      await t.rollback();
      return res.status(404).json({ message: "User not found" });
    }

    // Create registration
    const reg = await Registration.create(
      { userId, eventId },
      { transaction: t }
    );
    await t.commit();
    res.status(201).json({ id: reg.id, message: "Registered successfully" });
  } catch (err) {
    await t.rollback();
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ------------------ CANCEL REGISTRATION ------------------
exports.cancelRegistration = async (req, res) => {
  const { eventId, userId } = req.body;
  const t = await db.sequelize.transaction();

  try {
    const reg = await Registration.findOne({
      where: { eventId, userId },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!reg) {
      await t.rollback();
      return res.status(404).json({ message: "Registration not found" });
    }

    await reg.destroy({ transaction: t });
    await t.commit();
    res.json({ message: "Registration cancelled successfully" });
  } catch (err) {
    await t.rollback();
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ------------------ LIST UPCOMING EVENTS ------------------
exports.listUpcoming = async (req, res) => {
  try {
    const now = new Date();
    const events = await Event.findAll({
      where: { datetime: { [Op.gt]: now } },
    });

    // Custom comparator (sort by date ASC, then location alphabetically)
    const comparator = (a, b) => {
      const da = new Date(a.datetime);
      const db = new Date(b.datetime);
      if (da < db) return -1;
      if (da > db) return 1;

      const la = (a.location || "").toLowerCase();
      const lb = (b.location || "").toLowerCase();
      if (la < lb) return -1;
      if (la > lb) return 1;
      return 0;
    };

    events.sort(comparator);

    res.json(
      events.map((e) => ({
        id: e.id,
        title: e.title,
        datetime: e.datetime,
        location: e.location,
        capacity: e.capacity,
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ------------------ EVENT STATS ------------------
exports.eventStats = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findByPk(id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    const total = await Registration.count({ where: { eventId: id } });
    const remaining = event.capacity - total;
    const percentUsed = Math.round((total / event.capacity) * 10000) / 100; // 2 decimals

    res.json({
      totalRegistrations: total,
      remainingCapacity: remaining,
      percentUsed,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};
