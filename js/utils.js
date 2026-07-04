/* =========================================================
   BayarKita — utils.js
   Fungsi bantuan yang dipakai lintas modul.
   ========================================================= */

const STORAGE_KEYS = {
  TRANSACTIONS: "bayarkita_transactions",
  BALANCE: "bayarkita_balance",
};

/* ---------------------- Format ---------------------- */
function formatCurrency(num) {
  return "Rp" + Number(num).toLocaleString("id-ID");
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
}

function formatDateTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" }) +
    ", " + d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB";
}

/* ---------------------- Validasi ---------------------- */
function isValidCustomerId(value, type) {
  const v = value.trim();
  if (type === "seminar") return /^[A-Za-z0-9]{6,15}$/.test(v);
  return /^[0-9]{8,12}$/.test(v);
}

function isValidPhone(value) {
  const v = value.trim();
  return /^08[0-9]{8,11}$/.test(v);
}

function isValidNim(value) {
  return /^[0-9]{9}$/.test(value.trim()) || /^[0-9]{12}$/.test(value.trim());
}

/* ---------------------- Generator simulasi ---------------------- */
function generateVA(bankCode) {
  const rand = Math.floor(100000000000 + Math.random() * 899999999999).toString();
  return bankCode + rand.slice(0, 10);
}

function generatePaymentCode() {
  return "PAY-" + Math.floor(100000 + Math.random() * 899999);
}

function generateTrxId() {
  return "TRX" + Date.now().toString().slice(-10) + Math.floor(Math.random() * 90 + 10);
}

/* ---------------------- Storage ---------------------- */
function getTransactions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) || [];
  } catch {
    return [];
  }
}

function saveTransaction(trx) {
  const list = getTransactions();
  list.unshift(trx);
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(list));
}

function clearTransactions() {
  localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
}

function getBalance() {
  const val = localStorage.getItem(STORAGE_KEYS.BALANCE);
  if (val === null) {
    const initial = 1500000;
    localStorage.setItem(STORAGE_KEYS.BALANCE, initial);
    return initial;
  }
  return Number(val);
}

function setBalance(val) {
  localStorage.setItem(STORAGE_KEYS.BALANCE, Math.max(0, Math.round(val)));
}

function deductBalance(amount) {
  const current = getBalance();
  setBalance(current - amount);
}

/* ---------------------- Toast Notification ---------------------- */
function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  const icons = { success: "check-circle", error: "x-circle", info: "info", warning: "alert-triangle" };
  toast.innerHTML = `
    <i data-lucide="${icons[type] || "info"}" class="toast__icon"></i>
    <span class="toast__msg">${message}</span>
    <button class="toast__close" aria-label="Tutup notifikasi">&times;</button>
  `;
  container.appendChild(toast);
  if (window.lucide) lucide.createIcons({ nodes: [toast] });

  const remove = () => {
    toast.classList.add("toast--leaving");
    setTimeout(() => toast.remove(), 250);
  };
  toast.querySelector(".toast__close").addEventListener("click", remove);
  setTimeout(remove, 4000);
}

/* ---------------------- Debounce ---------------------- */
function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/* ---------------------- Simulasi loading ---------------------- */
function simulateDelay(ms = 1000) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
