const db = require("../models");
const bcrypt = require("bcrypt");
const { Parser } = require("json2csv");

/**
 * CREATE SCHOOL
 */
exports.createSchool = async (req, res) => {
  try {
    const { name, latitude, longitude } = req.body;

    if (!name) {
      return res.status(400).json({ message: "School name is required" });
    }

    const school = await db.School.create({
      name,
      latitude,
      longitude,
    });

    res.status(201).json(school);
  } catch (error) {
    res.status(500).json({ message: "Error creating school", error });
  }
};

/**
 * GET ALL SCHOOLS (For Dropdown)
 */
exports.getSchools = async (req, res) => {
  try {
    const schools = await db.School.findAll({
      attributes: ["id", "name"],
      order: [["name", "ASC"]],
    });

    res.status(200).json(schools);
  } catch (error) {
    res.status(500).json({ message: "Error fetching schools", error });
  }
};

/**
 * ADD TEACHER
 */
exports.addTeacher = async (req, res) => {
  try {
    const { name, email, password, schoolId, roleId } = req.body;

    if (!name || !email || !password || !schoolId) {
      return res.status(400).json({ message: "All fields required" });
    }

    // Check if school exists
    const school = await db.School.findByPk(schoolId);
    if (!school) {
      return res.status(404).json({ message: "School not found" });
    }

    // Check duplicate email
    const existing = await db.Teacher.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: "Teacher already exists" });
    }

    const hashed = await bcrypt.hash(password, 12);

    const teacher = await db.Teacher.create({
      name,
      email,
      password: hashed,
      SchoolId: schoolId, // Make sure your model uses SchoolId
      RoleId: roleId,
    });

    res.status(201).json({
      message: "Teacher created successfully",
      teacher,
    });
  } catch (error) {
    res.status(500).json({ message: "Error adding teacher", error });
  }
};

/**
 * ATTENDANCE REPORT WITH FILTER
 */
exports.getReport = async (req, res) => {
  try {
    const { date, teacherId } = req.query;

    const where = {};
    if (date) where.date = date;
    if (teacherId) where.TeacherId = teacherId;

    const records = await db.Attendance.findAll({
      where,
      include: [
        {
          model: db.Teacher,
          attributes: ["id", "name", "email"],
        },
      ],
      order: [["date", "DESC"]],
    });

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: "Error fetching report", error });
  }
};

/**
 * EXPORT CSV
 */
exports.exportCSV = async (req, res) => {
  try {
    const records = await db.Attendance.findAll({
      include: [
        {
          model: db.Teacher,
          attributes: ["name", "email"],
        },
      ],
      raw: true,
      nest: true,
    });

    const formatted = records.map((r) => ({
      TeacherName: r.Teacher.name,
      TeacherEmail: r.Teacher.email,
      Date: r.date,
      Status: r.status,
      CheckInTime: r.checkInTime,
      Latitude: r.latitude,
      Longitude: r.longitude,
    }));

    const parser = new Parser();
    const csv = parser.parse(formatted);

    res.header("Content-Type", "text/csv");
    res.attachment("attendance_report.csv");
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: "Error exporting CSV", error });
  }
};