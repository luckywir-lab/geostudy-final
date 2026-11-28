const router=require("express").Router();
const db=require("../config/db");
const {auth}=require("../middleware/auth");
router.post("/",auth(),async(req,res,next)=>{try{const p=req.body;if(p.comfort_score<1||p.comfort_score>5)return res.status(400).json({message:"Skor kenyamanan harus 1-5"});const [r]=await db.execute(`INSERT INTO place_reviews(place_id,user_id,noise_level,wifi_quality,comfort_score,crowd_level,comment,visit_datetime)
 VALUES (?,?,?,?,?,?,?,?)`,[p.place_id,req.user.id,p.noise_level,p.wifi_quality||"NOT_TESTED",p.comfort_score,p.crowd_level,p.comment||null,p.visit_datetime]);res.status(201).json({review_id:r.insertId,message:"Ulasan dikirim untuk moderasi"})}catch(e){next(e)}});
router.put("/:id",auth(),async(req,res,next)=>{try{const p=req.body;await db.execute(`UPDATE place_reviews SET noise_level=?,wifi_quality=?,comfort_score=?,crowd_level=?,comment=?,visit_datetime=?,moderation_status='PENDING' WHERE review_id=? AND user_id=?`,
[p.noise_level,p.wifi_quality,p.comfort_score,p.crowd_level,p.comment,p.visit_datetime,req.params.id,req.user.id]);res.json({message:"Ulasan diperbarui"})}catch(e){next(e)}});
router.delete("/:id",auth(),async(req,res,next)=>{try{await db.execute("DELETE FROM place_reviews WHERE review_id=? AND user_id=?",[req.params.id,req.user.id]);res.json({message:"Ulasan dihapus"})}catch(e){next(e)}});
module.exports=router;
