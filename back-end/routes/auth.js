const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const db = require("../config/db");

router.post("/register", async (req, res, next) => {
  try {
    const { full_name, email, password } = req.body;
    if (!full_name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "") || !/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password || ""))
      return res.status(400).json({ message:"Nama, email, dan password tidak valid" });
    const [exists] = await db.execute("SELECT user_id FROM users WHERE email=?", [email.trim().toLowerCase()]);
    if (exists.length) return res.status(409).json({ message:"Email sudah terdaftar" });
    const hash = await bcrypt.hash(password, 12);
    const [result] = await db.execute("INSERT INTO users(full_name,email,password_hash,role) VALUES (?,?,?,'USER')",
      [full_name.trim(),email.trim().toLowerCase(),hash]);
    res.status(201).json({ user_id: result.insertId, message:"Registrasi berhasil" });
  } catch (err) { next(err); }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const [rows] = await db.execute("SELECT * FROM users WHERE email=? AND account_status='ACTIVE'", [email?.trim().toLowerCase()]);
    if (!rows.length || !(await bcrypt.compare(password || "", rows[0].password_hash)))
      return res.status(401).json({ message:"Email atau password salah" });
    const payload = { id: rows[0].user_id, role: rows[0].role, name: rows[0].full_name };
    const token = jwt.sign(payload, process.env.JWT_SECRET || "geostudy-dev-secret", { expiresIn:"15m" });
    const refresh = jwt.sign(payload, process.env.JWT_REFRESH_SECRET || "geostudy-refresh-dev", { expiresIn:"7d" });
    const sessionId = crypto.randomUUID();
    await db.execute("INSERT INTO auth_sessions(session_id,user_id,refresh_token_hash,expires_at) VALUES (?,?,?,DATE_ADD(NOW(),INTERVAL 7 DAY))",
      [sessionId,rows[0].user_id,crypto.createHash("sha256").update(refresh).digest("hex")]);
    res.json({ token, refresh_token:refresh, user:{ id:rows[0].user_id,name:rows[0].full_name,email:rows[0].email,role:rows[0].role } });
  } catch (err) { next(err); }
});

router.post("/refresh", async (req,res,next) => {
  try {
    const refresh=req.body.refresh_token;
    const payload=jwt.verify(refresh, process.env.JWT_REFRESH_SECRET || "geostudy-refresh-dev");
    const hash=crypto.createHash("sha256").update(refresh).digest("hex");
    const [sessions]=await db.execute("SELECT session_id FROM auth_sessions WHERE refresh_token_hash=? AND revoked_at IS NULL AND expires_at>NOW()",[hash]);
    if(!sessions.length) return res.status(401).json({message:"Sesi tidak valid"});
    const token=jwt.sign({id:payload.id,role:payload.role,name:payload.name},process.env.JWT_SECRET || "geostudy-dev-secret",{expiresIn:"15m"});
    res.json({token});
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError || err instanceof jwt.TokenExpiredError) {
      return res.status(401).json({message:"Refresh token tidak valid"});
    }
    next(err);
  }
});

router.post("/logout", async (req, res, next) => {
  try {
    const refresh = req.body.refresh_token;
    if (refresh) {
      const hash = crypto.createHash("sha256").update(refresh).digest("hex");
      await db.execute("UPDATE auth_sessions SET revoked_at=NOW() WHERE refresh_token_hash=? AND revoked_at IS NULL", [hash]);
    }
    res.json({ message: "Sesi berhasil diakhiri" });
  } catch (err) { next(err); }
});

router.post("/forgot-password", async (req,res,next) => {
  try {
    const [rows]=await db.execute("SELECT user_id FROM users WHERE email=?", [req.body.email?.trim().toLowerCase()]);
    if (!rows.length) return res.status(404).json({message:"Email tidak terdaftar"});
    if (!process.env.SMTP_HOST) return res.status(503).json({message:"Layanan SMTP belum dikonfigurasi"});
    const token=crypto.randomBytes(32).toString("hex");
    const hash=crypto.createHash("sha256").update(token).digest("hex");
    await db.execute("INSERT INTO password_reset_tokens(user_id,token_hash,expires_at) VALUES (?,?,DATE_ADD(NOW(),INTERVAL 30 MINUTE))",
      [rows[0].user_id,hash]);
    res.json({message:"Jika email terdaftar, tautan reset telah dikirim"});
  } catch (err) { next(err); }
});

router.post("/reset-password", async (req,res,next) => {
  try {
    const {token,password}=req.body;
    if(!token||!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password||""))
      return res.status(400).json({message:"Token atau password baru tidak valid"});
    const hash=crypto.createHash("sha256").update(token).digest("hex");
    const [rows]=await db.execute("SELECT reset_id,user_id FROM password_reset_tokens WHERE token_hash=? AND used_at IS NULL AND expires_at>NOW()",[hash]);
    if(!rows.length)return res.status(400).json({message:"Token reset tidak valid atau telah kedaluwarsa"});
    await db.execute("UPDATE users SET password_hash=? WHERE user_id=?",[await bcrypt.hash(password,12),rows[0].user_id]);
    await db.execute("UPDATE password_reset_tokens SET used_at=NOW() WHERE reset_id=?",[rows[0].reset_id]);
    res.json({message:"Password berhasil direset"});
  } catch(err){next(err)}
});

module.exports=router;
