module.exports = (sequelize, DataTypes) => {
  const School = sequelize.define("School", {
    name: {
      type: DataTypes.STRING,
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
    radius: {
      type: DataTypes.INTEGER,
      defaultValue: 1000, // meters
    },
  });

  School.associate = (models) => {
    School.hasMany(models.Teacher, {
      foreignKey: "SchoolId",
    });
  };

  return School;
};