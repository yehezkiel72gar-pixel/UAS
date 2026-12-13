/* ==========================================================================
   1. DATA JADWAL SEMINAR & KATEGORI TIKET (Array of Objects)
   ========================================================================== */
const forumSessions = [
  {
    id: 1,
    time: "08:30 — 09:00 WIB",
    track: "Keynote",
    title: "Pembukaan & Keynote: Peta Peluang Ekonomi Digital Indonesia 2027",
    speaker: "Panitia & Keynote Moderator",
    summary: "Gambaran tren perilaku konsumen digital, peluang bisnis berbasis AI, dan perizinan usaha mikro."
  },
  {
    id: 2,
    time: "09:00 — 10:30 WIB",
    track: "Keynote",
    title: "Bootstrapping UMKM Kuliner dari Kedai Kampus Menjadi 45 Gerai Mandiri",
    speaker: "Raka Pratama, M.B.A. (Kopi Nusantara Roastery)",
    summary: "Strategi efisiensi biaya operasional, menjaga standar resep, dan ekspansi cabang tanpa utang berisiko."
  },
  {
    id: 3,
    time: "10:45 — 12:00 WIB",
    track: "Panel",
    title: "Menyusun Unit Economics & Valuasi Sehat bagi Wirausaha Tahap Awal",
    speaker: "Nadia Kusuma (Artha Ventures)",
    summary: "Cara menghitung margin kotor, biaya akuisisi pelanggan, dan menyusun laporan keuangan sederhana."
  },
  {
    id: 4,
    time: "13:15 — 14:30 WIB",
    track: "Panel",
    title: "Digitalisasi Rantai Pasok & Ekspor Produk Lokal ke Asia Tenggara",
    speaker: "Dimas Wijaya (PasarEkspor.id)",
    summary: "Langkah praktis kurasi produk lokal agar siap bersaing di pasar regional melalui platform B2B."
  },
  {
    id: 5,
    time: "14:45 — 16:00 WIB",
    track: "Workshop",
    title: "Hands-On Lab: Simulasi Validasi Ide Bisnis & Penyusunan Pitch Deck",
    speaker: "Tim Mentor Ventura Forum",
    summary: "Praktik langsung merancang Lean Canvas dan simulasi presentasi bisnis berdurasi 3 menit."
  }
];

const ticketPackages = [
  {
    id: "student",
    name: "Student / Reguler Pass",
    price: 75000,
    seats: 50,
    tag: "Paling Diminati",
    features: [
      "Akses penuh seluruh sesi Keynote & Panel",
      "E-Sertifikat resmi terverifikasi",
      "Akses unduh materi presentasi (PDF)"
    ]
  },
  {
    id: "builder",
    name: "Founder Builder Pass",
    price: 145000,
    seats: 25,
    tag: "Rekomendasi",
    features: [
      "Semua fasilitas Reguler Pass",
      "Akses sesi Hands-On Workshop sore",
      "Makan siang & coffee break eksklusif",
      "Paket template spreadsheet keuangan"
    ]
  },
  {
    id: "vip",
    name: "Executive VIP Pass",
    price: 260000,
    seats: 10,
    tag: "Kursi Terbatas",
    features: [
      "Tempat duduk barisan depan (VIP Zone)",
      "Sesi networking eksklusif bersama pembicara",
      "Merchandise kit Ventura Forum '26",
      "Review pitch deck 1-on-1 bersama mentor"
    ]
  }
];

let chosenPkgId = "student";
let promoCodeDiscount = 0;

/* ==========================================================================
   2. HELPER FUNCTIONS & LOCALSTORAGE MANAGEMENT
   ========================================================================== */
function formatRupiah(nominal) {
  return "Rp " + nominal.toLocaleString("id-ID");
}

function getSavedAgenda() {
  return JSON.parse(localStorage.getItem("ventura_agenda")) || [];
}

function saveAgenda(list) {
  localStorage.setItem("ventura_agenda", JSON.stringify(list));
  syncHeaderBadges();
}

function getPackages() {
  return JSON.parse(localStorage.getItem("ventura_packages")) || ticketPackages;
}

function savePackages(pkgs) {
  localStorage.setItem("ventura_packages", JSON.stringify(pkgs));
}

function getIssuedPasses() {
  return JSON.parse(localStorage.getItem("ventura_passes")) || [];
}

function saveIssuedPasses(passes) {
  localStorage.setItem("ventura_passes", JSON.stringify(passes));
  syncHeaderBadges();
}

function syncHeaderBadges() {
  const agenda = getSavedAgenda();
  const passes = getIssuedPasses();
  const totalTickets = passes.reduce((sum, p) => sum + Number(p.quantity), 0);

  const agendaBadge = document.getElementById("agenda-badge");
  const passBadge = document.getElementById("pass-badge");
  if (agendaBadge) agendaBadge.textContent = agenda.length;
  if (passBadge) passBadge.textContent = totalTickets;
}

function triggerToast(msg) {
  const toast = document.getElementById("soft-toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

/* ==========================================================================
   3. HALAMAN BERANDA: LIVE COUNTDOWN TIMER
   ========================================================================== */
function startEventCountdown() {
  const daysEl = document.getElementById("cd-days");
  if (!daysEl) return;

  const eventDate = new Date("December 20, 2026 08:30:00").getTime();

  function updateClock() {
    const now = new Date().getTime();
    const diff = Math.max(0, eventDate - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    document.getElementById("cd-days").textContent = String(days).padStart(2, "0");
    document.getElementById("cd-hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("cd-mins").textContent = String(mins).padStart(2, "0");
    document.getElementById("cd-secs").textContent = String(secs).padStart(2, "0");
  }

  updateClock();
  setInterval(updateClock, 1000);
}

/* ==========================================================================
   4. HALAMAN JADWAL: JQUERY FILTER, SEARCH & BOOKMARK AGENDA PRIBADI
   ========================================================================== */
function renderAgendaCards(items) {
  const container = document.getElementById("agenda-list-container");
  if (!container) return;

  const savedIds = getSavedAgenda();
  container.innerHTML = "";

  if (items.length === 0) {
    container.innerHTML = `<div class="soft-card" style="padding:2rem; text-align:center; color:#646B86;">Sesi yang dicari tidak ditemukan.</div>`;
    return;
  }

  items.forEach((session) => {
    const isSaved = savedIds.includes(session.id);
    const card = document.createElement("article");
    card.className = "soft-card agenda-card";
    card.innerHTML = `
      <div class="agenda-top">
        <span class="agenda-time">${session.time}</span>
        <span class="track-badge">${session.track}</span>
      </div>
      <h3>${session.title}</h3>
      <p>${session.summary}</p>
      <div class="agenda-bottom">
        <span class="agenda-speaker">Pembicara: ${session.speaker}</span>
        <button type="button" class="bookmark-btn ${isSaved ? "saved" : ""}" onclick="toggleBookmark(${session.id})">
          ${isSaved ? "✓ Tersimpan di Agenda" : "+ Simpan ke Agenda"}
        </button>
      </div>
    `;
    container.appendChild(card);
  });
}

function toggleBookmark(sessionId) {
  let saved = getSavedAgenda();
  if (saved.includes(sessionId)) {
    saved = saved.filter((id) => id !== sessionId);
    triggerToast("Sesi dihapus dari agenda pribadi.");
  } else {
    saved.push(sessionId);
    triggerToast("Sesi berhasil disimpan ke agenda pribadi!");
  }
  saveAgenda(saved);
  renderSavedSidebar();

  // Render ulang sesuai filter aktif
  const activeTrack = $(".pill-filter.active").data("track") || "Semua";
  const keyword = ($("#agenda-search").val() || "").toLowerCase();
  const filtered = forumSessions.filter((s) => {
    const matchTrack = activeTrack === "Semua" || s.track === activeTrack;
    const matchText =
      s.title.toLowerCase().includes(keyword) || s.speaker.toLowerCase().includes(keyword);
    return matchTrack && matchText;
  });
  renderAgendaCards(filtered);
}

function renderSavedSidebar() {
  const listEl = document.getElementById("saved-agenda-items");
  const countText = document.getElementById("saved-count-text");
  if (!listEl || !countText) return;

  const savedIds = getSavedAgenda();
  countText.textContent = `${savedIds.length} Sesi`;

  if (savedIds.length === 0) {
    listEl.innerHTML = `<p style="font-size:0.85rem; color:#646B86;">Belum ada sesi yang ditandai.</p>`;
    return;
  }

  listEl.innerHTML = "";
  savedIds.forEach((id) => {
    const item = forumSessions.find((s) => s.id === id);
    if (!item) return;
    const row = document.createElement("div");
    row.className = "saved-item-row";
    row.innerHTML = `
      <span>${item.time}</span>
      <strong>${item.title}</strong>
    `;
    listEl.appendChild(row);
  });
}

// Implementasi jQuery untuk Filter Track & Pencarian Sesi
$(document).ready(function () {
  if ($("#agenda-list-container").length) {
    renderAgendaCards(forumSessions);
    renderSavedSidebar();

    let currentTrack = "Semua";

    function filterSessions() {
      const keyword = $("#agenda-search").val().toLowerCase();
      const filtered = forumSessions.filter((item) => {
        const matchTrack = currentTrack === "Semua" || item.track === currentTrack;
        const matchKeyword =
          item.title.toLowerCase().includes(keyword) ||
          item.speaker.toLowerCase().includes(keyword);
        return matchTrack && matchKeyword;
      });

      $("#agenda-list-container").fadeOut(140, function () {
        renderAgendaCards(filtered);
        $(this).fadeIn(180);
      });
    }

    $(".pill-filter").on("click", function () {
      $(".pill-filter").removeClass("active");
      $(this).addClass("active");
      currentTrack = $(this).data("track");
      filterSessions();
    });

    $("#agenda-search").on("keyup", function () {
      filterSessions();
    });
  }
});

/* ==========================================================================
   5. HALAMAN RESERVASI: PILIH TIKET, DISKON GRUP, VALIDASI & E-PASS
   ========================================================================== */
function renderPackageCards() {
  const grid = document.getElementById("ticket-packages");
  if (!grid) return;

  const pkgs = getPackages();
  grid.innerHTML = "";

  pkgs.forEach((pkg) => {
    const isActive = pkg.id === chosenPkgId ? "active-pkg" : "";
    const featHtml = pkg.features.map((f) => `<li>• ${f}</li>`).join("");

    const card = document.createElement("article");
    card.className = `soft-card pkg-card ${isActive}`;
    card.innerHTML = `
      <div class="pkg-top">
        <span class="soft-pill" style="margin-bottom:0;">${pkg.tag}</span>
        <span class="pkg-seats">Sisa ${pkg.seats} kursi</span>
      </div>
      <h3>${pkg.name}</h3>
      <div class="pkg-price">${formatRupiah(pkg.price)}</div>
      <ul class="pkg-features">${featHtml}</ul>
      <button type="button" class="btn-soft ${
        pkg.id === chosenPkgId ? "btn-primary-soft" : "btn-glass"
      } btn-full" onclick="choosePackage('${pkg.id}')">
        ${pkg.id === chosenPkgId ? "✓ Kategori Terpilih" : "Pilih Kategori Ini"}
      </button>
    `;
    grid.appendChild(card);
  });
}

function choosePackage(pkgId) {
  chosenPkgId = pkgId;
  renderPackageCards();
  recalculateReservation();
}

function recalculateReservation() {
  const pkgs = getPackages();
  const activePkg = pkgs.find((p) => p.id === chosenPkgId) || pkgs[0];
  const qtyInput = document.getElementById("reg-quantity");
  const qty = Math.max(1, Math.min(10, parseInt(qtyInput?.value || "1", 10)));

  const subtotal = activePkg.price * qty;
  // Selection: Diskon grup otomatis 15% jika membeli >= 3 tiket
  const groupDiscount = qty >= 3 ? Math.round(subtotal * 0.15) : 0;
  const grandTotal = Math.max(0, subtotal - groupDiscount - promoCodeDiscount);

  document.getElementById("display-pkg-name").textContent = activePkg.name;
  document.getElementById("display-pkg-price").textContent =
    formatRupiah(activePkg.price) + " / peserta";
  document.getElementById("line-subtotal").textContent = formatRupiah(subtotal);
  document.getElementById("line-group-disc").textContent = "- " + formatRupiah(groupDiscount);
  document.getElementById("line-promo-disc").textContent = "- " + formatRupiah(promoCodeDiscount);
  document.getElementById("line-grand-total").textContent = formatRupiah(grandTotal);
}

// EventListener Kode Promo
const applyCodeBtn = document.getElementById("apply-code-btn");
if (applyCodeBtn) {
  applyCodeBtn.addEventListener("click", function () {
    const code = document.getElementById("promo-code-input").value.trim().toUpperCase();
    const note = document.getElementById("promo-note-text");

    if (code === "VENTURA26") {
      promoCodeDiscount = 20000;
      note.textContent = "Kode VENTURA26 aktif! Potongan Rp 20.000 diterapkan.";
      note.style.color = "#38A169";
    } else {
      promoCodeDiscount = 0;
      note.textContent = "Kode promo tidak valid. Coba gunakan: VENTURA26";
      note.style.color = "#D64545";
    }
    recalculateReservation();
  });
}

// EventListener Validasi Form Pendaftaran
const bookingForm = document.getElementById("booking-form");
if (bookingForm) {
  document.getElementById("reg-quantity")?.addEventListener("input", recalculateReservation);

  bookingForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const fullName = document.getElementById("reg-fullname").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const whatsapp = document.getElementById("reg-whatsapp").value.trim();
    const institution = document.getElementById("reg-institution").value.trim();
    const quantity = parseInt(document.getElementById("reg-quantity").value, 10);
    const payment = document.getElementById("reg-payment").value;

    document.querySelectorAll(".validation-msg").forEach((el) => (el.textContent = ""));
    let isValid = true;

    if (fullName.length < 3) {
      document.getElementById("val-fullname").textContent = "Nama lengkap minimal 3 karakter.";
      isValid = false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      document.getElementById("val-email").textContent = "Masukkan alamat email yang valid.";
      isValid = false;
    }

    if (!/^[0-9]{10,14}$/.test(whatsapp)) {
      document.getElementById("val-whatsapp").textContent = "Nomor WhatsApp harus 10-14 digit angka.";
      isValid = false;
    }

    if (institution.length < 2) {
      document.getElementById("val-institution").textContent = "Asal kampus/instansi wajib diisi.";
      isValid = false;
    }

    if (isNaN(quantity) || quantity < 1 || quantity > 10) {
      document.getElementById("val-quantity").textContent = "Jumlah tiket antara 1 hingga 10.";
      isValid = false;
    }

    if (!payment) {
      document.getElementById("val-payment").textContent = "Silakan pilih metode pembayaran.";
      isValid = false;
    }

    if (!isValid) return;

    const pkgs = getPackages();
    const idx = pkgs.findIndex((p) => p.id === chosenPkgId);
    const selectedPkg = pkgs[idx];

    if (selectedPkg.seats < quantity) {
      triggerToast("Maaf, sisa kursi untuk kategori ini tidak mencukupi.");
      return;
    }

    // Kurangi sisa kursi
    pkgs[idx].seats -= quantity;
    savePackages(pkgs);

    const subtotal = selectedPkg.price * quantity;
    const groupDiscount = quantity >= 3 ? Math.round(subtotal * 0.15) : 0;
    const totalPaid = Math.max(0, subtotal - groupDiscount - promoCodeDiscount);

    const newPass = {
      passId: "VF26-" + Math.floor(100000 + Math.random() * 900000),
      fullName,
      email,
      whatsapp,
      institution,
      packageName: selectedPkg.name,
      quantity,
      payment,
      totalPaid
    };

    const passes = getIssuedPasses();
    passes.unshift(newPass);
    saveIssuedPasses(passes);

    promoCodeDiscount = 0;
    bookingForm.reset();
    renderPackageCards();
    recalculateReservation();
    renderDigitalPasses();
    triggerToast("Reservasi berhasil! E-Pass telah diterbitkan di bawah.");
  });
}

function renderDigitalPasses() {
  const container = document.getElementById("digital-passes-grid");
  if (!container) return;

  const passes = getIssuedPasses();
  if (passes.length === 0) {
    container.innerHTML = `<div class="soft-card" style="padding:2rem; color:#646B86;">Belum ada E-Pass peserta yang diterbitkan.</div>`;
    return;
  }

  container.innerHTML = "";
  passes.forEach((p) => {
    const card = document.createElement("article");
    card.className = "soft-card epass-card";
    card.innerHTML = `
      <div class="epass-top">
        <span class="epass-code">${p.passId}</span>
        <span class="epass-status">Terverifikasi (${p.quantity} Tiket)</span>
      </div>
      <h3 style="margin-bottom:0.6rem;">${p.packageName}</h3>
      <div class="epass-details">
        <div><strong>Peserta:</strong> ${p.fullName}</div>
        <div><strong>Instansi:</strong> ${p.institution}</div>
        <div><strong>Kontak:</strong> ${p.whatsapp} • ${p.email}</div>
        <div><strong>Pembayaran:</strong> ${p.payment}</div>
      </div>
      <div class="epass-bottom">
        <span>Total Lunas</span>
        <span style="color:#5B6AD0;">${formatRupiah(p.totalPaid)}</span>
      </div>
    `;
    container.appendChild(card);
  });
}

/* ==========================================================================
   6. INISIALISASI HALAMAN
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  syncHeaderBadges();
  startEventCountdown();

  if (document.getElementById("ticket-packages")) {
    renderPackageCards();
    recalculateReservation();
    renderDigitalPasses();

    document.getElementById("clear-passes-btn")?.addEventListener("click", function () {
      localStorage.removeItem("ventura_passes");
      localStorage.removeItem("ventura_packages");
      syncHeaderBadges();
      renderPackageCards();
      renderDigitalPasses();
      triggerToast("Riwayat tiket & kuota kursi berhasil direset.");
    });
  }
});