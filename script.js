const STORAGE_KEY = "smartBankData_v1";

function getDefaultData() {
  return {
    userName: "علي حمادة",
    userImage: "",
    balance: 0,
    transactions: [],
  };
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultData();
    const parsed = JSON.parse(raw);
    return {
      ...getDefaultData(),
      ...parsed,
      transactions: Array.isArray(parsed.transactions)
        ? parsed.transactions
        : [],
    };
  } catch (e) {
    return getDefaultData();
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function toggleSidebar() {
  const sidebar = document.getElementById("rightSidebar");
  const overlay = document.getElementById("sidebarOverlay");
  if (!sidebar || !overlay) return;
  sidebar.classList.toggle("open");
  overlay.classList.toggle("show");
}

function renderSidebarUser(data) {
  const nameEl = document.getElementById("sidebarUserName");
  const imgEl = document.getElementById("sidebarAvatar");
  const fallbackEl = document.getElementById("sidebarAvatarFallback");

  if (nameEl) nameEl.textContent = data.userName || "مستخدم";

  if (imgEl && fallbackEl) {
    if (data.userImage) {
      imgEl.src = data.userImage;
      imgEl.classList.remove("hidden");
      fallbackEl.classList.add("hidden");
    } else {
      imgEl.classList.add("hidden");
      fallbackEl.classList.remove("hidden");
    }
  }
}

// تهيئة صفحة البنك الرئيسية
function initBankPage() {
  const data = loadData();
  renderSidebarUser(data);
  updateBankUI(data);
}

function updateBankUI(data) {
  const balanceEl = document.getElementById("cardBalance");
  const holderEl = document.getElementById("cardHolderName");
  const listEl = document.getElementById("transactionsList");

  if (balanceEl) {
    balanceEl.textContent = `${Number(data.balance).toFixed(2)} ج.م`;
  }
  if (holderEl) {
    holderEl.textContent = data.userName || "مستخدم";
  }

  if (listEl) {
    listEl.innerHTML = "";
    if (!data.transactions.length) {
      listEl.innerHTML = `<li class="empty-state">لا توجد عمليات حتى الآن</li>`;
      return;
    }

    data.transactions.forEach((tx) => {
      const li = document.createElement("li");
      li.className = `transaction-item ${tx.type === "deposit" ? "tx-deposit" : "tx-withdraw"}`;
      li.innerHTML = `
        <span>${tx.text}</span>
        <span>${tx.time || ""}</span>
      `;
      listEl.appendChild(li);
    });
  }
}

function showBankStatus(message, color = "#fff") {
  const msgEl = document.getElementById("statusMsg");
  if (!msgEl) return;
  msgEl.textContent = message;
  msgEl.style.color = color;
}

function getCurrentTimeString() {
  const now = new Date();
  return now.toLocaleTimeString("ar-EG", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// شحن الكارت برقم معين
function handleDeposit() {
  const input = document.getElementById("amountInput");
  const amount = parseFloat(input.value);

  if (isNaN(amount) || amount <= 0) {
    showBankStatus("من فضلك اكتب رقماً أكبر من صفر", "#ffb74d");
    return;
  }

  const data = loadData();
  data.balance = Number(data.balance) + amount;
  data.transactions.unshift({
    type: "deposit",
    text: `➕ إضافة +${amount.toFixed(2)} إلى الكارت`,
    time: getCurrentTimeString(),
  });

  saveData(data);
  updateBankUI(data);
  input.value = "";
  showBankStatus("تم شحن الكارت وتحديث الرصيد بنجاح", "#81c784");
}

// سحب رقم معين وتنقيصه من الرصيد والورقة
function handleWithdraw() {
  const input = document.getElementById("amountInput");
  const amount = parseFloat(input.value);

  if (isNaN(amount) || amount <= 0) {
    showBankStatus("من فضلك اكتب رقماً صحيحاً للسحب", "#ffb74d");
    return;
  }

  const data = loadData();
  if (amount > Number(data.balance)) {
    showBankStatus("الرصيد في الكارت لا يكفي لهذا السحب", "#ef5350");
    return;
  }

  data.balance = Number(data.balance) - amount;
  data.transactions.unshift({
    type: "withdraw",
    text: `➖ سحب -${amount.toFixed(2)} من الكارت`,
    time: getCurrentTimeString(),
  });

  saveData(data);
  updateBankUI(data);
  input.value = "";
  showBankStatus("تم سحب المبلغ وتنقيصه من الرصيد بنجاح", "#64b5f6");
}

function clearTransactions() {
  const data = loadData();
  data.transactions = [];
  saveData(data);
  updateBankUI(data);
  showBankStatus("تم مسح سجل العمليات", "#ccc");
}

// تهيئة صفحة الحساب الشخصي
let tempUploadedImage = "";

function initAccountPage() {
  const data = loadData();
  renderSidebarUser(data);

  const nameInput = document.getElementById("nameInput");
  const previewImg = document.getElementById("profilePreview");
  const fallbackEl = document.getElementById("profileFallback");

  if (nameInput) nameInput.value = data.userName || "";
  tempUploadedImage = data.userImage || "";

  if (previewImg && fallbackEl && tempUploadedImage) {
    previewImg.src = tempUploadedImage;
    previewImg.classList.remove("hidden");
    fallbackEl.classList.add("hidden");
  }
}

function handleImageUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    tempUploadedImage = e.target.result;
    const previewImg = document.getElementById("profilePreview");
    const fallbackEl = document.getElementById("profileFallback");
    if (previewImg && fallbackEl) {
      previewImg.src = tempUploadedImage;
      previewImg.classList.remove("hidden");
      fallbackEl.classList.add("hidden");
    }
  };
  reader.readAsDataURL(file);
}

function saveAccountChanges() {
  const nameInput = document.getElementById("nameInput");
  const msgEl = document.getElementById("accountMsg");
  const data = loadData();

  const cleanName = nameInput ? nameInput.value.trim() : "";
  data.userName = cleanName || data.userName || "مستخدم";
  data.userImage = tempUploadedImage || data.userImage || "";

  saveData(data);
  renderSidebarUser(data);

  if (msgEl) {
    msgEl.textContent = "تم حفظ الاسم والصورة بنجاح";
    msgEl.style.color = "#81c784";
  }
}
