module.exports = (sequelize, DataTypes) => {
  const Event = sequelize.define(
    "Event",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      title: { type: DataTypes.STRING, allowNull: false },
      datetime: {
        // ISO datetime
        type: DataTypes.DATE,
        allowNull: false,
      },
      location: { type: DataTypes.STRING, allowNull: false },
      capacity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 1, max: 1000 },
      },
    },
    {
      tableName: "events",
      timestamps: true,
    }
  );

  return Event;
};
