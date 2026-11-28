const categories = new Set(["LIBRARY", "CAFE", "COFFEE_SHOP", "PUBLIC_SPACE", "OTHER"]);
const verificationStatuses = new Set(["PENDING", "VERIFIED", "INACTIVE"]);
const priceRanges = new Set(["FREE", "LOW", "MEDIUM", "HIGH", "UNKNOWN"]);

function normalizePlace(input = {}) {
  const placeName = typeof input.place_name === "string" ? input.place_name.trim() : "";
  const address = typeof input.address === "string" ? input.address.trim() : "";
  const missingLatitude = input.latitude === null || input.latitude === undefined || input.latitude === "";
  const missingLongitude = input.longitude === null || input.longitude === undefined || input.longitude === "";
  const latitude = Number(input.latitude);
  const longitude = Number(input.longitude);
  const verificationStatus = input.verification_status || "PENDING";
  const priceRange = input.price_range || "UNKNOWN";

  if (!placeName || placeName.length > 150) return { error: "Nama tempat wajib diisi (maksimal 150 karakter)" };
  if (!address || address.length > 255) return { error: "Alamat wajib diisi (maksimal 255 karakter)" };
  if (!categories.has(input.category)) return { error: "Kategori tempat tidak valid" };
  if (missingLatitude || missingLongitude ||
      !Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
      !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return { error: "Koordinat latitude dan longitude tidak valid" };
  }
  if (!verificationStatuses.has(verificationStatus)) return { error: "Status verifikasi tidak valid" };
  if (!priceRanges.has(priceRange)) return { error: "Rentang harga tidak valid" };

  const sourceUrl = input.source_url ? String(input.source_url).trim() : null;
  if (sourceUrl) {
    try {
      const parsed = new URL(sourceUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error();
    } catch {
      return { error: "URL sumber harus menggunakan HTTP atau HTTPS" };
    }
  }

  return {
    value: {
      place_name: placeName,
      category: input.category,
      address,
      kelurahan: typeof input.kelurahan === "string" && input.kelurahan.trim() ? input.kelurahan.trim() : null,
      description: typeof input.description === "string" && input.description.trim() ? input.description.trim() : null,
      latitude,
      longitude,
      opening_hours: typeof input.opening_hours === "string" && input.opening_hours.trim() ? input.opening_hours.trim() : null,
      price_range: priceRange,
      verification_status: verificationStatus,
      source_name: typeof input.source_name === "string" && input.source_name.trim() ? input.source_name.trim() : null,
      source_url: sourceUrl
    }
  };
}

module.exports = { normalizePlace };
