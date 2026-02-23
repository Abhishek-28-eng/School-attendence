module.exports = (sequelize, DataTypes) => {
  const Attendance = sequelize.define("Attendance", {
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    checkInTime: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: false,
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("PRESENT", "ABSENT"),
      defaultValue: "PRESENT",
    },
  });

  Attendance.associate = (models) => {
    Attendance.belongsTo(models.Teacher, {
      foreignKey: {
        name: "TeacherId",
        allowNull: false,
      },
    });
  };

  return Attendance;
};