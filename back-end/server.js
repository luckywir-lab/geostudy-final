require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/places", require("./routes/places"));
app.use("/api/favorites", require("./routes/favorites"));
app.use("/api/reviews", require("./routes/reviews"));
app.use("/api/photos", require("./routes/photos"));
app.use("/api/submissions", require("./routes/submissions"));
app.use("/api/reports", require("./routes/reports"));
app.use("/api/notifications", require("./routes/notifications"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/users", require("./routes/users"));

app.get("/api/health", async (req, res, next) => {
  try {
    const db = require("./config/db");
    await db.query("SELECT 1");
    res.json({ status: "ok", database: "mysql" });
  } catch (err) { next(err); }
});
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Terjadi kesalahan server" });
});

const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`GeoStudy API running on http://localhost:${port}`));
