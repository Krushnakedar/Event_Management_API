const express = require("express");
const dotenv = require("dotenv");
const db = require("./models");
const eventRoutes = require("./routes/events");
const registrationRoutes = require("./routes/registrations"); // ✅ new
const userRoutes = require("./routes/users"); // <- must match the export

dotenv.config();
const app = express();

app.use(express.json());

// Routes
app.use("/api/events", eventRoutes);
app.use("/api/users", userRoutes);
app.use("/api/registrations", registrationRoutes); // ✅ new

// Default route
app.get("/", (req, res) => {
  res.send("🎉 Event Management API is running!");
});

// Connect to database and start server
const PORT = process.env.PORT || 5000;

db.sequelize
  .sync({ force: true })
  .then(() => {
    console.log("✅ Database synced successfully");
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => console.error("❌ Database connection failed:", err));
