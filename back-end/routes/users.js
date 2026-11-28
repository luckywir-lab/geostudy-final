const router=require("express").Router();
const bcrypt=require("bcryptjs");
const db=require("../config/db");
const {auth}=require("../middleware/auth");
router.get("/me",auth(),async(req,res,next)=>{try{const [rows]=await db.query("SELECT user_id,full_name,email,role,account_status,created_at FROM users WHERE user_id=?",[req.user.id]);res.json(rows[0]||null)}catch(e){next(e)}});
router.put("/me",auth(),async(req,res,next)=>{try{await db.execute("UPDATE users SET full_name=? WHERE user_id=?",[req.body.full_name,req.user.id]);res.json({message:"Profil diperbarui"})}catch(e){next(e)}});
router.put("/password",auth(),async(req,res,next)=>{try{const [rows]=await db.query("SELECT password_hash FROM users WHERE user_id=?",[req.user.id]);if(!rows.length||!(await bcrypt.compare(req.body.old_password||"",rows[0].password_hash)))return res.status(400).json({message:"Password lama salah"});if(!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(req.body.new_password||""))return res.status(400).json({message:"Password baru minimal 8 karakter dan berisi huruf serta angka"});await db.execute("UPDATE users SET password_hash=? WHERE user_id=?",[await bcrypt.hash(req.body.new_password,12),req.user.id]);res.json({message:"Password diubah"})}catch(e){next(e)}});
router.get("/preferences",auth(),async(req,res,next)=>{try{const [rows]=await db.query("SELECT * FROM user_preferences WHERE user_id=?",[req.user.id]);res.json(rows[0]||null)}catch(e){next(e)}});
router.put("/preferences",auth(),async(req,res,next)=>{try{const p=req.body;await db.execute(`INSERT INTO user_preferences(user_id,language,theme,preferred_category,preferred_radius_km,prefer_quiet,prefer_wifi)
 VALUES (?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE language=VALUES(language),theme=VALUES(theme),preferred_category=VALUES(preferred_category),
 preferred_radius_km=VALUES(preferred_radius_km),prefer_quiet=VALUES(prefer_quiet),prefer_wifi=VALUES(prefer_wifi)`,
[req.user.id,p.language||"id",p.theme||"SYSTEM",p.preferred_category||null,p.preferred_radius_km||5,p.prefer_quiet?1:0,p.prefer_wifi?1:0]);res.json({message:"Preferensi disimpan"})}catch(e){next(e)}});
module.exports=router;
