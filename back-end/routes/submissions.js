const router = require("express").Router();
const db = require("../config/db");
const { auth } = require("../middleware/auth");
const { normalizePlace } = require("./place-validation");

router.post("/", auth(), async (req, res, next) => {
  try {
    const { value: p, error } = normalizePlace({ ...req.body, verification_status: "PENDING" });
    if (error) return res.status(400).json({ message: error });

    const [duplicates] = await db.execute(`SELECT place_id FROM study_places
      WHERE LOWER(place_name)=LOWER(?) AND ST_Distance_Sphere(location,ST_SRID(Point(?,?),4326))<50 LIMIT 1`,
    [p.place_name, p.longitude, p.latitude]);
    if (duplicates.length) return res.status(409).json({ message: "Lokasi serupa sudah terdaftar" });

    const [result] = await db.execute(`INSERT INTO place_submissions
      (user_id,place_name,category,address,kelurahan,description,location,opening_hours,price_range)
      VALUES (?,?,?,?,?,?,ST_SRID(Point(?,?),4326),?,?)`,
    [req.user.id, p.place_name, p.category, p.address, p.kelurahan, p.description,
      p.longitude, p.latitude, p.opening_hours, p.price_range]);
    res.status(201).json({ submission_id: result.insertId, message: "Pengajuan dikirim" });
  } catch (err) { next(err); }
});

router.get("/", auth(), async (req, res, next) => {
  try {
    const [rows] = await db.query(`SELECT ps.*,ST_Y(location) longitude,ST_X(location) latitude
      FROM place_submissions ps WHERE user_id=? ORDER BY created_at DESC`, [req.user.id]);
    res.json(rows);
  } catch (err) { next(err); }
});

module.exports = router;
