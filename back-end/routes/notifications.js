const router=require("express").Router();
const db=require("../config/db");
const {auth}=require("../middleware/auth");
router.get("/",auth(),async(req,res,next)=>{try{const [rows]=await db.query("SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC",[req.user.id]);res.json(rows)}catch(e){next(e)}});
router.put("/:id/read",auth(),async(req,res,next)=>{try{await db.execute("UPDATE notifications SET read_at=NOW() WHERE notification_id=? AND user_id=?",[req.params.id,req.user.id]);res.json({message:"Ditandai dibaca"})}catch(e){next(e)}});
router.put("/read-all",auth(),async(req,res,next)=>{try{await db.execute("UPDATE notifications SET read_at=NOW() WHERE user_id=? AND read_at IS NULL",[req.user.id]);res.json({message:"Semua notifikasi ditandai dibaca"})}catch(e){next(e)}});
module.exports=router;
