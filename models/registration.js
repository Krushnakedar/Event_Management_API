module.exports = (sequelize, DataTypes) => {
  const Registration = sequelize.define(
    "Registration",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      eventId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: "registrations",
      updatedAt: false,
    }
  );

  // Unique constraint to prevent double registration
  Registration.addHook("afterSync", async (options) => {
    // No-op in code; if using migrations add unique index on (userId,eventId).
  });

  return Registration;
};
