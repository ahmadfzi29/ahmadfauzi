/* =========================================================
   BayarKita — app.js
   Main application logic (Vanilla JS, no framework)
   ========================================================= */

(() => {
  "use strict";

  /* ---------------------- STATE ---------------------- */
  let currentCategory = "pln";
  let currentSppNim = null;
  let selectedPulsaType = "pulsa";
  let selectedProvider = null;
  let selectedNominal = null;
  let selectedPaket = null;
  let selectedBank = "BCA";
  let selectedMethod = "va";
  let qrisCountdownTimer = null;

  /* Payload disiapkan sebelum modal pembayaran dibuka */
  let pendingPayment = null; // { category, refId, desc, amount, meta }
  let lastReceiptTrx = null;

  /* ---------------------- INIT ---------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    lucide.createIcons();
    initNavigation();
    initTheme();
    initDashboard();
    initBillForm();
    initSppForms();
    initPulsaForm();
    initPaymentModal();
    initReceiptModal();
    initRiwayat();
    initFaq();
    refreshBalance();
  });

  /* =======================================================
     NAVIGATION
     ======================================================= */
  const VIEW_META = {
    dashboard: { title: "Beranda", sub: "Ringkasan akun dan aktivitas pembayaranmu" },
    tagihan: { title: "Bayar Tagihan", sub: "Listrik, PDAM, internet, hingga seminar — satu alur untuk semua" },
    spp: { title: "Biaya Kuliah", sub: "Cek dan bayar cicilan SPP berdasarkan NIM atau kode tagihan" },
    pulsa: { title: "Isi Pulsa & Paket Data", sub: "Top up nomor kamu atau nomor lain dalam hitungan detik" },
    riwayat: { title: "Riwayat Transaksi", sub: "Semua transaksi tersimpan aman di perangkatmu" },
    bantuan: { title: "Bantuan / FAQ", sub: "Pertanyaan yang paling sering ditanyakan pengguna BayarKita" },
  };

  function goToView(name) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("is-active"));
    document.getElementById(`view-${name}`)?.classList.add("is-active");
    document.querySelectorAll(".navlink").forEach((b) => b.classList.toggle("is-active", b.dataset.view === name));
    const meta = VIEW_META[name];
    if (meta) {
      document.getElementById("viewTitle").textContent = meta.title;
      document.getElementById("viewSubtitle").textContent = meta.sub;
    }
    document.getElementById("content").scrollTop = 0;
    window.scrollTo({ top: 0, behavior: "smooth" });
    closeMobileDrawer();
  }

  function initNavigation() {
    document.querySelectorAll("[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => goToView(btn.dataset.view));
    });

    const mobileBtn = document.getElementById("mobileMenuBtn");
    const sidebar = document.getElementById("sidebar");
    let backdrop = null;

    mobileBtn.addEventListener("click", () => {
      sidebar.classList.add("is-open");
      backdrop = document.createElement("div");
      backdrop.className = "drawer-backdrop";
      backdrop.addEventListener("click", closeMobileDrawer);
      document.body.appendChild(backdrop);
    });
  }

  function closeMobileDrawer() {
    document.getElementById("sidebar").classList.remove("is-open");
    document.querySelector(".drawer-backdrop")?.remove();
  }

  function initTheme() {
    const toggle = document.getElementById("themeToggle");
    const app = document.querySelector(".app");
    const saved = localStorage.getItem("bayarkita_theme") || "light";
    app.setAttribute("data-theme", saved);
    updateThemeBtn(saved);

    toggle.addEventListener("click", () => {
      const next = app.getAttribute("data-theme") === "dark" ? "light" : "dark";
      app.setAttribute("data-theme", next);
      localStorage.setItem("bayarkita_theme", next);
      updateThemeBtn(next);
    });
  }

  function updateThemeBtn(mode) {
    const toggle = document.getElementById("themeToggle");
    toggle.innerHTML = mode === "dark"
      ? `<i data-lucide="sun"></i><span>Mode Terang</span>`
      : `<i data-lucide="moon"></i><span>Mode Gelap</span>`;
    lucide.createIcons({ nodes: [toggle] });
  }

  /* =======================================================
     DASHBOARD
     ======================================================= */
  function initDashboard() {
    const quickGrid = document.getElementById("quickGrid");
    const items = [
      { icon: "zap", title: "Listrik PLN", desc: "Bayar tagihan listrik bulanan", view: "tagihan", cat: "pln" },
      { icon: "graduation-cap", title: "Biaya Kuliah", desc: "Cicilan SPP per semester", view: "spp" },
      { icon: "smartphone", title: "Isi Pulsa", desc: "Semua provider, semua nominal", view: "pulsa" },
      { icon: "droplets", title: "PDAM", desc: "Tagihan air rumah tangga", view: "tagihan", cat: "pdam" },
    ];
    quickGrid.innerHTML = items.map((it) => `
      <button class="quick-card" data-view="${it.view}" data-cat="${it.cat || ""}">
        <span class="quick-card__icon"><i data-lucide="${it.icon}"></i></span>
        <span class="quick-card__title">${it.title}</span>
        <p class="quick-card__desc">${it.desc}</p>
      </button>
    `).join("");
    quickGrid.querySelectorAll(".quick-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        goToView(btn.dataset.view);
        if (btn.dataset.cat) switchCategory(btn.dataset.cat);
      });
    });
    lucide.createIcons({ nodes: [quickGrid] });
    renderRecentTransactions();
  }

  function renderRecentTransactions() {
    const list = document.getElementById("recentTrxList");
    const trx = getTransactions().slice(0, 4);
    if (trx.length === 0) {
      list.innerHTML = `<p class="empty-hint">Belum ada transaksi. Mulai bayar tagihan pertamamu!</p>`;
      return;
    }
    list.innerHTML = trx.map(trxRowHtml).join("");
    lucide.createIcons({ nodes: [list] });
  }

  function trxRowHtml(t) {
    const iconMap = { tagihan: "receipt", spp: "graduation-cap", pulsa: "smartphone" };
    return `
      <div class="trx-row">
        <span class="trx-row__icon"><i data-lucide="${iconMap[t.category] || "receipt"}"></i></span>
        <div class="trx-row__main">
          <p class="trx-row__title">${t.desc}</p>
          <p class="trx-row__sub">${formatDateTime(t.date)} · ${t.method.toUpperCase()}</p>
        </div>
        <span class="trx-row__amount">${formatCurrency(t.amount)}</span>
      </div>
    `;
  }

  function refreshBalance() {
    document.getElementById("balanceDisplay").textContent = formatCurrency(getBalance());
  }

  /* =======================================================
     BAYAR TAGIHAN
     ======================================================= */
  const CATEGORY_META = {
    pln: { label: "Nomor Pelanggan PLN", placeholder: "Contoh: 111222333444", sample: "Coba: 111222333444, 222333444555, 333444555666" },
    pdam: { label: "Nomor Pelanggan PDAM", placeholder: "Contoh: PDAM001122", sample: "Coba: PDAM001122, PDAM002233, PDAM003344" },
    internet: { label: "Nomor Pelanggan Internet", placeholder: "Contoh: INET778899", sample: "Coba: INET778899, INET889900, INET990011" },
    seminar: { label: "Kode Registrasi Seminar/Event", placeholder: "Contoh: SEM2026UX01", sample: "Coba: SEM2026UX01, SEM2026DS02, SEM2026WD03" },
  };

  function switchCategory(cat) {
    currentCategory = cat;
    document.querySelectorAll("#view-tagihan .tab").forEach((t) => {
      const active = t.dataset.category === cat;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active);
    });
    const meta = CATEGORY_META[cat];
    document.getElementById("billIdLabel").textContent = meta.label;
    document.getElementById("billId").placeholder = meta.placeholder;
    document.getElementById("billSampleHint").textContent = meta.sample;
    document.getElementById("billId").value = "";
    document.getElementById("billIdError").textContent = "";
    document.getElementById("billResultArea").hidden = true;
  }

  function initBillForm() {
    document.querySelectorAll("#view-tagihan .tab").forEach((tab) => {
      tab.addEventListener("click", () => switchCategory(tab.dataset.category));
    });
    switchCategory("pln");

    const form = document.getElementById("billForm");
    const input = document.getElementById("billId");
    const errorEl = document.getElementById("billIdError");

    input.addEventListener("input", debounce(() => {
      input.classList.remove("has-error");
      errorEl.textContent = "";
    }, 150));

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const value = input.value.trim();

      if (!value) {
        setFieldError(input, errorEl, "Nomor pelanggan wajib diisi.");
        return;
      }
      if (!isValidCustomerId(value, currentCategory)) {
        const rule = currentCategory === "seminar"
          ? "Gunakan 6–15 karakter huruf/angka."
          : "Gunakan 8–12 digit angka saja.";
        setFieldError(input, errorEl, `Format tidak valid. ${rule}`);
        return;
      }

      const btn = document.getElementById("checkBillBtn");
      setBtnLoading(btn, true, "Mengecek...");
      await simulateDelay(900);
      setBtnLoading(btn, false, `<i data-lucide="search"></i>Cek Tagihan`);

      const bill = billData[currentCategory][value];
      const resultArea = document.getElementById("billResultArea");

      if (!bill) {
        resultArea.hidden = true;
        showToast("Nomor pelanggan tidak ditemukan. Periksa kembali nomor yang dimasukkan.", "error");
        setFieldError(input, errorEl, "Data tidak ditemukan untuk nomor ini.");
        return;
      }

      const total = bill.amount + bill.fine;
      resultArea.hidden = false;
      resultArea.innerHTML = `
        <div class="bill-card">
          <div><p class="bill-field__label">Nama Pelanggan</p><p class="bill-field__value">${bill.name}</p></div>
          <div><p class="bill-field__label">Periode</p><p class="bill-field__value">${bill.period}</p></div>
          <div><p class="bill-field__label">Tagihan Pokok</p><p class="bill-field__value mono">${formatCurrency(bill.amount)}</p></div>
          <div><p class="bill-field__label">Denda</p><p class="bill-field__value mono">${bill.fine ? formatCurrency(bill.fine) : "—"}</p></div>
          <div><p class="bill-field__label">Jatuh Tempo</p><p class="bill-field__value">${formatDate(bill.dueDate)}</p></div>
          <div><p class="bill-field__label">Status</p><p class="bill-field__value"><span class="badge badge--unpaid">Belum Lunas</span></p></div>
          <div class="bill-card__full">
            <p class="bill-field__label">Total yang harus dibayar</p>
            <p class="bill-field__value total">${formatCurrency(total)}</p>
          </div>
        </div>
        <button class="btn btn--primary btn--block" id="payBillBtn"><i data-lucide="arrow-right-circle"></i>Lanjut ke Pembayaran</button>
      `;
      lucide.createIcons({ nodes: [resultArea] });

      document.getElementById("payBillBtn").addEventListener("click", () => {
        openPaymentModal({
          category: "tagihan",
          refId: value,
          desc: `${categoryDisplayName(currentCategory)} — ${bill.name}`,
          amount: total,
          meta: { Kategori: categoryDisplayName(currentCategory), "No. Pelanggan": value, Nama: bill.name, Periode: bill.period },
        });
      });
    });
  }

  function categoryDisplayName(cat) {
    return { pln: "Listrik PLN", pdam: "PDAM", internet: "Internet", seminar: "Seminar/Event" }[cat] || cat;
  }

  /* =======================================================
     SPP / BIAYA KULIAH
     ======================================================= */
  function initSppForms() {
    const nimForm = document.getElementById("nimForm");
    const nimInput = document.getElementById("nimInput");
    const nimError = document.getElementById("nimError");

    nimInput.addEventListener("input", () => { nimInput.classList.remove("has-error"); nimError.textContent = ""; });

    nimForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nim = nimInput.value.trim();
      if (!nim) return setFieldError(nimInput, nimError, "NIM wajib diisi.");
      if (!/^[0-9]{6,12}$/.test(nim)) return setFieldError(nimInput, nimError, "NIM harus berupa angka (6–12 digit).");

      const btn = nimForm.querySelector("button[type=submit]");
      setBtnLoading(btn, true, "Mencari...");
      await simulateDelay(800);
      setBtnLoading(btn, false, `<i data-lucide="list-checks"></i>Lihat Tagihan Semester`);

      const student = sppData[nim];
      if (!student) {
        showToast("NIM tidak terdaftar dalam sistem simulasi.", "error");
        setFieldError(nimInput, nimError, "NIM tidak ditemukan.");
        document.getElementById("sppResultArea").hidden = true;
        return;
      }
      currentSppNim = nim;
      renderSppList(nim);
    });

    const codeForm = document.getElementById("sppCodeForm");
    const codeInput = document.getElementById("sppCodeInput");
    const codeError = document.getElementById("sppCodeError");

    codeInput.addEventListener("input", () => { codeInput.classList.remove("has-error"); codeError.textContent = ""; });

    codeForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const code = codeInput.value.trim();
      if (!code) return setFieldError(codeInput, codeError, "Kode tagihan wajib diisi.");

      const btn = codeForm.querySelector("button[type=submit]");
      setBtnLoading(btn, true, "Mencari...");
      await simulateDelay(700);
      setBtnLoading(btn, false, `<i data-lucide="search"></i>Cari Kode Tagihan`);

      const found = findSppByCode(code);
      if (!found) {
        showToast("Kode tagihan tidak ditemukan.", "error");
        setFieldError(codeInput, codeError, "Kode tidak ditemukan.");
        return;
      }
      renderSppSingleResult(found);
    });
  }

  function renderSppSingleResult(found) {
    const { item, student } = found;
    const resultArea = document.getElementById("sppResultArea");
    resultArea.hidden = false;
    const statusBadge = item.status === "paid"
      ? `<span class="badge badge--paid">Lunas</span>`
      : `<span class="badge badge--unpaid">Belum Lunas</span>`;
    resultArea.innerHTML = `
      <div class="panel">
        <h3 class="panel__title">Detail Kode Tagihan</h3>
        <div class="bill-card">
          <div><p class="bill-field__label">Kode Tagihan</p><p class="bill-field__value mono">${item.id}</p></div>
          <div><p class="bill-field__label">Mahasiswa</p><p class="bill-field__value">${student.studentName}</p></div>
          <div><p class="bill-field__label">Jenis</p><p class="bill-field__value">${item.type} · Semester ${item.period}</p></div>
          <div><p class="bill-field__label">Status</p><p class="bill-field__value">${statusBadge}</p></div>
          <div class="bill-card__full"><p class="bill-field__label">Deskripsi</p><p class="bill-field__value">${item.desc}</p></div>
          <div class="bill-card__full">
            <p class="bill-field__label">Jumlah</p>
            <p class="bill-field__value total">${formatCurrency(item.amount)}</p>
          </div>
        </div>
        ${item.status === "paid"
          ? `<p class="hint">Tagihan ini sudah lunas, tidak perlu dibayar kembali.</p>`
          : `<button class="btn btn--primary btn--block" id="paySppSingleBtn"><i data-lucide="arrow-right-circle"></i>Bayar Item Ini</button>`
        }
      </div>
    `;
    lucide.createIcons({ nodes: [resultArea] });
    if (item.status !== "paid") {
      document.getElementById("paySppSingleBtn").addEventListener("click", () => {
        openPaymentModal({
          category: "spp",
          refId: item.id,
          desc: `SPP — ${item.desc}`,
          amount: item.amount,
          meta: { NIM: found.nim, Mahasiswa: student.studentName, "Kode Tagihan": item.id },
          onSuccess: () => markSppPaid(found.nim, [item.id]),
        });
      });
    }
  }

  function renderSppList(nim) {
    const student = sppData[nim];
    const resultArea = document.getElementById("sppResultArea");
    resultArea.hidden = false;
    resultArea.innerHTML = `
      <div class="panel">
        <div class="spp-summary">
          <div>
            <p class="spp-summary__label">${student.studentName} · ${student.program}</p>
            <p class="spp-summary__value" id="sppTotalValue">Rp0</p>
          </div>
          <button class="btn btn--primary" id="paySppSelectedBtn" disabled><i data-lucide="wallet"></i>Bayar Terpilih</button>
        </div>
        <div class="spp-list" id="sppItemsList"></div>
      </div>
    `;
    const listEl = document.getElementById("sppItemsList");
    listEl.innerHTML = student.items.map((item) => `
      <label class="spp-item ${item.status === "paid" ? "is-paid" : ""}">
        <input type="checkbox" data-id="${item.id}" data-amount="${item.amount}" ${item.status === "paid" ? "disabled" : ""}/>
        <div class="spp-item__main">
          <p class="spp-item__desc">${item.desc}</p>
          <p class="spp-item__meta">${item.id} · Semester ${item.period}</p>
        </div>
        <span class="spp-item__amount">${formatCurrency(item.amount)}</span>
        ${item.status === "paid" ? `<span class="badge badge--paid">Lunas</span>` : `<span class="badge badge--unpaid">Belum Lunas</span>`}
      </label>
    `).join("");
    lucide.createIcons({ nodes: [resultArea] });

    const checkboxes = listEl.querySelectorAll("input[type=checkbox]");
    const totalValueEl = document.getElementById("sppTotalValue");
    const paySelectedBtn = document.getElementById("paySppSelectedBtn");

    function updateTotal() {
      let total = 0;
      let count = 0;
      checkboxes.forEach((cb) => { if (cb.checked) { total += Number(cb.dataset.amount); count++; } });
      totalValueEl.textContent = formatCurrency(total);
      paySelectedBtn.disabled = count === 0;
    }
    checkboxes.forEach((cb) => cb.addEventListener("change", updateTotal));
    updateTotal();

    paySelectedBtn.addEventListener("click", () => {
      const selectedIds = [];
      let total = 0;
      checkboxes.forEach((cb) => { if (cb.checked) { selectedIds.push(cb.dataset.id); total += Number(cb.dataset.amount); } });
      if (selectedIds.length === 0) return showToast("Pilih minimal satu item cicilan untuk dibayar.", "warning");

      openPaymentModal({
        category: "spp",
        refId: selectedIds.join(", "),
        desc: `SPP — ${selectedIds.length} item cicilan (${student.studentName})`,
        amount: total,
        meta: { NIM: nim, Mahasiswa: student.studentName, "Jumlah Item": `${selectedIds.length} item` },
        onSuccess: () => { markSppPaid(nim, selectedIds); renderSppList(nim); },
      });
    });
  }

  function markSppPaid(nim, ids) {
    const student = sppData[nim];
    student.items.forEach((it) => { if (ids.includes(it.id)) it.status = "paid"; });
  }

  /* =======================================================
     ISI PULSA & PAKET DATA
     ======================================================= */
  function initPulsaForm() {
    const grid = document.getElementById("providerGrid");
    grid.innerHTML = providerData.map((p) => `
      <button type="button" class="provider-card" data-id="${p.id}">
        <span class="provider-dot" style="background:${p.color}">${p.name.slice(0, 1)}</span>
        <span>${p.name}</span>
      </button>
    `).join("");
    grid.querySelectorAll(".provider-card").forEach((card) => {
      card.addEventListener("click", () => selectProvider(card.dataset.id));
    });

    const nominalGrid = document.getElementById("nominalGrid");
    nominalGrid.innerHTML = pulsaNominal.map((n) => `
      <button type="button" class="nominal-btn" data-value="${n}">${formatCurrency(n)}</button>
    `).join("");
    nominalGrid.querySelectorAll(".nominal-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById("customNominal").value = "";
        nominalGrid.querySelectorAll(".nominal-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        selectedNominal = Number(btn.dataset.value);
      });
    });
    document.getElementById("customNominal").addEventListener("input", (e) => {
      nominalGrid.querySelectorAll(".nominal-btn").forEach((b) => b.classList.remove("is-active"));
      selectedNominal = Number(e.target.value) || null;
    });

    const paketGrid = document.getElementById("paketGrid");
    paketGrid.innerHTML = paketData.map((p) => `
      <button type="button" class="paket-card" data-id="${p.id}">
        <p class="paket-card__name">${p.name}</p>
        <p class="paket-card__meta">Berlaku ${p.validity}</p>
        <span class="paket-card__price">${formatCurrency(p.price)}</span>
      </button>
    `).join("");
    paketGrid.querySelectorAll(".paket-card").forEach((card) => {
      card.addEventListener("click", () => {
        paketGrid.querySelectorAll(".paket-card").forEach((c) => c.classList.remove("is-active"));
        card.classList.add("is-active");
        selectedPaket = paketData.find((p) => p.id === card.dataset.id);
      });
    });

    document.querySelectorAll("#pulsaTypeToggle .segmented__btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedPulsaType = btn.dataset.type;
        document.querySelectorAll("#pulsaTypeToggle .segmented__btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        document.getElementById("nominalGroup").hidden = selectedPulsaType !== "pulsa";
        document.getElementById("paketGroup").hidden = selectedPulsaType !== "paket";
      });
    });

    const phoneInput = document.getElementById("phoneInput");
    const phoneHint = document.getElementById("phoneHint");
    const phoneError = document.getElementById("phoneError");
    phoneInput.addEventListener("input", debounce(() => {
      phoneInput.classList.remove("has-error");
      phoneError.textContent = "";
      const val = phoneInput.value.trim();
      if (isValidPhone(val)) {
        const provider = detectProvider(val);
        if (provider) {
          selectProvider(provider.id, false);
          phoneHint.textContent = `Terdeteksi provider: ${provider.name}`;
        } else {
          phoneHint.textContent = "Provider tidak terdeteksi otomatis — silakan pilih manual di atas.";
        }
      } else {
        phoneHint.textContent = "Provider akan terdeteksi otomatis dari nomor kamu.";
      }
    }, 250));

    document.getElementById("pulsaForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const phone = phoneInput.value.trim();

      if (!phone) return setFieldError(phoneInput, phoneError, "Nomor HP wajib diisi.");
      if (!isValidPhone(phone)) return setFieldError(phoneInput, phoneError, "Nomor harus 10–13 digit dan diawali 08.");
      if (!selectedProvider) { showToast("Pilih provider terlebih dahulu.", "warning"); return; }

      if (selectedPulsaType === "pulsa") {
        if (!selectedNominal || selectedNominal < 5000) {
          showToast("Pilih nominal pulsa atau masukkan nominal custom minimal Rp5.000.", "warning");
          return;
        }
        openPaymentModal({
          category: "pulsa",
          refId: phone,
          desc: `Pulsa ${selectedProvider.name} — ${phone}`,
          amount: selectedNominal,
          meta: { Provider: selectedProvider.name, "No. Tujuan": phone, Jenis: "Pulsa" },
        });
      } else {
        if (!selectedPaket) { showToast("Pilih paket data terlebih dahulu.", "warning"); return; }
        openPaymentModal({
          category: "pulsa",
          refId: phone,
          desc: `${selectedPaket.name} — ${selectedProvider.name} — ${phone}`,
          amount: selectedPaket.price,
          meta: { Provider: selectedProvider.name, "No. Tujuan": phone, Paket: selectedPaket.name, Masa_Aktif: selectedPaket.validity },
        });
      }
    });
  }

  function selectProvider(id, scroll = true) {
    selectedProvider = providerData.find((p) => p.id === id);
    document.querySelectorAll(".provider-card").forEach((c) => c.classList.toggle("is-active", c.dataset.id === id));
  }

  /* =======================================================
     PAYMENT MODAL
     ======================================================= */
  function initPaymentModal() {
    document.querySelectorAll(".method-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        selectedMethod = tab.dataset.method;
        document.querySelectorAll(".method-tab").forEach((t) => t.classList.toggle("is-active", t === tab));
        renderMethodPanel();
      });
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });

    document.getElementById("payNowBtn").addEventListener("click", handlePayNow);
  }

  function openPaymentModal(payload) {
    pendingPayment = payload;
    selectedMethod = "va";
    selectedBank = "BCA";
    document.querySelectorAll(".method-tab").forEach((t) => t.classList.toggle("is-active", t.dataset.method === "va"));

    document.getElementById("paySummary").innerHTML = `
      <div>
        <p class="pay-summary__desc">${payload.desc}</p>
        <p class="pay-summary__amount">${formatCurrency(payload.amount)}</p>
      </div>
      <i data-lucide="receipt-text" style="color:var(--teal-700);width:28px;height:28px;"></i>
    `;
    lucide.createIcons({ nodes: [document.getElementById("paySummary")] });

    renderMethodPanel();
    openModal("paymentModal");
  }

  function renderMethodPanel() {
    const panel = document.getElementById("methodPanel");
    if (qrisCountdownTimer) { clearInterval(qrisCountdownTimer); qrisCountdownTimer = null; }

    if (selectedMethod === "va") {
      panel.innerHTML = `
        <p class="form__label-static" style="margin-bottom:10px;">Pilih Bank Tujuan</p>
        <div class="bank-select-grid" id="bankSelectGrid">
          ${BANK_LIST.map((b) => `<button type="button" class="bank-opt ${b.code === selectedBank ? "is-active" : ""}" data-bank="${b.code}">${b.code}</button>`).join("")}
        </div>
        <div class="ticket">
          <div>
            <p class="ticket__label">Nomor Virtual Account (${selectedBank})</p>
            <p class="ticket__value" id="vaNumber">${generateVA(selectedBank)}</p>
          </div>
          <button type="button" class="ticket__copy" id="copyVaBtn"><i data-lucide="copy"></i>Salin</button>
        </div>
        <p class="hint">Transfer sesuai nominal ke nomor VA di atas melalui ATM, mobile banking, atau internet banking ${selectedBank}. Pembayaran akan terverifikasi otomatis (simulasi).</p>
      `;
      lucide.createIcons({ nodes: [panel] });
      panel.querySelectorAll(".bank-opt").forEach((btn) => {
        btn.addEventListener("click", () => { selectedBank = btn.dataset.bank; renderMethodPanel(); });
      });
      panel.querySelector("#copyVaBtn").addEventListener("click", () => {
        const va = panel.querySelector("#vaNumber").textContent;
        navigator.clipboard?.writeText(va);
        showToast("Nomor VA berhasil disalin.", "success");
      });
    } else if (selectedMethod === "qris") {
      const trxCode = generateTrxId();
      panel.innerHTML = `
        <div class="qris-box">
          <div id="qrcodeCanvas"></div>
          <p class="hint">Pindai kode QR di atas menggunakan aplikasi m-banking atau e-wallet apa pun yang mendukung QRIS.</p>
          <p class="qris-timer" id="qrisTimer">05:00</p>
        </div>
      `;
      const qrEl = panel.querySelector("#qrcodeCanvas");
      if (window.QRCode) {
        new QRCode(qrEl, { text: `BAYARKITA|${trxCode}|${pendingPayment.amount}`, width: 168, height: 168, colorDark: "#0C3B3A" });
      } else {
        qrEl.textContent = "QR tidak dapat dimuat (offline).";
      }
      let seconds = 300;
      const timerEl = panel.querySelector("#qrisTimer");
      qrisCountdownTimer = setInterval(() => {
        seconds--;
        const m = String(Math.floor(seconds / 60)).padStart(2, "0");
        const s = String(seconds % 60).padStart(2, "0");
        timerEl.textContent = `${m}:${s}`;
        if (seconds <= 0) {
          clearInterval(qrisCountdownTimer);
          timerEl.textContent = "Kedaluwarsa";
          showToast("Kode QRIS kedaluwarsa, silakan buat ulang.", "warning");
        }
      }, 1000);
    } else if (selectedMethod === "teller") {
      panel.innerHTML = `
        <div class="ticket">
          <div>
            <p class="ticket__label">Kode Pembayaran</p>
            <p class="ticket__value">${generatePaymentCode()}</p>
          </div>
          <button type="button" class="ticket__copy" id="copyPayCodeBtn"><i data-lucide="copy"></i>Salin</button>
        </div>
        <p class="form__label-static" style="margin-bottom:6px;">Bayar di lokasi berikut</p>
        <div class="teller-list">
          ${TELLER_LOCATIONS.map((t) => `
            <div class="teller-item"><i data-lucide="map-pin"></i><div><b>${t.name}</b><span>${t.address}</span></div></div>
          `).join("")}
        </div>
      `;
      lucide.createIcons({ nodes: [panel] });
      panel.querySelector("#copyPayCodeBtn").addEventListener("click", (e) => {
        const code = panel.querySelector(".ticket__value").textContent;
        navigator.clipboard?.writeText(code);
        showToast("Kode pembayaran disalin.", "success");
      });
    }
  }

  async function handlePayNow() {
    if (!pendingPayment) return;
    if (!selectedMethod) { showToast("Pilih metode pembayaran terlebih dahulu.", "warning"); return; }

    closeModal("paymentModal");
    showLoading("Memproses pembayaran...");
    await simulateDelay(1400);
    hideLoading();

    const trx = {
      id: generateTrxId(),
      date: new Date().toISOString(),
      category: pendingPayment.category,
      desc: pendingPayment.desc,
      amount: pendingPayment.amount,
      method: selectedMethod,
      bank: selectedMethod === "va" ? selectedBank : null,
      meta: pendingPayment.meta,
      status: "success",
    };
    saveTransaction(trx);
    deductBalance(trx.amount);
    refreshBalance();
    renderRecentTransactions();

    if (typeof pendingPayment.onSuccess === "function") pendingPayment.onSuccess();

    showToast("Pembayaran berhasil diproses!", "success");
    lastReceiptTrx = trx;
    showReceipt(trx);
    pendingPayment = null;
  }

  /* =======================================================
     RECEIPT / STRUK
     ======================================================= */
  function initReceiptModal() {
    document.getElementById("printReceiptBtn").addEventListener("click", () => window.print());
    document.getElementById("downloadPdfBtn").addEventListener("click", downloadReceiptPdf);
  }

  function showReceipt(trx) {
    const area = document.getElementById("receiptArea");
    const metaRows = Object.entries(trx.meta || {}).map(([k, v]) => `
      <div class="receipt__row"><span>${k.replace(/_/g, " ")}</span><span>${v}</span></div>
    `).join("");
    area.innerHTML = `
      <div class="receipt__head">
        <span class="brand-mark" style="width:34px;height:34px;border-radius:9px;"><i data-lucide="wallet-cards"></i></span>
        <h3>BayarKita</h3>
        <p>Bukti Pembayaran Simulasi</p>
      </div>
      <div class="receipt__status">
        <i data-lucide="check-circle-2"></i>
        <p class="receipt__amount">${formatCurrency(trx.amount)}</p>
        <p style="text-align:center;color:var(--ink-soft);font-size:0.78rem;">${trx.desc}</p>
      </div>
      <div class="receipt__divider"></div>
      <div class="receipt__row"><span>ID Transaksi</span><span>${trx.id}</span></div>
      <div class="receipt__row"><span>Tanggal</span><span>${formatDateTime(trx.date)}</span></div>
      <div class="receipt__row"><span>Metode</span><span>${trx.method.toUpperCase()}${trx.bank ? " · " + trx.bank : ""}</span></div>
      ${metaRows}
      <div class="receipt__divider"></div>
      <div class="receipt__row"><span>Status</span><span style="color:var(--emerald-500);">BERHASIL</span></div>
    `;
    lucide.createIcons({ nodes: [area] });
    openModal("receiptModal");
  }

  function downloadReceiptPdf() {
    if (!lastReceiptTrx || !window.jspdf) { showToast("PDF tidak dapat dibuat.", "error"); return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: [80, 150] });
    let y = 12;
    doc.setFont("courier", "bold"); doc.setFontSize(12);
    doc.text("BayarKita", 40, y, { align: "center" }); y += 6;
    doc.setFontSize(8); doc.setFont("courier", "normal");
    doc.text("Bukti Pembayaran Simulasi", 40, y, { align: "center" }); y += 8;
    doc.setFontSize(11); doc.setFont("courier", "bold");
    doc.text(formatCurrency(lastReceiptTrx.amount), 40, y, { align: "center" }); y += 6;
    doc.setFontSize(7.5); doc.setFont("courier", "normal");
    doc.text(lastReceiptTrx.desc, 40, y, { align: "center", maxWidth: 70 }); y += 8;
    doc.text("--------------------------------", 40, y, { align: "center" }); y += 5;

    const rows = [
      ["ID Transaksi", lastReceiptTrx.id],
      ["Tanggal", formatDateTime(lastReceiptTrx.date)],
      ["Metode", lastReceiptTrx.method.toUpperCase() + (lastReceiptTrx.bank ? " " + lastReceiptTrx.bank : "")],
      ...Object.entries(lastReceiptTrx.meta || {}),
      ["Status", "BERHASIL"],
    ];
    rows.forEach(([k, v]) => {
      doc.text(String(k), 6, y);
      doc.text(String(v), 74, y, { align: "right" });
      y += 5.5;
    });
    doc.save(`Struk-${lastReceiptTrx.id}.pdf`);
    showToast("Struk PDF berhasil diunduh.", "success");
  }

  /* =======================================================
     RIWAYAT TRANSAKSI
     ======================================================= */
  function initRiwayat() {
    document.querySelectorAll("#view-riwayat .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("#view-riwayat .chip").forEach((c) => c.classList.remove("is-active"));
        chip.classList.add("is-active");
        renderRiwayatTable(chip.dataset.filter);
      });
    });
    document.getElementById("clearHistoryBtn").addEventListener("click", () => {
      if (getTransactions().length === 0) return showToast("Riwayat sudah kosong.", "info");
      if (confirm("Hapus semua riwayat transaksi? Tindakan ini tidak dapat dibatalkan.")) {
        clearTransactions();
        renderRiwayatTable("all");
        renderRecentTransactions();
        showToast("Riwayat transaksi berhasil dihapus.", "success");
      }
    });
    renderRiwayatTable("all");
  }

  function renderRiwayatTable(filter) {
    let trx = getTransactions();
    if (filter && filter !== "all") trx = trx.filter((t) => t.category === filter);
    const tbody = document.getElementById("riwayatTableBody");
    const emptyState = document.getElementById("riwayatEmpty");

    if (trx.length === 0) {
      tbody.innerHTML = "";
      emptyState.hidden = false;
      return;
    }
    emptyState.hidden = true;
    tbody.innerHTML = trx.map((t) => `
      <tr>
        <td class="mono">${formatDateTime(t.date)}</td>
        <td>${categoryLabel(t.category)}</td>
        <td>${t.desc}</td>
        <td>${t.method.toUpperCase()}${t.bank ? " " + t.bank : ""}</td>
        <td class="mono">${formatCurrency(t.amount)}</td>
        <td><span class="badge badge--paid">Berhasil</span></td>
        <td><button class="row-btn" data-trx-id="${t.id}">Lihat Struk</button></td>
      </tr>
    `).join("");
    tbody.querySelectorAll("[data-trx-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = getTransactions().find((t) => t.id === btn.dataset.trxId);
        if (found) { lastReceiptTrx = found; showReceipt(found); }
      });
    });
  }

  function categoryLabel(cat) {
    return { tagihan: "Tagihan", spp: "SPP", pulsa: "Pulsa/Paket" }[cat] || cat;
  }

  /* =======================================================
     FAQ
     ======================================================= */
  function initFaq() {
    const faqs = [
      { q: "Apakah ini transaksi uang sungguhan?", a: "Tidak. BayarKita adalah aplikasi simulasi untuk keperluan tugas akademik. Tidak ada uang nyata yang berpindah tangan." },
      { q: "Bagaimana cara mengetahui nomor pelanggan yang valid?", a: "Gunakan contoh nomor yang tersedia di bawah kolom input pada setiap kategori tagihan (misalnya untuk PLN, PDAM, dan Internet)." },
      { q: "Apa yang terjadi jika kode QRIS kedaluwarsa?", a: "Kode QRIS simulasi berlaku 5 menit. Jika sudah lewat, cukup buka kembali metode pembayaran QRIS untuk mendapatkan kode baru." },
      { q: "Bisakah saya membayar tagihan yang sudah lunas?", a: "Tidak. Item yang statusnya sudah Lunas tidak dapat dipilih atau dibayar kembali." },
      { q: "Di mana saya bisa melihat bukti pembayaran?", a: "Semua bukti pembayaran tersimpan di menu Riwayat Transaksi dan dapat dicetak atau diunduh sebagai PDF kapan saja." },
      { q: "Apakah data saya tersimpan di server?", a: "Tidak. Semua data transaksi hanya disimpan secara lokal di localStorage browser kamu sendiri." },
    ];
    const list = document.getElementById("faqList");
    list.innerHTML = faqs.map((f, i) => `
      <div class="faq-item" id="faq-${i}">
        <button class="faq-q" aria-expanded="false">${f.q}<i data-lucide="chevron-down"></i></button>
        <div class="faq-a">${f.a}</div>
      </div>
    `).join("");
    lucide.createIcons({ nodes: [list] });
    list.querySelectorAll(".faq-item").forEach((item) => {
      item.querySelector(".faq-q").addEventListener("click", () => {
        const isOpen = item.classList.contains("is-open");
        list.querySelectorAll(".faq-item").forEach((i) => { i.classList.remove("is-open"); i.querySelector(".faq-q").setAttribute("aria-expanded", "false"); });
        if (!isOpen) { item.classList.add("is-open"); item.querySelector(".faq-q").setAttribute("aria-expanded", "true"); }
      });
    });
  }

  /* =======================================================
     HELPERS: modal, loading, form error, button state
     ======================================================= */
  function openModal(id) { document.getElementById(id).hidden = false; }
  function closeModal(id) {
    document.getElementById(id).hidden = true;
    if (id === "paymentModal" && qrisCountdownTimer) { clearInterval(qrisCountdownTimer); qrisCountdownTimer = null; }
  }
  function showLoading(text) {
    document.getElementById("loadingText").textContent = text;
    document.getElementById("loadingOverlay").hidden = false;
  }
  function hideLoading() { document.getElementById("loadingOverlay").hidden = true; }

  function setFieldError(input, errorEl, message) {
    input.classList.add("has-error");
    errorEl.textContent = message;
  }

  function setBtnLoading(btn, isLoading, html) {
    btn.disabled = isLoading;
    btn.innerHTML = html;
    lucide.createIcons({ nodes: [btn] });
  }

})();
