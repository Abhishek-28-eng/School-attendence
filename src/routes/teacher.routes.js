const express = require("express");
const router = express.Router();
const teacherController = require("../controllers/teacher.controller");
const authMiddleware = require("../middleware/auth.middleware");
const { allowRoles } = require("../middleware/role.middleware");

router.use(authMiddleware);
router.use(allowRoles("TEACHER"));

router.post("/mark-attendance", teacherController.markAttendance);
router.get("/history", teacherController.getHistory);

module.exports = router;