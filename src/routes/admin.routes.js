const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller");
const authMiddleware = require("../middleware/auth.middleware");
const { allowRoles } = require("../middleware/role.middleware");

// Protect all admin routes
router.use(authMiddleware);
router.use(allowRoles("ADMIN"));

/**
 * SCHOOL ROUTES
 */
router.post("/school", adminController.createSchool);
router.get("/schools", adminController.getSchools); // 👈 ADD THIS

/**
 * TEACHER ROUTES
 */
router.post("/teacher", adminController.addTeacher);

/**
 * REPORT ROUTES
 */
router.get("/report", adminController.getReport);
router.get("/export", adminController.exportCSV);

module.exports = router;