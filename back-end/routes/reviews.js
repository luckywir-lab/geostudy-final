const router = require("express").Router();
const db = require("../config/db");
const { auth } = require("../middleware/auth");

const noiseLevels = new Set(["VERY_QUIET", "QUIET", "MODERATE", "NOISY", "VERY_NOISY"]);
const wifiQualities = new Set(["NONE", "POOR", "FAIR", "GOOD", "EXCELLENT", "NOT_TESTED"]);
const crowdLevels = new Set(["EMPTY", "LOW", "MODERATE", "CROWDED", "VERY_CROWDED"]);

function validateReview(review) {
  return review && noiseLevels.has(review.noise_level) &&
    wifiQualities.has(review.wifi_quality || "NOT_TESTED") &&
    crowdLevels.has(review.crowd_level) &&
    Number.isInteger(Number(review.comfort_score)) &&
    Number(review.comfort_score) >= 1 && Number(review.comfort_score) <= 5 &&
    review.visit_datetime;
}

router.get("/mine", auth(), async (req, res, next) => {
  try {
    const [rows] = await db.query(`SELECT pr.*,sp.place_name FROM place_reviews pr
      JOIN study_places sp ON sp.place_id=pr.place_id
      WHERE pr.user_id=? ORDER BY pr.created_at DESC`, [req.user.id]);
    res.json(rows);
  } catch (err) { next(err); }
});

router.post("/", auth(), async (req, res, next) => {
  try {
    const p = req.body;
    if (!p.place_id || !validateReview(p)) {
      return res.status(400).json({ message: "Data ulasan tidak valid; skor kenyamanan harus 1–5" });
    }
    const [place] = await db.execute("SELECT place_id FROM study_places WHERE place_id=? AND verification_status!='INACTIVE'", [p.place_id]);
    if (!place.length) return res.status(404).json({ message: "Tempat belajar tidak ditemukan" });

    const [result] = await db.execute(`INSERT INTO place_reviews
      (place_id,user_id,noise_level,wifi_quality,comfort_score,crowd_level,comment,visit_datetime)
      VALUES (?,?,?,?,?,?,?,?)`,
    [p.place_id, req.user.id, p.noise_level, p.wifi_quality || "NOT_TESTED", p.comfort_score,
      p.crowd_level, p.comment || null, p.visit_datetime]);
    res.status(201).json({ review_id: result.insertId, message: "Ulasan dikirim untuk moderasi" });
  } catch (err) { next(err); }
});

router.put("/:id", auth(), async (req, res, next) => {
  try {
    const p = req.body;
    if (!validateReview(p)) return res.status(400).json({ message: "Data ulasan tidak valid" });
    const [result] = await db.execute(`UPDATE place_reviews SET noise_level=?,wifi_quality=?,comfort_score=?,
      crowd_level=?,comment=?,visit_datetime=?,moderation_status='PENDING'
      WHERE review_id=? AND user_id=?`,
    [p.noise_level, p.wifi_quality || "NOT_TESTED", p.comfort_score, p.crowd_level,
      p.comment || null, p.visit_datetime, req.params.id, req.user.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Ulasan tidak ditemukan" });
    res.json({ message: "Ulasan diperbarui dan dikirim untuk moderasi" });
  } catch (err) { next(err); }
});

router.delete("/:id", auth(), async (req, res, next) => {
  try {
    const [result] = await db.execute("DELETE FROM place_reviews WHERE review_id=? AND user_id=?", [req.params.id, req.user.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Ulasan tidak ditemukan" });
    res.json({ message: "Ulasan dihapus" });
  } catch (err) { next(err); }
});

module.exports = router;
