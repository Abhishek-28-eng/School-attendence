const db = require("../models");
const haversine = require("../utils/haversine");

exports.markAttendance = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ message: "Location required" });
    }

    const teacher = await db.Teacher.findByPk(teacherId);
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    const school = await db.School.findByPk(teacher.SchoolId);
    if (!school) {
      return res.status(404).json({ message: "School not found" });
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

    console.log("Distance from school:", distance);

    const allowedRadius = school.radius || 1000;

    if (distance > allowedRadius) {
      return res.status(400).json({
        message: "You are outside school premises",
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
      return res.status(400).json({
        message: "Attendance already marked today",
      });
    }

    const attendance = await db.Attendance.create({
      TeacherId: teacherId,
      date: today,
      checkInTime: new Date().toTimeString().split(" ")[0],
      latitude: teacherLat,
      longitude: teacherLon,
      status: "PRESENT",
    });

    res.status(201).json({
      message: "Attendance marked successfully",
      attendance,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error marking attendance" });
  }
};