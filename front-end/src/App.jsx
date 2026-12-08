import React, { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import {
  Heart, MapPin, Menu, Moon, Navigation, Search, Star, Sun, Wifi, X
} from "lucide-react";
import api, { assetUrl } from "./services/api";

const center = [-1.86, 106.12];
const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

const categoryLabels = {
  LIBRARY: "Perpustakaan",
  CAFE: "Kafe",
  COFFEE_SHOP: "Kedai Kopi",
  PUBLIC_SPACE: "Ruang Publik",
  OTHER: "Tempat Belajar"
};

const facilityLabels = {
  WIFI: "Wi-Fi",
  POWER_OUTLET: "Stopkontak",
  TABLE_CHAIR: "Meja dan kursi",
  AIR_CONDITIONING: "AC",
  LIGHTING: "Penerangan",
  TOILET: "Toilet",
  PARKING: "Parkir",
  QUIET_AREA: "Area tenang",
  READING_COLLECTION: "Koleksi bacaan"
};

const verificationLabels = {
  VERIFIED: "Terverifikasi",
  PENDING: "Belum diverifikasi",
  INACTIVE: "Tidak aktif"
};

const coordinatesAreValid = place => {
  if (place.latitude === null || place.latitude === undefined || place.latitude === "" ||
      place.longitude === null || place.longitude === undefined || place.longitude === "") return false;
  return Number.isFinite(Number(place.latitude)) && Number(place.latitude) >= -90 && Number(place.latitude) <= 90 &&
    Number.isFinite(Number(place.longitude)) && Number(place.longitude) >= -180 && Number(place.longitude) <= 180;
};

const placeCategory = category => categoryLabels[category] || categoryLabels.OTHER;
const isSignedIn = () => Boolean(localStorage.getItem("geostudy_token"));

function MapMarkers({ places }) {
  return places.filter(coordinatesAreValid).map(place => (
    <Marker key={place.place_id} position={[Number(place.latitude), Number(place.longitude)]} icon={icon}>
      <Popup>
        <b>{place.place_name}</b>
        <br />
        <Link to={`/places/${place.place_id}`}>Lihat detail</Link>
      </Popup>
    </Marker>
  ));
}

function PlaceCard({ place, onOpen }) {
  return (
    <article
      className="place-card"
      role="link"
      tabIndex={0}
      onClick={() => onOpen(place.place_id)}
      onKeyDown={event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(place.place_id);
        }
      }}
    >
      <div className="card-image">
        <span className={`category-badge ${String(place.category).toLowerCase()}`}>
          {placeCategory(place.category)}
        </span>
        {(place.photos?.[0]?.photo_url || place.photo_url)
          ? <img src={assetUrl(place.photos?.[0]?.photo_url || place.photo_url)} alt={`Foto ${place.place_name}`} />
          : <MapPin size={32} />}
      </div>
      <div className="card-body">
        <h3>{place.place_name}</h3>
        <p className="address"><MapPin size={14} />{place.address}</p>
        <div className="card-meta">
          <span>
            <Star size={15} fill="#fbbf24" color="#fbbf24" />
            {place.comfort_score !== null && place.comfort_score !== undefined
              ? Number(place.comfort_score).toFixed(1)
              : "Belum dinilai"}
          </span>
          <span>
            {place.distance_meters !== null && place.distance_meters !== undefined && place.distance_meters !== "" &&
            Number.isFinite(Number(place.distance_meters))
              ? `${(Number(place.distance_meters) / 1000).toFixed(1)} km`
              : place.kelurahan || "Sungailiat"}
          </span>
        </div>
        <span className={`verification-tag ${String(place.verification_status).toLowerCase()}`}>
          {verificationLabels[place.verification_status] || "Status tidak diketahui"}
        </span>
      </div>
    </article>
  );
}

function Navbar({ dark, setDark }) {
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const role = localStorage.getItem("geostudy_role");
  const closeMobileMenu = () => setMobileMenuOpen(false);

  async function logout() {
    setLogoutError("");
    try {
      const refreshToken = localStorage.getItem("geostudy_refresh_token");
      if (refreshToken) await api.post("/auth/logout", { refresh_token: refreshToken });
    } catch (error) {
      setLogoutError(error.response?.data?.message || "Sesi server belum dapat ditutup.");
    } finally {
      ["geostudy_token", "geostudy_refresh_token", "geostudy_role", "geostudy_name", "geostudy_email"]
        .forEach(key => localStorage.removeItem(key));
      navigate("/");
    }
  }

  return (
    <>
      <nav className="nav">
        <Link className="brand" to="/">
          <div className="brand-mark"><MapPin size={20} /></div>
          <span>GeoStudy</span>
        </Link>
        <div className={`nav-links${mobileMenuOpen ? " mobile-open" : ""}`}>
          <Link to="/" onClick={closeMobileMenu}>Beranda</Link>
          <Link to="/places" onClick={closeMobileMenu}>Temukan</Link>
          <Link to="/about" onClick={closeMobileMenu}>Tentang</Link>
        </div>
        <div className="nav-actions">
          <button
            className="icon-button mobile-menu-toggle"
            aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <button className="icon-button" aria-label="Ubah tema" onClick={() => setDark(!dark)}>
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {isSignedIn()
            ? <>
              <Link className="login" to={role === "ADMIN" ? "/admin" : "/dashboard"}>
                {role === "ADMIN" ? "Admin" : "Dashboard"}
              </Link>
              <button className="primary" onClick={logout}>Keluar</button>
            </>
            : <>
              <Link className="login" to="/login">Masuk</Link>
              <Link className="primary" to="/register">Daftar</Link>
            </>}
        </div>
      </nav>
      {logoutError && <p className="error inline-error">{logoutError}</p>}
    </>
  );
}

function Home() {
  const navigate = useNavigate();
  const [places, setPlaces] = useState([]);
  const [query, setQuery] = useState("");
  const [radius, setRadius] = useState("");
  const [location, setLocation] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = { search: query, limit: 100 };
    if (radius) {
      params.radius = radius;
      params.lat = location?.latitude ?? center[0];
      params.lng = location?.longitude ?? center[1];
    }
    api.get("/places", { params })
      .then(response => { if (active) { setPlaces(response.data.data); setError(""); } })
      .catch(requestError => { if (active) setError(requestError.response?.data?.message || "Gagal memuat lokasi."); });
    return () => { active = false; };
  }, [query, radius, location]);

  function useMyLocation() {
    setError("");
    if (!navigator.geolocation) {
      setError("Browser tidak mendukung lokasi perangkat.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      position => setLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
      () => setError("Izin lokasi tidak tersedia; radius dihitung dari pusat Sungailiat.")
    );
  }

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Temukan tempat terbaik untuk belajar</span>
          <h1>Tempat belajar yang nyaman,<br /><em>lebih dekat dari yang Anda kira.</em></h1>
          <p>Temukan perpustakaan, kafe, dan ruang publik di Kecamatan Sungailiat berdasarkan lokasi, fasilitas, dan kenyamanan.</p>
          <div className="search-box">
            <Search size={20} />
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Cari nama, alamat, atau kelurahan" />
            <button onClick={() => document.getElementById("places")?.scrollIntoView({ behavior: "smooth" })}>Cari</button>
          </div>
          {error && <p className="error inline-error">{error}</p>}
        </div>
        <div className="hero-art">
          <div className="map-preview">
            <MapContainer center={center} zoom={13} scrollWheelZoom={false}>
              <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <MapMarkers places={places} />
            </MapContainer>
          </div>
        </div>
      </section>
      <main id="places" className="section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Eksplorasi Sungailiat</span>
            <h2>Tempat belajar terdekat</h2>
          </div>
          <div className="filter-row">
            <button className="outline" type="button" onClick={useMyLocation}>Gunakan lokasi saya</button>
            <select value={radius} onChange={event => setRadius(event.target.value)} aria-label="Filter radius">
              <option value="">Semua radius</option>
              <option value="1">1 km</option>
              <option value="3">3 km</option>
              <option value="5">5 km</option>
              <option value="10">10 km</option>
            </select>
          </div>
        </div>
        {radius && !location && <p className="muted">Jarak dihitung dari pusat Sungailiat. Gunakan lokasi perangkat untuk menyesuaikan titik awal.</p>}
        <div className="place-grid">
          {places.map(place => <PlaceCard key={place.place_id} place={place} onOpen={id => navigate(`/places/${id}`)} />)}
        </div>
        {!places.length && <div className="empty">Belum ada tempat yang cocok dengan pencarian.</div>}
      </main>
    </>
  );
}

function Places() {
  const navigate = useNavigate();
  const [places, setPlaces] = useState([]);
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [radius, setRadius] = useState("");
  const [location, setLocation] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = { category: category || undefined, search: query || undefined, limit: 100 };
    if (radius) {
      params.radius = radius;
      params.lat = location?.latitude ?? center[0];
      params.lng = location?.longitude ?? center[1];
    } else if (location) {
      params.lat = location.latitude;
      params.lng = location.longitude;
    }
    api.get("/places", { params })
      .then(response => { if (active) { setPlaces(response.data.data); setError(""); } })
      .catch(requestError => { if (active) setError(requestError.response?.data?.message || "Gagal memuat lokasi."); });
    return () => { active = false; };
  }, [category, query, radius, location]);

  function useMyLocation() {
    setError("");
    if (!navigator.geolocation) {
      setError("Browser tidak mendukung lokasi perangkat.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      position => setLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
      () => setError("Izin lokasi tidak tersedia.")
    );
  }

  return (
    <main className="section">
      <div className="section-heading">
        <h2>Temukan tempat belajar</h2>
        <div className="filter-row">
          <div className="inline-search">
            <Search size={17} />
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Cari nama, alamat, atau kelurahan" />
          </div>
          <select value={category} onChange={event => setCategory(event.target.value)} aria-label="Kategori">
            <option value="">Semua kategori</option>
            {Object.entries(categoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <select value={radius} onChange={event => setRadius(event.target.value)} aria-label="Radius">
            <option value="">Semua radius</option>
            <option value="1">1 km</option>
            <option value="3">3 km</option>
            <option value="5">5 km</option>
            <option value="10">10 km</option>
          </select>
          <button className="outline" type="button" onClick={useMyLocation}>Lokasi saya</button>
        </div>
      </div>
      {error && <p className="error inline-error">{error}</p>}
      <div className="split-view">
        <div className="place-list">
          {places.map(place => <PlaceCard key={place.place_id} place={place} onOpen={id => navigate(`/places/${id}`)} />)}
          {!places.length && <div className="empty">Belum ada tempat yang cocok dengan filter.</div>}
        </div>
        <div className="large-map">
          <MapContainer center={location ? [location.latitude, location.longitude] : center} zoom={13}>
            <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <MapMarkers places={places} />
          </MapContainer>
        </div>
      </div>
    </main>
  );
}

function Detail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [place, setPlace] = useState(null);
  const [favorite, setFavorite] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reviewForm, setReviewForm] = useState({
    noise_level: "MODERATE",
    wifi_quality: "NOT_TESTED",
    comfort_score: "4",
    crowd_level: "MODERATE",
    visit_datetime: new Date().toISOString().slice(0, 16),
    comment: ""
  });

  async function loadPlace() {
    try {
      const response = await api.get(`/places/${id}`);
      setPlace(response.data);
      setError("");
      if (isSignedIn()) {
        try {
          const favorites = await api.get("/favorites");
          setFavorite(favorites.data.some(item => String(item.place_id) === String(id)));
        } catch (favoriteError) {
          setFavorite(false);
          setMessage(favoriteError.response?.data?.message || "Status favorit tidak dapat dimuat.");
        }
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Gagal memuat lokasi.");
    }
  }

  useEffect(() => { loadPlace(); }, [id]);

  async function toggleFavorite() {
    if (!isSignedIn()) return navigate("/login");
    try {
      if (favorite) await api.delete(`/favorites/${id}`);
      else await api.post(`/favorites/${id}`);
      setFavorite(!favorite);
      setMessage(favorite ? "Lokasi dihapus dari favorit." : "Lokasi ditambahkan ke favorit.");
    } catch (requestError) {
      setMessage(requestError.response?.data?.message || "Favorit gagal diperbarui.");
    }
  }

  async function submitReview(event) {
    event.preventDefault();
    try {
      await api.post("/reviews", { ...reviewForm, place_id: Number(id), comfort_score: Number(reviewForm.comfort_score) });
      setMessage("Ulasan dikirim untuk moderasi.");
      setReviewForm({ ...reviewForm, comment: "" });
    } catch (requestError) {
      setMessage(requestError.response?.data?.message || "Ulasan gagal dikirim.");
    }
  }

  async function uploadPhoto(event) {
    event.preventDefault();
    const file = event.currentTarget.elements.photo.files[0];
    if (!file) return setMessage("Pilih foto terlebih dahulu.");
    const data = new FormData();
    data.append("place_id", id);
    data.append("photo", file);
    try {
      await api.post("/photos", data);
      setMessage("Foto dikirim untuk moderasi.");
      event.currentTarget.reset();
    } catch (requestError) {
      setMessage(requestError.response?.data?.message || "Foto gagal diunggah.");
    }
  }

  async function reportPlace(event) {
    event.preventDefault();
    const form = event.currentTarget;
    try {
      await api.post("/reports", {
        place_id: Number(id),
        reason: form.elements.reason.value,
        description: form.elements.description.value
      });
      setMessage("Laporan dikirim kepada admin.");
      form.reset();
    } catch (requestError) {
      setMessage(requestError.response?.data?.message || "Laporan gagal dikirim.");
    }
  }

  if (error) return <main className="section"><div className="error">{error}</div></main>;
  if (!place) return <main className="section skeleton">Memuat detail...</main>;
  const validCoordinates = coordinatesAreValid(place);

  return (
    <main className="detail">
      <div className="detail-head">
        <div>
          <span className="eyebrow">{placeCategory(place.category)}</span>
          <h1>{place.place_name}</h1>
          <p><MapPin size={16} />{place.address}{place.kelurahan ? `, ${place.kelurahan}` : ""}</p>
          <span className={`verification-tag ${String(place.verification_status).toLowerCase()}`}>
            {verificationLabels[place.verification_status] || "Status tidak diketahui"}
          </span>
        </div>
        <div className="detail-actions">
          <button className="outline" onClick={toggleFavorite}><Heart size={18} fill={favorite ? "currentColor" : "none"} />{favorite ? "Favorit" : "Tambah favorit"}</button>
          {validCoordinates && <a className="primary" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`}>
            <Navigation size={18} />Petunjuk arah
          </a>}
        </div>
      </div>
      {message && <p className="notice">{message}</p>}
      <div className="detail-grid">
        <div className="detail-map">
          {validCoordinates
            ? <MapContainer center={[Number(place.latitude), Number(place.longitude)]} zoom={16}>
              <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[Number(place.latitude), Number(place.longitude)]} icon={icon} />
            </MapContainer>
            : <p className="muted">Koordinat belum tersedia.</p>}
        </div>
        <aside className="info-card">
          <h3>Informasi lokasi</h3>
          <p><b>Status:</b> {verificationLabels[place.verification_status] || "Belum diketahui"}</p>
          <p><b>Jam operasional:</b> {place.opening_hours || "Belum diketahui"}</p>
          <p><b>Rentang harga:</b> {place.price_range === "UNKNOWN" ? "Belum diketahui" : place.price_range}</p>
          <p><b>Koordinat:</b> {validCoordinates ? `${Number(place.latitude).toFixed(6)}, ${Number(place.longitude).toFixed(6)}` : "Belum diketahui"}</p>
          <p><b>Deskripsi:</b> {place.description || "Belum ada deskripsi terverifikasi."}</p>
          {place.source_url
            ? <p><b>Sumber:</b> <a href={place.source_url} target="_blank" rel="noreferrer">{place.source_name || "Buka referensi"}</a></p>
            : <p><b>Sumber:</b> Belum tersedia</p>}
        </aside>
      </div>
      <section>
        <h2>Fasilitas</h2>
        <div className="facility-grid">
          {Object.entries(facilityLabels).map(([type, label]) => {
            const facility = place.facilities?.find(item => item.facility_type === type);
            const status = facility?.availability_status || "UNKNOWN";
            return <div className="facility" key={type}>
              <Wifi size={18} />
              <div><b>{label}</b><span>{status === "UNKNOWN" ? "Belum diverifikasi" : status}</span></div>
            </div>;
          })}
        </div>
      </section>
      <section>
        <h2>Foto lokasi</h2>
        {place.photos?.length
          ? <div className="place-grid">{place.photos.map(photo => <figure className="photo-item" key={photo.photo_id}>
            <img src={assetUrl(photo.photo_url)} alt={photo.caption || `Foto ${place.place_name}`} />
            {photo.caption && <figcaption>{photo.caption}</figcaption>}
          </figure>)}</div>
          : <p className="muted">Belum ada foto yang disetujui.</p>}
        {isSignedIn() && <form className="inline-form" onSubmit={uploadPhoto}>
          <label>Unggah foto<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required /></label>
          <button className="primary" type="submit">Kirim foto</button>
        </form>}
      </section>
      <section>
        <h2>Ulasan</h2>
        {place.reviews?.length
          ? place.reviews.map(review => <article className="review" key={review.review_id}>
            <b>{review.full_name}</b>
            <span>Nilai kenyamanan {review.comfort_score}/5 · {review.visit_datetime}</span>
            <p>{review.comment || "Tanpa komentar"}</p>
          </article>)
          : <p className="muted">Belum ada ulasan yang disetujui.</p>}
        {isSignedIn()
          ? <form className="data-form" onSubmit={submitReview}>
            <h3>Bagikan pengalaman belajar</h3>
            <div className="form-grid">
              <label>Nilai kenyamanan (1–5)
                <select value={reviewForm.comfort_score} onChange={event => setReviewForm({ ...reviewForm, comfort_score: event.target.value })}>
                  {[1, 2, 3, 4, 5].map(value => <option key={value}>{value}</option>)}
                </select>
              </label>
              <label>Tingkat kebisingan
                <select value={reviewForm.noise_level} onChange={event => setReviewForm({ ...reviewForm, noise_level: event.target.value })}>
                  <option value="VERY_QUIET">Sangat tenang</option><option value="QUIET">Tenang</option>
                  <option value="MODERATE">Sedang</option><option value="NOISY">Bising</option><option value="VERY_NOISY">Sangat bising</option>
                </select>
              </label>
              <label>Kualitas Wi-Fi
                <select value={reviewForm.wifi_quality} onChange={event => setReviewForm({ ...reviewForm, wifi_quality: event.target.value })}>
                  {["NOT_TESTED", "NONE", "POOR", "FAIR", "GOOD", "EXCELLENT"].map(value => <option key={value} value={value}>{value === "NOT_TESTED" ? "Belum diuji" : value}</option>)}
                </select>
              </label>
              <label>Tingkat keramaian
                <select value={reviewForm.crowd_level} onChange={event => setReviewForm({ ...reviewForm, crowd_level: event.target.value })}>
                  {["EMPTY", "LOW", "MODERATE", "CROWDED", "VERY_CROWDED"].map(value => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>
              <label>Waktu kunjungan<input type="datetime-local" value={reviewForm.visit_datetime} onChange={event => setReviewForm({ ...reviewForm, visit_datetime: event.target.value })} required /></label>
            </div>
            <label>Komentar<textarea value={reviewForm.comment} onChange={event => setReviewForm({ ...reviewForm, comment: event.target.value })} maxLength="2000" /></label>
            <button className="primary" type="submit">Kirim ulasan</button>
          </form>
          : <p className="muted"><Link to="/login">Masuk</Link> untuk menulis ulasan.</p>}
      </section>
      {isSignedIn() && <section>
        <h2>Laporkan informasi</h2>
        <form className="inline-form" onSubmit={reportPlace}>
          <select name="reason" aria-label="Alasan laporan">
            <option value="WRONG_LOCATION">Lokasi salah</option><option value="WRONG_FACILITY">Fasilitas salah</option>
            <option value="WRONG_HOURS">Jam salah</option><option value="CLOSED">Tempat tutup</option><option value="OTHER">Lainnya</option>
          </select>
          <input name="description" placeholder="Jelaskan koreksi yang diperlukan" required />
          <button className="outline" type="submit">Kirim laporan</button>
        </form>
      </section>}
    </main>
  );
}

function Auth({ type }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [message, setMessage] = useState("");

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    try {
      if (type === "register") {
        await api.post("/auth/register", form);
        navigate("/login");
        return;
      }
      const response = await api.post("/auth/login", form);
      localStorage.setItem("geostudy_token", response.data.token);
      localStorage.setItem("geostudy_refresh_token", response.data.refresh_token);
      localStorage.setItem("geostudy_role", response.data.user.role);
      localStorage.setItem("geostudy_name", response.data.user.name);
      localStorage.setItem("geostudy_email", response.data.user.email);
      navigate(response.data.user.role === "ADMIN" ? "/admin" : "/dashboard");
    } catch (error) {
      setMessage(error.response?.data?.message || "Gagal memproses permintaan.");
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="brand"><div className="brand-mark"><MapPin size={20} /></div><span>GeoStudy</span></div>
        <h1>{type === "register" ? "Buat akun baru" : "Masuk ke GeoStudy"}</h1>
        {message && <div className="error">{message}</div>}
        {type === "register" && <label>Nama lengkap
          <input required maxLength="100" value={form.full_name} onChange={event => setForm({ ...form, full_name: event.target.value })} />
        </label>}
        <label>Email<input type="email" required value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} /></label>
        <label>Password<input type="password" minLength="8" required value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} /></label>
        <button className="primary wide" type="submit">{type === "register" ? "Daftar" : "Masuk"}</button>
        <p>{type === "register"
          ? <>Sudah punya akun? <Link to="/login">Masuk</Link></>
          : <>Belum punya akun? <Link to="/register">Daftar</Link></>}</p>
      </form>
    </main>
  );
}

function ProtectedRoute({ role, children }) {
  if (!isSignedIn()) return <Navigate to="/login" replace />;
  const actualRole = localStorage.getItem("geostudy_role");
  if (role && actualRole !== role) return <Navigate to={actualRole === "ADMIN" ? "/admin" : "/dashboard"} replace />;
  return children;
}

const dashboardTabs = [
  ["overview", "Ringkasan"], ["profile", "Profil saya"], ["favorites", "Tempat favorit"],
  ["reviews", "Ulasan saya"], ["submissions", "Pengajuan tempat"], ["notifications", "Notifikasi"],
  ["preferences", "Preferensi"], ["reports", "Laporan saya"]
];

function Dashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");
  const [profile, setProfile] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [preferences, setPreferences] = useState({
    language: "id", theme: "SYSTEM", preferred_category: "", preferred_radius_km: 5,
    prefer_quiet: false, prefer_wifi: false
  });
  const [reports, setReports] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      const [profileResponse, favoriteResponse, reviewResponse, submissionResponse, notificationResponse, preferenceResponse, reportResponse] =
        await Promise.all([
          api.get("/users/me"), api.get("/favorites"), api.get("/reviews/mine"), api.get("/submissions"),
          api.get("/notifications"), api.get("/users/preferences"), api.get("/reports")
        ]);
      setProfile(profileResponse.data);
      setFavorites(favoriteResponse.data);
      setReviews(reviewResponse.data);
      setSubmissions(submissionResponse.data);
      setNotifications(notificationResponse.data);
      setReports(reportResponse.data);
      if (preferenceResponse.data) setPreferences(preferenceResponse.data);
      setError("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Gagal memuat dashboard.");
    }
  }

  useEffect(() => { loadDashboard(); }, []);

  async function removeFavorite(placeId) {
    try {
      await api.delete(`/favorites/${placeId}`);
      await loadDashboard();
      setMessage("Lokasi dihapus dari favorit.");
    } catch (requestError) { setError(requestError.response?.data?.message || "Gagal menghapus favorit."); }
  }

  async function saveProfile(event) {
    event.preventDefault();
    try {
      await api.put("/users/me", { full_name: profile.full_name });
      localStorage.setItem("geostudy_name", profile.full_name);
      setMessage("Profil disimpan.");
    } catch (requestError) { setError(requestError.response?.data?.message || "Profil gagal disimpan."); }
  }

  async function changePassword(event) {
    event.preventDefault();
    const form = event.currentTarget;
    try {
      await api.put("/users/password", {
        old_password: form.elements.old_password.value,
        new_password: form.elements.new_password.value
      });
      form.reset();
      setMessage("Password berhasil diubah.");
    } catch (requestError) { setError(requestError.response?.data?.message || "Password gagal diubah."); }
  }

  async function submitPlace(event) {
    event.preventDefault();
    const form = event.currentTarget;
    try {
      await api.post("/submissions", Object.fromEntries(new FormData(form).entries()));
      form.reset();
      await loadDashboard();
      setMessage("Pengajuan lokasi dikirim.");
    } catch (requestError) { setError(requestError.response?.data?.message || "Pengajuan gagal dikirim."); }
  }

  async function savePreferences(event) {
    event.preventDefault();
    try {
      await api.put("/users/preferences", {
        ...preferences,
        preferred_category: preferences.preferred_category || null,
        preferred_radius_km: Number(preferences.preferred_radius_km)
      });
      setMessage("Preferensi disimpan.");
    } catch (requestError) { setError(requestError.response?.data?.message || "Preferensi gagal disimpan."); }
  }

  async function markNotification(notificationId) {
    try {
      await api.put(`/notifications/${notificationId}/read`);
      await loadDashboard();
    } catch (requestError) { setError(requestError.response?.data?.message || "Notifikasi gagal diperbarui."); }
  }

  async function markAllNotifications() {
    try {
      await api.put("/notifications/read-all");
      await loadDashboard();
    } catch (requestError) { setError(requestError.response?.data?.message || "Notifikasi gagal diperbarui."); }
  }

  return (
    <main className="dashboard">
      <aside className="sidebar">
        <b>Dashboard</b>
        {dashboardTabs.map(([key, label]) => <button className={tab === key ? "active" : ""} key={key} onClick={() => setTab(key)}>{label}</button>)}
      </aside>
      <section className="dashboard-content">
        <h1>Halo, {profile?.full_name || localStorage.getItem("geostudy_name") || "Pengguna"}</h1>
        {error && <p className="error inline-error">{error}</p>}
        {message && <p className="notice">{message}</p>}
        {tab === "overview" && <>
          <div className="stats">
            <div><b>{favorites.length}</b><span>Tempat favorit</span></div>
            <div><b>{reviews.length}</b><span>Ulasan</span></div>
            <div><b>{submissions.length}</b><span>Pengajuan</span></div>
            <div><b>{notifications.filter(item => !item.read_at).length}</b><span>Notifikasi baru</span></div>
          </div>
          <h2>Tempat favorit</h2>
          <div className="place-grid">
            {favorites.slice(0, 6).map(place => <div key={place.place_id}>
              <PlaceCard place={place} onOpen={id => navigate(`/places/${id}`)} />
              <button className="outline compact-button" onClick={() => removeFavorite(place.place_id)}>Hapus favorit</button>
            </div>)}
          </div>
        </>}
        {tab === "profile" && profile && <>
          <form className="data-form" onSubmit={saveProfile}>
            <label>Nama lengkap<input required maxLength="100" value={profile.full_name} onChange={event => setProfile({ ...profile, full_name: event.target.value })} /></label>
            <label>Email<input value={profile.email} disabled /></label>
            <button className="primary" type="submit">Simpan profil</button>
          </form>
          <form className="data-form" onSubmit={changePassword}>
            <h2>Ubah password</h2>
            <label>Password lama<input name="old_password" type="password" required /></label>
            <label>Password baru<input name="new_password" type="password" minLength="8" required /></label>
            <button className="outline" type="submit">Ubah password</button>
          </form>
        </>}
        {tab === "favorites" && <div className="place-grid">
          {favorites.map(place => <div key={place.place_id}>
            <PlaceCard place={place} onOpen={id => navigate(`/places/${id}`)} />
            <button className="outline compact-button" onClick={() => removeFavorite(place.place_id)}>Hapus favorit</button>
          </div>)}
          {!favorites.length && <p className="muted">Belum ada tempat favorit.</p>}
        </div>}
        {tab === "reviews" && <div className="data-list">
          {reviews.map(review => <article className="review" key={review.review_id}>
            <b><Link to={`/places/${review.place_id}`}>{review.place_name}</Link></b>
            <span>{review.moderation_status} · kenyamanan {review.comfort_score}/5</span>
            <p>{review.comment || "Tanpa komentar"}</p>
            <button className="outline" onClick={async () => {
              try { await api.delete(`/reviews/${review.review_id}`); await loadDashboard(); }
              catch (requestError) { setError(requestError.response?.data?.message || "Ulasan gagal dihapus."); }
            }}>Hapus ulasan</button>
          </article>)}
          {!reviews.length && <p className="muted">Belum ada ulasan.</p>}
        </div>}
        {tab === "submissions" && <>
          <form className="data-form" onSubmit={submitPlace}>
            <h2>Ajukan tempat belajar</h2>
            <div className="form-grid">
              <label>Nama tempat<input name="place_name" required maxLength="150" /></label>
              <label>Kategori<select name="category" required>
                {Object.entries(categoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select></label>
              <label>Alamat lengkap<input name="address" required maxLength="255" /></label>
              <label>Kelurahan<input name="kelurahan" /></label>
              <label>Latitude<input name="latitude" type="number" step="any" min="-90" max="90" required /></label>
              <label>Longitude<input name="longitude" type="number" step="any" min="-180" max="180" required /></label>
              <label>Jam operasional<input name="opening_hours" placeholder="Opsional" /></label>
              <label>Rentang harga<select name="price_range"><option value="UNKNOWN">Belum diketahui</option><option value="FREE">Gratis</option><option value="LOW">Rendah</option><option value="MEDIUM">Sedang</option><option value="HIGH">Tinggi</option></select></label>
            </div>
            <label>Deskripsi<textarea name="description" /></label>
            <button className="primary" type="submit">Kirim pengajuan</button>
          </form>
          <div className="data-list">{submissions.map(item => <article className="review" key={item.submission_id}>
            <b>{item.place_name}</b><span>{item.status}</span><p>{item.address}</p>
          </article>)}</div>
        </>}
        {tab === "notifications" && <>
          <button className="outline" onClick={markAllNotifications}>Tandai semua dibaca</button>
          <div className="data-list">{notifications.map(item => <article className="review" key={item.notification_id}>
            <b>{item.title}</b><span>{item.read_at ? "Dibaca" : "Belum dibaca"}</span><p>{item.message}</p>
            {!item.read_at && <button className="outline" onClick={() => markNotification(item.notification_id)}>Tandai dibaca</button>}
          </article>)}</div>
          {!notifications.length && <p className="muted">Belum ada notifikasi.</p>}
        </>}
        {tab === "preferences" && <form className="data-form" onSubmit={savePreferences}>
          <div className="form-grid">
            <label>Kategori pilihan<select value={preferences.preferred_category || ""} onChange={event => setPreferences({ ...preferences, preferred_category: event.target.value })}>
              <option value="">Semua kategori</option>{Object.entries(categoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select></label>
            <label>Radius pilihan (km)<input type="number" min="1" max="50" step="0.5" value={preferences.preferred_radius_km} onChange={event => setPreferences({ ...preferences, preferred_radius_km: event.target.value })} /></label>
            <label>Bahasa<select value={preferences.language} onChange={event => setPreferences({ ...preferences, language: event.target.value })}><option value="id">Indonesia</option><option value="en">English</option></select></label>
            <label>Tema<select value={preferences.theme} onChange={event => setPreferences({ ...preferences, theme: event.target.value })}><option value="SYSTEM">Sistem</option><option value="LIGHT">Terang</option><option value="DARK">Gelap</option></select></label>
          </div>
          <label className="check-label"><input type="checkbox" checked={Boolean(preferences.prefer_quiet)} onChange={event => setPreferences({ ...preferences, prefer_quiet: event.target.checked })} />Utamakan tempat tenang</label>
          <label className="check-label"><input type="checkbox" checked={Boolean(preferences.prefer_wifi)} onChange={event => setPreferences({ ...preferences, prefer_wifi: event.target.checked })} />Utamakan Wi-Fi</label>
          <button className="primary" type="submit">Simpan preferensi</button>
        </form>}
        {tab === "reports" && <div className="data-list">{reports.map(report => <article className="review" key={report.report_id}>
          <b>{report.place_name}</b><span>{report.status}</span><p>{report.description}</p>
        </article>)}{!reports.length && <p className="muted">Belum ada laporan.</p>}</div>}
      </section>
    </main>
  );
}

const adminTabs = [
  ["overview", "Ringkasan"], ["verification", "Verifikasi tempat"], ["places", "Tempat belajar"], ["submissions", "Pengajuan"],
  ["reviews", "Ulasan"], ["photos", "Foto"], ["reports", "Laporan"], ["users", "Pengguna"]
];

function Admin() {
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState({});
  const [places, setPlaces] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [placeForm, setPlaceForm] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadAdmin() {
    try {
      const responses = await Promise.all([
        api.get("/admin/stats"), api.get("/admin/places"), api.get("/admin/submissions"),
        api.get("/admin/reviews"), api.get("/admin/photos"), api.get("/admin/reports"), api.get("/admin/users")
      ]);
      setStats(responses[0].data);
      setPlaces(responses[1].data);
      setSubmissions(responses[2].data);
      setReviews(responses[3].data);
      setPhotos(responses[4].data);
      setReports(responses[5].data);
      setUsers(responses[6].data);
      setError("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Gagal memuat dashboard admin.");
    }
  }

  useEffect(() => { loadAdmin(); }, []);

  function createPlace() {
    setPlaceForm({
      place_name: "", category: "CAFE", address: "", kelurahan: "", description: "",
      latitude: "", longitude: "", opening_hours: "", price_range: "UNKNOWN",
      verification_status: "PENDING", source_name: "", source_url: ""
    });
  }

  async function savePlace(event) {
    event.preventDefault();
    try {
      const payload = {
        ...placeForm,
        latitude: Number(placeForm.latitude),
        longitude: Number(placeForm.longitude)
      };
      if (placeForm.place_id) await api.put(`/places/${placeForm.place_id}`, payload);
      else await api.post("/places", payload);
      setPlaceForm(null);
      setMessage("Data tempat disimpan.");
      await loadAdmin();
    } catch (requestError) { setError(requestError.response?.data?.message || "Tempat gagal disimpan."); }
  }

  function editPlace(place) {
    setPlaceForm({ ...place, latitude: Number(place.latitude), longitude: Number(place.longitude) });
    setTab("places");
  }

  async function verifyPlace(place) {
    if (!place.source_url) {
      setError("Tambahkan sumber informasi melalui Edit sebelum memverifikasi tempat.");
      return;
    }
    if (!window.confirm(`Pastikan lokasi dan sumber "${place.place_name}" sudah diperiksa. Lanjutkan verifikasi?`)) return;
    try {
      await api.put(`/places/${place.place_id}/verify`);
      setMessage(`${place.place_name} berhasil diverifikasi.`);
      await loadAdmin();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Tempat gagal diverifikasi.");
    }
  }

  async function unverifyPlace(place) {
    if (!window.confirm(`Batalkan verifikasi "${place.place_name}"? Tempat akan kembali menunggu verifikasi.`)) return;
    try {
      await api.put(`/places/${place.place_id}/unverify`);
      setMessage(`Verifikasi ${place.place_name} berhasil dibatalkan.`);
      await loadAdmin();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Verifikasi tempat gagal dibatalkan.");
    }
  }

  async function moderate(path, id, status) {
    try {
      await api.put(`/admin/${path}/${id}/moderate`, { status });
      setMessage("Status moderasi diperbarui.");
      await loadAdmin();
    } catch (requestError) { setError(requestError.response?.data?.message || "Moderasi gagal diperbarui."); }
  }

  async function updateReport(id, status) {
    try {
      await api.put(`/admin/reports/${id}`, { status });
      setMessage("Status laporan diperbarui.");
      await loadAdmin();
    } catch (requestError) { setError(requestError.response?.data?.message || "Laporan gagal diperbarui."); }
  }

  return (
    <main className="dashboard">
      <aside className="sidebar">
        <b>Admin GeoStudy</b>
        {adminTabs.map(([key, label]) => <button className={tab === key ? "active" : ""} key={key} onClick={() => setTab(key)}>
          {key === "verification" ? `${label} (${stats.places_pending ?? 0})` : label}
        </button>)}
      </aside>
      <section className="dashboard-content">
        <h1>Dashboard administrator</h1>
        {error && <p className="error inline-error">{error}</p>}
        {message && <p className="notice">{message}</p>}
        {tab === "overview" && <div className="admin-grid">
          {[["Pengguna", stats.users_total], ["Tempat", stats.places_total], ["Terverifikasi", stats.places_verified],
            ["Belum diperiksa", stats.places_pending], ["Ulasan", stats.reviews_total], ["Pengajuan", stats.submissions_total],
            ["Laporan", stats.reports_total], ["Foto", stats.photos_total]]
            .map(([label, value]) => <div className="stat-card" key={label}><span>{label}</span><b>{value ?? 0}</b></div>)}
        </div>}
        {tab === "verification" && <div className="data-list">
          <p className="muted">Periksa lokasi dan sumber informasi sebelum menampilkan status terverifikasi.</p>
          {places.filter(place => place.verification_status === "PENDING").map(place => (
            <article className="review admin-row" key={place.place_id}>
              <b>{place.place_name}</b>
              <span>{placeCategory(place.category)} · Menunggu verifikasi</span>
              <p>{place.address}</p>
              <p><b>Koordinat:</b> {Number(place.latitude).toFixed(6)}, {Number(place.longitude).toFixed(6)}</p>
              {place.source_url
                ? <p><a href={place.source_url} target="_blank" rel="noreferrer">Buka sumber: {place.source_name || place.source_url}</a></p>
                : <p className="error inline-error">Sumber belum tersedia. Tambahkan sumber sebelum verifikasi.</p>}
              <div className="form-actions">
                <button className="outline" onClick={() => editPlace(place)}>Edit data/sumber</button>
                <button className="primary" disabled={!place.source_url} onClick={() => verifyPlace(place)}>Verifikasi</button>
              </div>
            </article>
          ))}
          {!places.some(place => place.verification_status === "PENDING") && <p className="muted">Tidak ada tempat yang menunggu verifikasi.</p>}
          {places.filter(place => place.verification_status === "VERIFIED").length > 0 && <>
            <h2>Lokasi terverifikasi</h2>
            {places.filter(place => place.verification_status === "VERIFIED").map(place => (
              <article className="review admin-row" key={place.place_id}>
                <b>{place.place_name}</b>
                <span>{placeCategory(place.category)} · Terverifikasi</span>
                <p>{place.address}</p>
                {place.source_url && <p><a href={place.source_url} target="_blank" rel="noreferrer">Sumber: {place.source_name || "Buka referensi"}</a></p>}
                <div className="form-actions">
                  <button className="outline" onClick={() => editPlace(place)}>Edit data/sumber</button>
                  <button className="outline" onClick={() => unverifyPlace(place)}>Batalkan verifikasi</button>
                </div>
              </article>
            ))}
          </>}
        </div>}
        {tab === "places" && <>
          <button className="primary" onClick={createPlace}>Tambah tempat</button>
          {placeForm && <form className="data-form" onSubmit={savePlace}>
            <h2>{placeForm.place_id ? "Edit lokasi" : "Tambah lokasi"}</h2>
            <div className="form-grid">
              <label>Nama<input required maxLength="150" value={placeForm.place_name} onChange={event => setPlaceForm({ ...placeForm, place_name: event.target.value })} /></label>
              <label>Kategori<select value={placeForm.category} onChange={event => setPlaceForm({ ...placeForm, category: event.target.value })}>
                {Object.entries(categoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select></label>
              <label>Alamat<input required maxLength="255" value={placeForm.address} onChange={event => setPlaceForm({ ...placeForm, address: event.target.value })} /></label>
              <label>Kelurahan<input value={placeForm.kelurahan || ""} onChange={event => setPlaceForm({ ...placeForm, kelurahan: event.target.value })} /></label>
              <label>Latitude<input type="number" step="any" min="-90" max="90" required value={placeForm.latitude} onChange={event => setPlaceForm({ ...placeForm, latitude: event.target.value })} /></label>
              <label>Longitude<input type="number" step="any" min="-180" max="180" required value={placeForm.longitude} onChange={event => setPlaceForm({ ...placeForm, longitude: event.target.value })} /></label>
              <label>Jam operasional<input value={placeForm.opening_hours || ""} onChange={event => setPlaceForm({ ...placeForm, opening_hours: event.target.value })} /></label>
              <label>Rentang harga<select value={placeForm.price_range} onChange={event => setPlaceForm({ ...placeForm, price_range: event.target.value })}>
                {["UNKNOWN", "FREE", "LOW", "MEDIUM", "HIGH"].map(value => <option key={value}>{value}</option>)}
              </select></label>
              <label>Status verifikasi<select value={placeForm.verification_status} onChange={event => setPlaceForm({ ...placeForm, verification_status: event.target.value })}>
                {["PENDING", "VERIFIED", "INACTIVE"].map(value => <option key={value}>{value}</option>)}
              </select></label>
              <label>Nama sumber<input value={placeForm.source_name || ""} onChange={event => setPlaceForm({ ...placeForm, source_name: event.target.value })} /></label>
              <label className="wide-field">URL sumber<input type="url" value={placeForm.source_url || ""} onChange={event => setPlaceForm({ ...placeForm, source_url: event.target.value })} /></label>
            </div>
            <label>Deskripsi<textarea value={placeForm.description || ""} onChange={event => setPlaceForm({ ...placeForm, description: event.target.value })} /></label>
            <div className="form-actions"><button className="primary" type="submit">Simpan</button><button className="outline" type="button" onClick={() => setPlaceForm(null)}>Batal</button></div>
          </form>}
          <div className="data-list">{places.map(place => <article className="review admin-row" key={place.place_id}>
            <b>{place.place_name}</b>
            <span>{placeCategory(place.category)} · {verificationLabels[place.verification_status] || place.verification_status}</span>
            <p>{place.address}</p>
            {place.source_url && <p><a href={place.source_url} target="_blank" rel="noreferrer">Sumber: {place.source_name || "Buka referensi"}</a></p>}
            <div className="form-actions">
              <button className="outline" onClick={() => editPlace(place)}>Edit</button>
              {place.verification_status === "PENDING" && <button className="primary" disabled={!place.source_url} onClick={() => verifyPlace(place)}>Verifikasi</button>}
              {place.verification_status === "VERIFIED" && <button className="outline" onClick={() => unverifyPlace(place)}>Batalkan verifikasi</button>}
              {place.verification_status !== "INACTIVE" && <button className="outline" onClick={async () => {
                if (!window.confirm(`Nonaktifkan ${place.place_name}?`)) return;
                try { await api.delete(`/places/${place.place_id}`); await loadAdmin(); }
                catch (requestError) { setError(requestError.response?.data?.message || "Tempat gagal dinonaktifkan."); }
              }}>Hapus</button>}
            </div>
          </article>)}</div>
        </>}
        {tab === "submissions" && <div className="data-list">{submissions.map(item => <article className="review" key={item.submission_id}>
          <b>{item.place_name}</b><span>{item.status} · {item.full_name}</span><p>{item.address}</p>
          {item.status === "PENDING" && <div className="form-actions">
            <button className="primary" onClick={async () => {
              try { await api.post(`/admin/submissions/${item.submission_id}/approve`); await loadAdmin(); }
              catch (requestError) { setError(requestError.response?.data?.message || "Pengajuan gagal disetujui."); }
            }}>Setujui</button>
            <button className="outline" onClick={async () => {
              try { await api.post(`/admin/submissions/${item.submission_id}/reject`); await loadAdmin(); }
              catch (requestError) { setError(requestError.response?.data?.message || "Pengajuan gagal ditolak."); }
            }}>Tolak</button>
          </div>}
        </article>)}</div>}
        {tab === "reviews" && <div className="data-list">{reviews.map(review => <article className="review" key={review.review_id}>
          <b>{review.place_name}</b><span>{review.moderation_status} · {review.full_name} · {review.comfort_score}/5</span><p>{review.comment || "Tanpa komentar"}</p>
          {review.moderation_status === "PENDING" && <div className="form-actions">
            <button className="primary" onClick={() => moderate("reviews", review.review_id, "APPROVED")}>Setujui</button>
            <button className="outline" onClick={() => moderate("reviews", review.review_id, "REJECTED")}>Tolak</button>
          </div>}
        </article>)}</div>}
        {tab === "photos" && <div className="data-list">{photos.map(photo => <article className="review" key={photo.photo_id}>
          <b>{photo.place_name}</b><span>{photo.moderation_status} · {photo.full_name}</span>
          <img className="admin-photo" src={assetUrl(photo.photo_url)} alt={photo.caption || photo.place_name} />
          {photo.moderation_status === "PENDING" && <div className="form-actions">
            <button className="primary" onClick={() => moderate("photos", photo.photo_id, "APPROVED")}>Setujui</button>
            <button className="outline" onClick={() => moderate("photos", photo.photo_id, "REJECTED")}>Tolak</button>
          </div>}
        </article>)}</div>}
        {tab === "reports" && <div className="data-list">{reports.map(report => <article className="review" key={report.report_id}>
          <b>{report.place_name}</b><span>{report.status} · {report.full_name}</span><p>{report.description}</p>
          <div className="form-actions">
            <button className="outline" onClick={() => updateReport(report.report_id, "IN_REVIEW")}>Tinjau</button>
            <button className="primary" onClick={() => updateReport(report.report_id, "RESOLVED")}>Selesaikan</button>
            <button className="outline" onClick={() => updateReport(report.report_id, "REJECTED")}>Tolak</button>
          </div>
        </article>)}</div>}
        {tab === "users" && <div className="data-list">{users.map(user => <article className="review" key={user.user_id}>
          <b>{user.full_name}</b><span>{user.email} · {user.role} · {user.account_status}</span>
          {user.role !== "ADMIN" && <button className="outline" onClick={async () => {
            try {
              await api.put(`/admin/users/${user.user_id}/status`, { account_status: user.account_status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" });
              await loadAdmin();
            } catch (requestError) { setError(requestError.response?.data?.message || "Status pengguna gagal diperbarui."); }
          }}>{user.account_status === "ACTIVE" ? "Nonaktifkan akun" : "Aktifkan akun"}</button>}
        </article>)}</div>}
      </section>
    </main>
  );
}

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem("geostudy_theme") === "dark");
  useEffect(() => {
    document.body.className = dark ? "dark" : "";
    localStorage.setItem("geostudy_theme", dark ? "dark" : "light");
  }, [dark]);

  return <>
    <Navbar dark={dark} setDark={setDark} />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/places" element={<Places />} />
      <Route path="/places/:id" element={<Detail />} />
      <Route path="/login" element={<Auth type="login" />} />
      <Route path="/register" element={<Auth type="register" />} />
      <Route path="/dashboard" element={<ProtectedRoute role="USER"><Dashboard /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute role="ADMIN"><Admin /></ProtectedRoute>} />
      <Route path="/about" element={<main className="section prose">
        <h1>Tentang GeoStudy</h1>
        <p>GeoStudy membantu pelajar, mahasiswa, dan masyarakat menemukan tempat belajar di Kecamatan Sungailiat berdasarkan lokasi, fasilitas, dan kondisi kenyamanan.</p>
      </main>} />
      <Route path="*" element={<main className="section"><div className="empty">Halaman tidak ditemukan.</div></main>} />
    </Routes>
  </>;
}
