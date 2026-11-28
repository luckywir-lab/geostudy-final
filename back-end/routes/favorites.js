const router = require("express").Router();
const db = require("../config/db");
const { auth } = require("../middleware/auth");

router.get("/", auth(), async (req, res, next) => {
  try {
    const [rows] = await db.query(`SELECT sp.*,ST_Y(location) longitude,ST_X(location) latitude
      FROM user_favorites uf JOIN study_places sp ON sp.place_id=uf.place_id
      WHERE uf.user_id=? AND sp.verification_status!='INACTIVE'`, [req.user.id]);
    res.json(rows);
  } catch (err) { next(err); }
});

router.post("/:placeId", auth(), async (req, res, next) => {
  try {
    const [places] = await db.execute("SELECT place_id FROM study_places WHERE place_id=? AND verification_status!='INACTIVE'", [req.params.placeId]);
    if (!places.length) return res.status(404).json({ message: "Tempat belajar tidak ditemukan" });
    const [result] = await db.execute("INSERT IGNORE INTO user_favorites(user_id,place_id) VALUES (?,?)", [req.user.id, req.params.placeId]);
    res.status(result.affectedRows ? 201 : 200).json({ message: result.affectedRows ? "Ditambahkan ke favorit" : "Sudah ada di favorit" });
  } catch (err) { next(err); }
});

router.delete("/:placeId", auth(), async (req, res, next) => {
  try {
    await db.execute("DELETE FROM user_favorites WHERE user_id=? AND place_id=?", [req.user.id, req.params.placeId]);
    res.json({ message: "Dihapus dari favorit" });
  } catch (err) { next(err); }
});

module.exports = router;
