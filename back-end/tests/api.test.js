const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const { normalizePlace } = require("../routes/place-validation");
const { createAdmin, readAdminInput } = require("../scripts/create-admin");

const validPlace = {
  place_name: "Perpustakaan Sungailiat",
  category: "LIBRARY",
  address: "Jl. Jenderal Sudirman, Sungailiat",
  latitude: -1.86,
  longitude: 106.12
};

test("valid place coordinates and missing attributes normalize safely", () => {
  const { value, error } = normalizePlace(validPlace);
  assert.equal(error, undefined);
  assert.equal(value.latitude, -1.86);
  assert.equal(value.longitude, 106.12);
  assert.equal(value.price_range, "UNKNOWN");
  assert.equal(value.verification_status, "PENDING");
  assert.equal(value.source_url, null);
});

test("rejects coordinates outside geographic bounds", () => {
  assert.match(normalizePlace({ ...validPlace, latitude: 106.12 }).error, /Koordinat/);
  assert.match(normalizePlace({ ...validPlace, longitude: 190 }).error, /Koordinat/);
  assert.match(normalizePlace({ ...validPlace, latitude: null }).error, /Koordinat/);
  assert.match(normalizePlace({ ...validPlace, longitude: "" }).error, /Koordinat/);
});

test("rejects unknown categories and unsafe source protocols", () => {
  assert.match(normalizePlace({ ...validPlace, category: "HOTEL" }).error, /Kategori/);
  assert.match(normalizePlace({ ...validPlace, source_url: "javascript:alert(1)" }).error, /HTTP atau HTTPS/);
});

test("validates admin provisioning credentials without default passwords", () => {
  assert.throws(() => readAdminInput({ ADMIN_EMAIL: "admin@example.com" }), /ADMIN_PASSWORD/);
  assert.throws(() => readAdminInput({
    ADMIN_EMAIL: "admin@example.com",
    ADMIN_PASSWORD: "weakpass1"
  }), /12 karakter/);
  assert.deepEqual(readAdminInput({
    ADMIN_EMAIL: " Admin@Example.com ",
    ADMIN_PASSWORD: "secure-admin-pass-2026"
  }), {
    name: "Administrator GeoStudy",
    email: "admin@example.com",
    password: "secure-admin-pass-2026"
  });
});

test("admin provisioning creates hashed accounts and preserves existing passwords", async () => {
  const existingCalls = [];
  const existingDatabase = {
    async execute(sql, values) {
      existingCalls.push({ sql, values });
      return existingCalls.length === 1 ? [[{ user_id: 7 }], []] : [{ affectedRows: 1 }, []];
    }
  };
  assert.deepEqual(await createAdmin({
    name: "Administrator",
    email: "existing@example.com",
    password: "secure-admin-pass-2026"
  }, existingDatabase), { created: false, userId: 7 });
  assert.match(existingCalls[1].sql, /SET role='ADMIN'/);
  assert.doesNotMatch(existingCalls[1].sql, /password_hash/);

  const newCalls = [];
  const newDatabase = {
    async execute(sql, values) {
      newCalls.push({ sql, values });
      if (newCalls.length === 1) return [[], []];
      return [{ insertId: 42 }, []];
    }
  };
  assert.deepEqual(await createAdmin({
    name: "Administrator",
    email: "new@example.com",
    password: "secure-admin-pass-2026"
  }, newDatabase), { created: true, userId: 42 });
  assert.equal(await bcrypt.compare("secure-admin-pass-2026", newCalls[1].values[2]), true);
});
