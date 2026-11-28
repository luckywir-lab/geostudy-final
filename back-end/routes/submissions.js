const router=require("express").Router();
const db=require("../config/db");
const {auth}=require("../middleware/auth");
router.post("/",auth(),async(req,res,next)=>{try{const p=req.body;const [r]=await db.execute(`INSERT INTO place_submissions(user_id,place_name,category,address,kelurahan,description,location,opening_hours,price_range)
 VALUES (?,?,?,?,?,?,ST_SRID(Point(?,?),4326),?,?)`,[req.user.id,p.place_name,p.category,p.address,p.kelurahan||null,p.description||null,p.longitude,p.latitude,p.opening_hours||null,p.price_range||"UNKNOWN"]);res.status(201).json({submission_id:r.insertId,message:"Pengajuan dikirim"})}catch(e){next(e)}});
router.get("/",auth(),async(req,res,next)=>{try{const [rows]=await db.query("SELECT * FROM place_submissions WHERE user_id=? ORDER BY created_at DESC",[req.user.id]);res.json(rows)}catch(e){next(e)}});
module.exports=router;
