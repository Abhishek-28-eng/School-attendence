module.exports = (sequelize, DataTypes) => {
  const Teacher = sequelize.define("Teacher", {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  });

  Teacher.associate = (models) => {
    Teacher.belongsTo(models.School, {
      foreignKey: {
        name: "SchoolId",
        allowNull: false,
      },
    });

    Teacher.hasMany(models.Attendance, {
      foreignKey: "TeacherId",
    });
  };

  return Teacher;
};