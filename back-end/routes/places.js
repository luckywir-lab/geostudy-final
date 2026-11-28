const router = require("express").Router();
const db = require("../config/db");
const { auth } = require("../middleware/auth");

router.get("/", async (req, res, next) => {
  try {
    const { search = "", category, radius, lat, lng, limit = 50 } = req.query;
    const params = [];
    let where = "sp.verification_status = 'VERIFIED'";
    if (search) {
      where += " AND (sp.place_name LIKE ? OR sp.address LIKE ? OR sp.kelurahan LIKE ?)";
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (category) { where += " AND sp.category = ?"; params.push(category); }
    let distance = "NULL";
    if (lat && lng) {
      distance = "ST_Distance_Sphere(sp.location, ST_SRID(Point(?, ?), 4326))";
      params.push(lng, lat);
    }
    let sql = `SELECT sp.place_id, sp.place_name, sp.category, sp.address, sp.kelurahan,
      sp.description, sp.opening_hours, sp.price_range, sp.verification_status,
      ST_X(sp.location) longitude, ST_Y(sp.location) latitude,
      ${distance} distance_meters,
      COUNT(DISTINCT CASE WHEN pr.moderation_status='APPROVED' THEN pr.review_id END) review_count,
      AVG(CASE WHEN pr.moderation_status='APPROVED' THEN pr.comfort_score END) comfort_score
      FROM study_places sp
      LEFT JOIN place_reviews pr ON pr.place_id=sp.place_id
      WHERE ${where}
      GROUP BY sp.place_id`;
    if (lat && lng && radius) {
      sql += " HAVING distance_meters IS NULL OR distance_meters <= ?";
      params.push(Number(radius) * 1000);
    }
    sql += " ORDER BY distance_meters IS NULL, distance_meters ASC LIMIT ?";
    params.push(Math.min(Number(limit) || 50, 100));
    const [rows] = await db.query(sql, params);
    res.json({ data: rows, count: rows.length });
  } catch (err) { next(err); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const [places] = await db.query(`SELECT sp.*, ST_X(location) longitude, ST_Y(location) latitude
      FROM study_places sp WHERE place_id=? AND verification_status!='INACTIVE'`, [req.params.id]);
    if (!places.length) return res.status(404).json({ message: "Tempat belajar tidak ditemukan" });
    const place = places[0];
    const [facilities] = await db.query("SELECT * FROM place_facilities WHERE place_id=?", [req.params.id]);
    const [reviews] = await db.query(`SELECT pr.*, u.full_name FROM place_reviews pr JOIN users u ON u.user_id=pr.user_id
      WHERE pr.place_id=? AND pr.moderation_status='APPROVED' ORDER BY pr.visit_datetime DESC`, [req.params.id]);
    const [photos] = await db.query(`SELECT pp.*, u.full_name FROM place_photos pp JOIN users u ON u.user_id=pp.user_id
      WHERE pp.place_id=? AND pp.moderation_status='APPROVED' ORDER BY pp.uploaded_at DESC`, [req.params.id]);
    res.json({ ...place, facilities, reviews, photos });
  } catch (err) { next(err); }
});

router.post("/", auth("ADMIN"), async (req, res, next) => {
  try {
    const p = req.body;
    const [result] = await db.execute(`INSERT INTO study_places
      (place_name,category,address,kelurahan,description,location,opening_hours,price_range,verification_status,verified_by,verified_at)
      VALUES (?,?,?,?,?,ST_SRID(Point(?,?),4326),?,?,?,? ,?)`,
      [p.place_name,p.category,p.address,p.kelurahan||null,p.description||null,p.longitude,p.latitude,
       p.opening_hours||null,p.price_range||"UNKNOWN",p.verification_status||"PENDING",req.user.id,new Date()]);
    res.status(201).json({ place_id: result.insertId });
  } catch (err) { next(err); }
});

router.put("/:id", auth("ADMIN"), async (req, res, next) => {
  try {
    const p=req.body;
    await db.execute(`UPDATE study_places SET place_name=?,category=?,address=?,kelurahan=?,description=?,
      location=ST_SRID(Point(?,?),4326),opening_hours=?,price_range=?,verification_status=?,
      verified_by=?,verified_at=CASE WHEN ?='VERIFIED' THEN NOW() ELSE verified_at END WHERE place_id=?`,
      [p.place_name,p.category,p.address,p.kelurahan||null,p.description||null,p.longitude,p.latitude,
       p.opening_hours||null,p.price_range||"UNKNOWN",p.verification_status||"PENDING",req.user.id,p.verification_status||"PENDING",req.params.id]);
    res.json({ message:"Tempat belajar diperbarui" });
  } catch (err) { next(err); }
});

module.exports = router;
