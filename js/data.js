/* =========================================================
   BayarKita — data.js
   Seluruh data di file ini adalah DATA SIMULASI (dummy).
   Tidak terhubung ke server / database sungguhan.
   ========================================================= */

const BANK_LIST = [
  { code: "BCA", name: "Bank Central Asia" },
  { code: "BNI", name: "Bank Negara Indonesia" },
  { code: "MANDIRI", name: "Bank Mandiri" },
  { code: "BRI", name: "Bank Rakyat Indonesia" },
];

const TELLER_LOCATIONS = [
  { name: "Alfamart", address: "Jl. Merdeka No. 12, Tangerang Selatan" },
  { name: "Indomaret", address: "Jl. Kenanga No. 8, Tangerang Selatan" },
  { name: "Kantor Pos", address: "Jl. Diponegoro No. 21, Tangerang Selatan" },
  { name: "Loket PPOB Mitra", address: "Ruko Graha Raya Blok C3, Tangerang Selatan" },
];

/* ---------------------- PLN (Listrik) ---------------------- */
const billData = {
  pln: {
    "111222333444": { name: "Andi Saputra", period: "Juni 2026", amount: 245000, fine: 0, dueDate: "2026-07-20" },
    "222333444555": { name: "Sri Wulandari", period: "Juni 2026", amount: 180500, fine: 15000, dueDate: "2026-07-15" },
    "333444555666": { name: "Budi Hartono", period: "Juni 2026", amount: 412750, fine: 0, dueDate: "2026-07-22" },
    "444555666777": { name: "Dewi Anggraini", period: "Juni 2026", amount: 96000, fine: 5000, dueDate: "2026-07-10" },
    "555666777888": { name: "Rian Pratama", period: "Juni 2026", amount: 305200, fine: 0, dueDate: "2026-07-25" },
  },

  /* ---------------------- PDAM (Air) ---------------------- */
  pdam: {
    "PDAM001122": { name: "Andi Saputra", period: "Juni 2026", amount: 78000, fine: 0, dueDate: "2026-07-18" },
    "PDAM002233": { name: "Lestari Ningsih", period: "Juni 2026", amount: 65500, fine: 3000, dueDate: "2026-07-12" },
    "PDAM003344": { name: "Fajar Nugroho", period: "Juni 2026", amount: 92300, fine: 0, dueDate: "2026-07-28" },
  },

  /* ---------------------- Internet ---------------------- */
  internet: {
    "INET778899": { name: "Andi Saputra", period: "Juni 2026", amount: 385000, fine: 0, dueDate: "2026-07-17" },
    "INET889900": { name: "Nadia Kusuma", period: "Juni 2026", amount: 275000, fine: 20000, dueDate: "2026-07-05" },
    "INET990011": { name: "Hendra Wijaya", period: "Juni 2026", amount: 450000, fine: 0, dueDate: "2026-07-30" },
  },

  /* ---------------------- Seminar / Event (alphanumeric) ---------------------- */
  seminar: {
    "SEM2026UX01": { name: "Andi Saputra", period: "Workshop UI/UX Batch 3", amount: 150000, fine: 0, dueDate: "2026-07-14" },
    "SEM2026DS02": { name: "Kirana Ayu", period: "Seminar Data Science Nasional", amount: 225000, fine: 0, dueDate: "2026-07-19" },
    "SEM2026WD03": { name: "Yusuf Ramadhan", period: "Bootcamp Web Development", amount: 199000, fine: 10000, dueDate: "2026-07-08" },
  },
};

/* ---------------------- SPP / Biaya Kuliah ---------------------- */
const sppData = {
  "202310001": {
    studentName: "Andi Saputra",
    program: "S1 Teknik Informatika",
    items: [
      { id: "SPP-1-01", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", amount: 2500000, status: "unpaid", type: "UTS", period: "20252" },
      { id: "SPP-1-02", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", amount: 2500000, status: "unpaid", type: "UAS", period: "20252" },
      { id: "SPP-1-03", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", amount: 2500000, status: "paid", type: "Reguler", period: "20252" },
      { id: "SPP-1-04", desc: "Uang Praktikum Semester Ganjil 2025/2026", amount: 750000, status: "unpaid", type: "Praktikum", period: "20252" },
      { id: "SPP-1-05", desc: "Dana Pengembangan Fasilitas Kampus", amount: 500000, status: "paid", type: "Fasilitas", period: "20252" },
      { id: "SPP-1-06", desc: "Biaya SKS Tambahan (3 SKS)", amount: 450000, status: "unpaid", type: "SKS", period: "20252" },
      { id: "SPP-1-07", desc: "Biaya Ujian Kompetensi", amount: 300000, status: "unpaid", type: "Ujian", period: "20252" },
      { id: "SPP-1-08", desc: "Iuran Kemahasiswaan & Almamater", amount: 200000, status: "paid", type: "Kemahasiswaan", period: "20252" },
    ],
  },
  "202310002": {
    studentName: "Kirana Ayu",
    program: "S1 Sistem Informasi",
    items: [
      { id: "SPP-2-01", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", amount: 2350000, status: "unpaid", type: "UTS", period: "20252" },
      { id: "SPP-2-02", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", amount: 2350000, status: "unpaid", type: "UAS", period: "20252" },
      { id: "SPP-2-03", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", amount: 2350000, status: "unpaid", type: "Reguler", period: "20252" },
      { id: "SPP-2-04", desc: "Uang Praktikum Semester Ganjil 2025/2026", amount: 600000, status: "paid", type: "Praktikum", period: "20252" },
      { id: "SPP-2-05", desc: "Dana Pengembangan Fasilitas Kampus", amount: 500000, status: "unpaid", type: "Fasilitas", period: "20252" },
      { id: "SPP-2-06", desc: "Biaya Ujian Kompetensi", amount: 300000, status: "paid", type: "Ujian", period: "20252" },
    ],
  },
  "202310003": {
    studentName: "Yusuf Ramadhan",
    program: "S1 Manajemen Bisnis",
    items: [
      { id: "SPP-3-01", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", amount: 2100000, status: "unpaid", type: "UTS", period: "20252" },
      { id: "SPP-3-02", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", amount: 2100000, status: "unpaid", type: "UAS", period: "20252" },
      { id: "SPP-3-03", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", amount: 2100000, status: "unpaid", type: "Reguler", period: "20252" },
      { id: "SPP-3-04", desc: "Uang Praktikum Semester Ganjil 2025/2026", amount: 550000, status: "unpaid", type: "Praktikum", period: "20252" },
      { id: "SPP-3-05", desc: "Dana Pengembangan Fasilitas Kampus", amount: 500000, status: "paid", type: "Fasilitas", period: "20252" },
      { id: "SPP-3-06", desc: "Biaya SKS Tambahan (2 SKS)", amount: 300000, status: "unpaid", type: "SKS", period: "20252" },
      { id: "SPP-3-07", desc: "Iuran Kemahasiswaan & Almamater", amount: 200000, status: "unpaid", type: "Kemahasiswaan", period: "20252" },
    ],
  },
};

/* Lookup kode tagihan SPP individual -> { nim, item } */
function findSppByCode(code) {
  for (const nim in sppData) {
    const item = sppData[nim].items.find((i) => i.id === code || String(i.id).includes(code));
    if (item) return { nim, item, student: sppData[nim] };
  }
  return null;
}

/* ---------------------- Provider Pulsa ---------------------- */
const providerData = [
  { id: "telkomsel", name: "Telkomsel", prefixes: ["0811", "0812", "0813", "0821", "0822", "0852"], color: "#E4002B" },
  { id: "xl", name: "XL Axiata", prefixes: ["0817", "0818", "0819", "0859", "0877", "0878"], color: "#1F5EAB" },
  { id: "indosat", name: "Indosat Ooredoo", prefixes: ["0814", "0815", "0816", "0855", "0856", "0857", "0858"], color: "#FDB913" },
  { id: "tri", name: "Tri (3)", prefixes: ["0895", "0896", "0897", "0898", "0899"], color: "#8E1E90" },
  { id: "smartfren", name: "Smartfren", prefixes: ["0881", "0882", "0883", "0884", "0885", "0886", "0887", "0888", "0889"], color: "#E2231A" },
  { id: "axis", name: "Axis", prefixes: ["0831", "0832", "0833", "0838"], color: "#7A1FA2" },
];

const pulsaNominal = [10000, 25000, 50000, 100000, 200000];

const paketData = [
  { id: "pd1", name: "Paket Harian 1GB", validity: "1 Hari", price: 5000 },
  { id: "pd2", name: "Paket Mingguan 5GB", validity: "7 Hari", price: 25000 },
  { id: "pd3", name: "Paket Bulanan 15GB", validity: "30 Hari", price: 65000 },
  { id: "pd4", name: "Paket Bulanan Unlimited Malam", validity: "30 Hari", price: 45000 },
];

function detectProvider(phone) {
  const prefix = phone.slice(0, 4);
  return providerData.find((p) => p.prefixes.includes(prefix)) || null;
}
