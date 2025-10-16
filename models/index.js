const { Sequelize } = require("sequelize");
const cfg = require("../config/config").development;

const sequelize = new Sequelize(cfg.database, cfg.username, cfg.password, cfg);

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;
//
// models
db.User = require("./user")(sequelize, Sequelize);
db.Event = require("./event")(sequelize, Sequelize);
db.Registration = require("./registration")(sequelize, Sequelize);

// associations (many-to-many via Registration)
db.User.belongsToMany(db.Event, {
  through: db.Registration,
  foreignKey: "userId",
});
db.Event.belongsToMany(db.User, {
  through: db.Registration,
  foreignKey: "eventId",
});

// also link models to make queries easier
db.Registration.belongsTo(db.User, { foreignKey: "userId" });
db.Registration.belongsTo(db.Event, { foreignKey: "eventId" });

module.exports = db;
