const test = require("node:test");
const assert = require("node:assert/strict");
const { normalizePlace } = require("../routes/place-validation");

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
