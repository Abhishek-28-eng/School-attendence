const db = require("../models");
const haversine = require("../utils/haversine");

exports.markAttendance = async (req, res) => {
  const { latitude, longitude } = req.body;

  const today = new Date().toISOString().split("T")[0];

  const existing = await db.Attendance.findOne({
    where: { TeacherId: req.user.id, date: today },
  });

  if (existing)
    return res.status(400).json({ message: "Already marked" });

  const teacher = await db.Teacher.findByPk(req.user.id, {
    include: db.School,
  });

  const distance = haversine(
    latitude,
    longitude,
    teacher.School.latitude,
    teacher.School.longitude
  );

  if (distance > 100)
    return res.status(400).json({ message: "Outside school range" });

  await db.Attendance.create({
    TeacherId: req.user.id,
    date: today,
    checkInTime: new Date(),
    latitude,
    longitude,
  });

  res.json({ message: "Attendance marked" });
};

