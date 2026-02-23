const Sequelize = require("sequelize");
const sequelize = require("../config/database");

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.Role = require("./role.model")(sequelize, Sequelize);
db.School = require("./school.model")(sequelize, Sequelize);
db.Teacher = require("./teacher.model")(sequelize, Sequelize);
db.Attendance = require("./attendance.model")(sequelize, Sequelize);

// Associations
db.Role.hasMany(db.Teacher);
db.Teacher.belongsTo(db.Role);

db.School.hasMany(db.Teacher);
db.Teacher.belongsTo(db.School);

db.Teacher.hasMany(db.Attendance);
db.Attendance.belongsTo(db.Teacher);

module.exports = db;