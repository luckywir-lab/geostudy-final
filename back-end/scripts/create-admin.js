require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const bcrypt = require("bcryptjs");
const db = require("../config/db");

function readAdminInput(env = process.env) {
  const name = typeof env.ADMIN_NAME === "string" && env.ADMIN_NAME.trim()
    ? env.ADMIN_NAME.trim()
    : "Administrator GeoStudy";
  const email = typeof env.ADMIN_EMAIL === "string" ? env.ADMIN_EMAIL.trim().toLowerCase() : "";
  const password = typeof env.ADMIN_PASSWORD === "string" ? env.ADMIN_PASSWORD : "";

  if (name.length > 100) throw new Error("ADMIN_NAME maksimal 100 karakter");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("ADMIN_EMAIL harus berupa alamat email yang valid");
  if (!/^(?=.*[A-Za-z])(?=.*\d).{12,}$/.test(password)) {
    throw new Error("ADMIN_PASSWORD minimal 12 karakter dan berisi huruf serta angka");
  }
  return { name, email, password };
}

async function createAdmin(input, database = db) {
  const { name, email, password } = input;
  const [existing] = await database.execute("SELECT user_id FROM users WHERE email=?", [email]);
  if (existing.length) {
    await database.execute("UPDATE users SET role='ADMIN' WHERE user_id=?", [existing[0].user_id]);
    return { created: false, userId: existing[0].user_id };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const [result] = await database.execute(
    "INSERT INTO users(full_name,email,password_hash,role) VALUES (?,?,?,'ADMIN')",
    [name, email, passwordHash]
  );
  return { created: true, userId: result.insertId };
}

async function main() {
  try {
    const input = readAdminInput();
    const result = await createAdmin(input);
    console.log(result.created ? "Akun admin berhasil dibuat." : "Akun yang sudah ada dipromosikan menjadi admin.");
    console.log(`Email: ${input.email}`);
  } finally {
    await db.end();
  }
}

if (require.main === module) {
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { createAdmin, readAdminInput };
