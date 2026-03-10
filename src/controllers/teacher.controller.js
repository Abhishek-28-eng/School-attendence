const db = require("../models");
const haversine = require("../utils/haversine");

exports.markAttendance = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: "Latitude and longitude required",
      });
    }

    const teacher = await db.Teacher.findByPk(teacherId);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found",
      });
    }

    const school = await db.School.findByPk(teacher.SchoolId);

    if (!school) {
      return res.status(404).json({
        success: false,
        message: "School not found",
      });
    }

    const teacherLat = parseFloat(latitude);
    const teacherLon = parseFloat(longitude);
    const schoolLat = parseFloat(school.latitude);
    const schoolLon = parseFloat(school.longitude);

    const distance = haversine(
      teacherLat,
      teacherLon,
      schoolLat,
      schoolLon
    );

    const allowedRadius = school.radius || 200;

    if (distance > allowedRadius) {
      return res.status(403).json({
        success: false,
        message: "You are outside school premises",
        distance,
      });
    }

    const today = new Date().toISOString().split("T")[0];

    const existing = await db.Attendance.findOne({
      where: {
        TeacherId: teacherId,
        date: today,
      },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Attendance already marked today",
      });
    }

    const now = new Date();

    const attendance = await db.Attendance.create({
      TeacherId: teacherId,
      date: today,
      checkInTime: now.toTimeString().split(" ")[0],
      latitude: teacherLat,
      longitude: teacherLon,
      status: "PRESENT",
    });

    res.status(201).json({
      success: true,
      message: "Attendance marked successfully",
      attendance,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error marking attendance",
    });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const records = await db.Attendance.findAll({
      where: { TeacherId: teacherId },
      order: [["date", "DESC"]],
    });
    res.json(records);
  } catch (error) {
    console.error("fetch history error:", error);
    res.status(500).json({ message: "Error fetching history" });
  }
};