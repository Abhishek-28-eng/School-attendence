const cron = require("node-cron");
const db = require("../models");

cron.schedule("0 10 * * *", async () => {
  const today = new Date().toISOString().split("T")[0];

  const teachers = await db.Teacher.findAll();

  for (let teacher of teachers) {
    const exists = await db.Attendance.findOne({
      where: { TeacherId: teacher.id, date: today },
    });

    if (!exists) {
      await db.Attendance.create({
        TeacherId: teacher.id,
        date: today,
        status: "ABSENT",
      });
    }
  }
});