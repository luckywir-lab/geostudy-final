const router=require("express").Router();
const db=require("../config/db");
const {auth}=require("../middleware/auth");
router.post("/",auth(),async(req,res,next)=>{try{const p=req.body;await db.execute("INSERT INTO place_reports(user_id,place_id,reason,description) VALUES (?,?,?,?)",[req.user.id,p.place_id,p.reason,p.description]);res.status(201).json({message:"Laporan dikirim"})}catch(e){next(e)}});
router.get("/",auth(),async(req,res,next)=>{try{const [rows]=await db.query("SELECT * FROM place_reports WHERE user_id=? ORDER BY created_at DESC",[req.user.id]);res.json(rows)}catch(e){next(e)}});
module.exports=router;
