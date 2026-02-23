const express = require("express");
const router = express.Router();
const attendanceController = require("../controllers/attendance.controller");
const authMiddleware = require("../middleware/auth.middleware");

router.post("/mark", authMiddleware, attendanceController.markAttendance);

module.exports = router;