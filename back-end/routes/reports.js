const router = require("express").Router();
const db = require("../config/db");
const { auth } = require("../middleware/auth");

const reasons = new Set(["WRONG_LOCATION", "WRONG_FACILITY", "WRONG_HOURS", "CLOSED", "OTHER"]);

router.post("/", auth(), async (req, res, next) => {
  try {
    const { place_id, reason, description } = req.body;
    const placeId = Number(place_id);
    const reportDescription = typeof description === "string" ? description.trim() : "";
    if (!Number.isInteger(placeId) || placeId < 1 || !reasons.has(reason) ||
        !reportDescription || reportDescription.length > 3000) {
      return res.status(400).json({ message: "Data laporan tidak valid" });
    }

    const [places] = await db.execute(
      "SELECT place_id FROM study_places WHERE place_id=? AND verification_status!='INACTIVE'",
      [placeId]
    );
    if (!places.length) return res.status(404).json({ message: "Tempat belajar tidak ditemukan" });

    const [result] = await db.execute(
      "INSERT INTO place_reports(user_id,place_id,reason,description) VALUES (?,?,?,?)",
      [req.user.id, placeId, reason, reportDescription]
    );
    res.status(201).json({ report_id: result.insertId, message: "Laporan dikirim" });
  } catch (err) { next(err); }
});

router.get("/", auth(), async (req, res, next) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM place_reports WHERE user_id=? ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json(rows);
  } catch (err) { next(err); }
});

module.exports = router;
