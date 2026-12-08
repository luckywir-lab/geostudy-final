const router = require("express").Router();
const db = require("../config/db");
const { auth } = require("../middleware/auth");
const { normalizePlace } = require("./place-validation");

router.get("/", async (req, res, next) => {
  try {
    const { search = "", category, radius, lat, lng, limit = 50 } = req.query;
    const hasLat = lat !== undefined;
    const hasLng = lng !== undefined;
    if (hasLat !== hasLng) return res.status(400).json({ message: "Latitude dan longitude harus dikirim bersama" });

    const params = [];
    let distance = "NULL";
    if (hasLat) {
      const latitude = Number(lat);
      const longitude = Number(lng);
      if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
          !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
        return res.status(400).json({ message: "Koordinat tidak valid" });
      }
      distance = "ST_Distance_Sphere(sp.location, ST_SRID(Point(?, ?), 4326))";
      params.push(longitude, latitude);
    }

    const whereParams = [];
    let where = "sp.verification_status != 'INACTIVE'";
    if (typeof search === "string" && search.trim()) {
      where += " AND (sp.place_name LIKE ? OR sp.address LIKE ? OR sp.kelurahan LIKE ?)";
      const term = `%${search.trim()}%`;
      whereParams.push(term, term, term);
    }
    if (category) {
      where += " AND sp.category = ?";
      whereParams.push(category);
    }

    let sql = `SELECT sp.place_id, sp.place_name, sp.category, sp.address, sp.kelurahan,
      sp.description, sp.opening_hours, sp.price_range, sp.verification_status,
      sp.source_name, sp.source_url,
      ST_Y(sp.location) longitude, ST_X(sp.location) latitude,
      (SELECT pp.photo_url FROM place_photos pp
       WHERE pp.place_id=sp.place_id AND pp.moderation_status='APPROVED'
       ORDER BY pp.uploaded_at DESC LIMIT 1) photo_url,
      ${distance} distance_meters,
      COUNT(DISTINCT CASE WHEN pr.moderation_status='APPROVED' THEN pr.review_id END) review_count,
      AVG(CASE WHEN pr.moderation_status='APPROVED' THEN pr.comfort_score END) comfort_score
      FROM study_places sp
      LEFT JOIN place_reviews pr ON pr.place_id=sp.place_id
      WHERE ${where}
      GROUP BY sp.place_id`;
    params.push(...whereParams);

    if (radius !== undefined) {
      const radiusKm = Number(radius);
      if (!hasLat || !Number.isFinite(radiusKm) || radiusKm <= 0 || radiusKm > 50) {
        return res.status(400).json({ message: "Radius harus 0–50 km dan memerlukan koordinat" });
      }
      sql += " HAVING distance_meters <= ?";
      params.push(radiusKm * 1000);
    }

    const pageSize = Number(limit);
    if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
      return res.status(400).json({ message: "Limit harus berupa bilangan bulat 1–100" });
    }
    sql += " ORDER BY distance_meters IS NULL, distance_meters ASC, sp.place_name ASC LIMIT ?";
    params.push(pageSize);

    const [rows] = await db.query(sql, params);
    res.json({ data: rows, count: rows.length });
  } catch (err) { next(err); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const [places] = await db.query(`SELECT sp.*, ST_Y(location) longitude, ST_X(location) latitude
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
    const { value: p, error } = normalizePlace(req.body);
    if (error) return res.status(400).json({ message: error });
    if (p.verification_status === "VERIFIED" && !p.source_url) {
      return res.status(400).json({ message: "Tambahkan sumber informasi sebelum menandai tempat terverifikasi" });
    }
    const [duplicates] = await db.execute(`SELECT place_id FROM study_places
      WHERE LOWER(place_name)=LOWER(?) AND ST_Distance_Sphere(location,ST_SRID(Point(?,?),4326)) < 50 LIMIT 1`,
    [p.place_name, p.longitude, p.latitude]);
    if (duplicates.length) return res.status(409).json({ message: "Lokasi serupa sudah ada" });

    const isVerified = p.verification_status === "VERIFIED";
    const [result] = await db.execute(`INSERT INTO study_places
      (place_name,category,address,kelurahan,description,location,opening_hours,price_range,
       verification_status,verified_by,verified_at,source_name,source_url)
      VALUES (?,?,?,?,?,ST_SRID(Point(?,?),4326),?,?,?,?,?,?,?)`,
    [p.place_name, p.category, p.address, p.kelurahan, p.description, p.longitude, p.latitude,
      p.opening_hours, p.price_range, p.verification_status, isVerified ? req.user.id : null,
      isVerified ? new Date() : null, p.source_name, p.source_url]);
    res.status(201).json({ place_id: result.insertId });
  } catch (err) { next(err); }
});

router.put("/:id", auth("ADMIN"), async (req, res, next) => {
  try {
    const { value: p, error } = normalizePlace(req.body);
    if (error) return res.status(400).json({ message: error });
    if (p.verification_status === "VERIFIED" && !p.source_url) {
      return res.status(400).json({ message: "Tambahkan sumber informasi sebelum menandai tempat terverifikasi" });
    }
    const [duplicates] = await db.execute(`SELECT place_id FROM study_places
      WHERE place_id<>? AND LOWER(place_name)=LOWER(?)
        AND ST_Distance_Sphere(location,ST_SRID(Point(?,?),4326)) < 50 LIMIT 1`,
    [req.params.id, p.place_name, p.longitude, p.latitude]);
    if (duplicates.length) return res.status(409).json({ message: "Lokasi serupa sudah ada" });

    const isVerified = p.verification_status === "VERIFIED";
    const [result] = await db.execute(`UPDATE study_places SET place_name=?,category=?,address=?,kelurahan=?,description=?,
      location=ST_SRID(Point(?,?),4326),opening_hours=?,price_range=?,verification_status=?,
      verified_by=?,verified_at=?,source_name=?,source_url=? WHERE place_id=?`,
    [p.place_name, p.category, p.address, p.kelurahan, p.description, p.longitude, p.latitude,
      p.opening_hours, p.price_range, p.verification_status, isVerified ? req.user.id : null,
      isVerified ? new Date() : null, p.source_name, p.source_url, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Tempat belajar tidak ditemukan" });
    res.json({ message: "Tempat belajar diperbarui" });
  } catch (err) { next(err); }
});

router.put("/:id/verify", auth("ADMIN"), async (req, res, next) => {
  try {
    const placeId = Number(req.params.id);
    if (!Number.isInteger(placeId) || placeId < 1) {
      return res.status(400).json({ message: "ID tempat tidak valid" });
    }

    const [places] = await db.execute(
      "SELECT verification_status,source_url FROM study_places WHERE place_id=?",
      [placeId]
    );
    if (!places.length) return res.status(404).json({ message: "Tempat belajar tidak ditemukan" });
    if (places[0].verification_status === "INACTIVE") {
      return res.status(409).json({ message: "Tempat yang tidak aktif tidak dapat diverifikasi" });
    }
    if (places[0].verification_status === "VERIFIED") {
      return res.json({ message: "Tempat sudah terverifikasi" });
    }

    let sourceUrl;
    try { sourceUrl = new URL(places[0].source_url); } catch {}
    if (!sourceUrl || !["http:", "https:"].includes(sourceUrl.protocol)) {
      return res.status(400).json({ message: "Tambahkan sumber informasi yang valid sebelum verifikasi" });
    }

    const [result] = await db.execute(
      `UPDATE study_places SET verification_status='VERIFIED',verified_by=?,verified_at=NOW()
       WHERE place_id=? AND verification_status='PENDING'`,
      [req.user.id, placeId]
    );
    if (!result.affectedRows) return res.status(409).json({ message: "Status tempat berubah; muat ulang daftar" });
    res.json({ message: "Tempat berhasil diverifikasi" });
  } catch (err) { next(err); }
});

router.put("/:id/unverify", auth("ADMIN"), async (req, res, next) => {
  try {
    const placeId = Number(req.params.id);
    if (!Number.isInteger(placeId) || placeId < 1) {
      return res.status(400).json({ message: "ID tempat tidak valid" });
    }

    const [places] = await db.execute(
      "SELECT verification_status FROM study_places WHERE place_id=?",
      [placeId]
    );
    if (!places.length) return res.status(404).json({ message: "Tempat belajar tidak ditemukan" });
    if (places[0].verification_status === "INACTIVE") {
      return res.status(409).json({ message: "Tempat yang tidak aktif tidak dapat diubah status verifikasinya" });
    }
    if (places[0].verification_status === "PENDING") {
      return res.json({ message: "Tempat sudah berstatus menunggu verifikasi" });
    }

    const [result] = await db.execute(
      `UPDATE study_places SET verification_status='PENDING',verified_by=NULL,verified_at=NULL
       WHERE place_id=? AND verification_status='VERIFIED'`,
      [placeId]
    );
    if (!result.affectedRows) return res.status(409).json({ message: "Status tempat berubah; muat ulang daftar" });
    res.json({ message: "Verifikasi tempat berhasil dibatalkan" });
  } catch (err) { next(err); }
});

router.delete("/:id", auth("ADMIN"), async (req, res, next) => {
  try {
    const [result] = await db.execute("UPDATE study_places SET verification_status='INACTIVE' WHERE place_id=?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Tempat belajar tidak ditemukan" });
    res.json({ message: "Tempat belajar dinonaktifkan" });
  } catch (err) { next(err); }
});

module.exports = router;
