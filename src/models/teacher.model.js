module.exports = (sequelize, DataTypes) => {
  const Teacher = sequelize.define("Teacher", {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    phone: {
      type: DataTypes.STRING,
    },

    employeeId: {
      type: DataTypes.STRING,
      unique: true,
    },

    gender: {
      type: DataTypes.ENUM("MALE", "FEMALE", "OTHER"),
    },

    subject: {
      type: DataTypes.STRING,
    },

    department: {
      type: DataTypes.STRING,
    },

    qualification: {
      type: DataTypes.STRING,
    },

    experienceYears: {
      type: DataTypes.INTEGER,
    },

    joiningDate: {
      type: DataTypes.DATEONLY,
    },

    status: {
      type: DataTypes.ENUM("ACTIVE", "INACTIVE"),
      defaultValue: "ACTIVE",
    },
  });

  Teacher.associate = (models) => {
    Teacher.belongsTo(models.School, {
      foreignKey: {
        name: "SchoolId",
        allowNull: false,
      },
    });

    Teacher.belongsTo(models.Role, {
      foreignKey: {
        name: "RoleId",
        allowNull: false,
      },
    });

    Teacher.hasMany(models.Attendance, {
      foreignKey: "TeacherId",
    });
  };

  return Teacher;
};