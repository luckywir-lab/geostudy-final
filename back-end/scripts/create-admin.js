require("dotenv").config({path:require("path").join(__dirname,"..",".env")});
const bcrypt=require("bcryptjs");
const db=require("../config/db");

async function main(){
  const name=process.env.ADMIN_NAME||"Administrator GeoStudy";
  const email=process.env.ADMIN_EMAIL;
  const password=process.env.ADMIN_PASSWORD;
  if(!email||!password) throw new Error("Set ADMIN_EMAIL dan ADMIN_PASSWORD pada environment");
  if(password.length<8) throw new Error("ADMIN_PASSWORD minimal 8 karakter");
  const hash=await bcrypt.hash(password,12);
  await db.execute("INSERT INTO users(full_name,email,password_hash,role) VALUES (?,?,?,'ADMIN') ON DUPLICATE KEY UPDATE full_name=VALUES(full_name),password_hash=VALUES(password_hash),role='ADMIN'",[name,email.toLowerCase(),hash]);
  console.log("Akun ADMIN dibuat/diperbarui:",email);
  process.exit(0);
}
main().catch(e=>{console.error(e.message);process.exit(1)});
