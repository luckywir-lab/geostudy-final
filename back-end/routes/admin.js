const router=require("express").Router();
const db=require("../config/db");
const {auth}=require("../middleware/auth");
router.use(auth("ADMIN"));
router.get("/stats",async(req,res,next)=>{try{const [rows]=await db.query(`SELECT
(SELECT COUNT(*) FROM users) users_total,
(SELECT COUNT(*) FROM study_places) places_total,
(SELECT COUNT(*) FROM study_places WHERE verification_status='VERIFIED') places_verified,
(SELECT COUNT(*) FROM study_places WHERE verification_status='PENDING') places_pending,
(SELECT COUNT(*) FROM study_places WHERE verification_status='INACTIVE') places_inactive,
(SELECT COUNT(*) FROM place_reviews) reviews_total,
(SELECT COUNT(*) FROM place_photos) photos_total,
(SELECT COUNT(*) FROM place_submissions) submissions_total,
(SELECT COUNT(*) FROM place_reports) reports_total`);res.json(rows[0])}catch(e){next(e)}});
router.get("/categories",async(req,res,next)=>{try{const [rows]=await db.query("SELECT category,COUNT(*) total FROM study_places GROUP BY category");res.json(rows)}catch(e){next(e)}});
router.get("/users",async(req,res,next)=>{try{const [rows]=await db.query("SELECT user_id,full_name,email,role,account_status,created_at FROM users ORDER BY created_at DESC");res.json(rows)}catch(e){next(e)}});
router.put("/users/:id/status",async(req,res,next)=>{try{await db.execute("UPDATE users SET account_status=? WHERE user_id=?",[req.body.account_status,req.params.id]);res.json({message:"Status pengguna diperbarui"})}catch(e){next(e)}});
router.get("/submissions",async(req,res,next)=>{try{const [rows]=await db.query("SELECT ps.*,u.full_name FROM place_submissions ps JOIN users u ON u.user_id=ps.user_id ORDER BY ps.created_at DESC");res.json(rows)}catch(e){next(e)}});
router.post("/submissions/:id/approve",async(req,res,next)=>{const conn=await db.getConnection();try{await conn.beginTransaction();const [rows]=await conn.execute("SELECT ps.*,ST_X(location) longitude,ST_Y(location) latitude FROM place_submissions ps WHERE submission_id=? AND status='PENDING' FOR UPDATE",[req.params.id]);if(!rows.length){await conn.rollback();return res.status(409).json({message:"Pengajuan sudah diproses"})}const p=rows[0];const [dup]=await conn.execute("SELECT place_id FROM study_places WHERE place_name=? AND ST_Distance_Sphere(location,ST_SRID(Point(?,?),4326))<50 LIMIT 1",[p.place_name,p.longitude,p.latitude]);if(dup.length){await conn.rollback();return res.status(409).json({message:"Lokasi serupa sudah ada"})}const [created]=await conn.execute(`INSERT INTO study_places(place_name,category,address,kelurahan,description,location,opening_hours,price_range,verification_status,verified_by,verified_at)
VALUES (?,?,?,?,?,ST_SRID(Point(?,?),4326),?,?, 'PENDING',?,NOW())`,
[p.place_name,p.category,p.address,p.kelurahan,p.description,p.longitude,p.latitude,p.opening_hours,p.price_range,req.user.id]);await conn.execute("UPDATE place_submissions SET status='APPROVED',reviewed_by=?,reviewed_at=NOW(),approved_place_id=? WHERE submission_id=?",[req.user.id,created.insertId,p.submission_id]);await conn.execute("INSERT INTO notifications(user_id,type,title,message,reference_id) VALUES (?,'SUBMISSION','Pengajuan disetujui','Lokasi yang Anda ajukan telah disetujui dan menunggu verifikasi lapangan.',?)",[p.user_id,created.insertId]);await conn.commit();res.json({place_id:created.insertId,message:"Pengajuan disetujui"})}catch(e){await conn.rollback();next(e)}finally{conn.release()}});
router.get("/reviews",async(req,res,next)=>{try{const [rows]=await db.query("SELECT pr.*,u.full_name,sp.place_name FROM place_reviews pr JOIN users u ON u.user_id=pr.user_id JOIN study_places sp ON sp.place_id=pr.place_id ORDER BY pr.created_at DESC");res.json(rows)}catch(e){next(e)}});
router.put("/reviews/:id/moderate",async(req,res,next)=>{try{await db.execute("UPDATE place_reviews SET moderation_status=?,moderated_by=?,moderated_at=NOW(),moderation_notes=? WHERE review_id=?",[req.body.status,req.user.id,req.body.notes||null,req.params.id]);res.json({message:"Ulasan dimoderasi"})}catch(e){next(e)}});
router.get("/reports",async(req,res,next)=>{try{const [rows]=await db.query("SELECT pr.*,u.full_name,sp.place_name FROM place_reports pr JOIN users u ON u.user_id=pr.user_id JOIN study_places sp ON sp.place_id=pr.place_id ORDER BY pr.created_at DESC");res.json(rows)}catch(e){next(e)}});
router.put("/reports/:id",async(req,res,next)=>{try{await db.execute("UPDATE place_reports SET status=?,handled_by=?,handled_at=NOW(),admin_notes=? WHERE report_id=?",[req.body.status,req.user.id,req.body.notes||null,req.params.id]);res.json({message:"Laporan diperbarui"})}catch(e){next(e)}});
module.exports=router;
