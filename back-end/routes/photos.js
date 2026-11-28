const router=require("express").Router();
const multer=require("multer");
const path=require("path");
const fs=require("fs");
const crypto=require("crypto");
const db=require("../config/db");
const {auth}=require("../middleware/auth");
const dir=path.join(__dirname,"..","uploads");if(!fs.existsSync(dir))fs.mkdirSync(dir,{recursive:true});
const extensions={"image/jpeg":".jpg","image/png":".png","image/webp":".webp"};
const storage=multer.diskStorage({
 destination:(req,file,cb)=>cb(null,dir),
 filename:(req,file,cb)=>cb(null,`${crypto.randomUUID()}${extensions[file.mimetype]||""}`)
});
const upload=multer({storage,limits:{fileSize:5*1024*1024},fileFilter:(req,file,cb)=>cb(null,Boolean(extensions[file.mimetype]))});
router.post("/",auth(),upload.single("photo"),async(req,res,next)=>{
 try{
  if(!req.file)return res.status(400).json({message:"File foto tidak valid"});
  const placeId=Number(req.body.place_id);
  if(!Number.isInteger(placeId)||placeId<1){
   await fs.promises.unlink(req.file.path);
   return res.status(400).json({message:"Tempat belajar tidak valid"});
  }
  const [places]=await db.execute("SELECT place_id FROM study_places WHERE place_id=? AND verification_status!='INACTIVE'",[placeId]);
  if(!places.length){
   await fs.promises.unlink(req.file.path);
   return res.status(404).json({message:"Tempat belajar tidak ditemukan"});
  }
  const url="/uploads/"+req.file.filename;
  await db.execute("INSERT INTO place_photos(place_id,user_id,photo_url,caption) VALUES (?,?,?,?)",
   [placeId,req.user.id,url,req.body.caption||null]);
  res.status(201).json({photo_url:url,message:"Foto dikirim untuk moderasi"});
 }catch(err){
  if(req.file){
   try{await fs.promises.unlink(req.file.path)}
   catch(cleanupError){if(cleanupError.code!=="ENOENT")console.error("Gagal menghapus berkas foto sementara:",cleanupError)}
  }
  next(err);
 }
});
module.exports=router;
