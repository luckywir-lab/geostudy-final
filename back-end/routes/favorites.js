const router=require("express").Router();
const db=require("../config/db");
const {auth}=require("../middleware/auth");
router.get("/",auth(),async(req,res,next)=>{try{const [rows]=await db.query(`SELECT sp.*,ST_X(location) longitude,ST_Y(location) latitude FROM user_favorites uf JOIN study_places sp ON sp.place_id=uf.place_id WHERE uf.user_id=? AND sp.verification_status!='INACTIVE'`,[req.user.id]);res.json(rows)}catch(e){next(e)}});
router.post("/:placeId",auth(),async(req,res,next)=>{try{await db.execute("INSERT IGNORE INTO user_favorites(user_id,place_id) VALUES (?,?)",[req.user.id,req.params.placeId]);res.status(201).json({message:"Ditambahkan ke favorit"})}catch(e){next(e)}});
router.delete("/:placeId",auth(),async(req,res,next)=>{try{await db.execute("DELETE FROM user_favorites WHERE user_id=? AND place_id=?",[req.user.id,req.params.placeId]);res.json({message:"Dihapus dari favorit"})}catch(e){next(e)}});
module.exports=router;
