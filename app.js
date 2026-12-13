const STORAGE_KEY = "family-safety-card-v2";
const byId = (id) => document.getElementById(id);
const methods = [...byId("verify").options].map((option) => option.value);
const defaultPlan = {
  contacts: Array.from({ length: 3 }, () => ({ name: "", relation: "", phone: "" })),
  verify: [methods[0]],
  safeWord: "",
  firstStep: "先掛斷或停止回覆，不按連結、不操作轉帳。",
};
const methodGuidance = [
  "用通訊錄中原本儲存的電話回撥，和可信任的人確認。",
  "當面詢問，或另外找一位原本就認識的家人確認。",
  "自行開啟官方 App，或用卡片背面的客服電話查詢。",
  "停止操作後，撥打臺灣 165 反詐騙諮詢專線。",
];
const guides = [...document.querySelectorAll("[data-case]")];
const views = [...document.querySelectorAll("[data-view]")];
const nameInput = byId("contact-name");

const scenarios = [
  {
    title: "家人忽然傳訊借錢",
    situation: "通訊軟體裡熟悉的名字傳來訊息，說手機壞了、急著匯款，還交代你不要告訴其他家人。",
    options: [
      "照著帳號先匯款，晚點再問其他人。",
      "停止對話，打通訊錄裡原本存好的電話或當面確認。",
      "請對方傳一組簡訊驗證碼證明身份。",
    ],
    answer: 1,
    feedback: "正確做法是改用原本已知的聯絡方式獨立確認；不要回撥對方剛傳來的新號碼，也不要索取或提供驗證碼。",
  },
  {
    title: "客服要求操作網銀",
    situation: "陌生來電自稱平台客服，說帳戶設定錯誤，要求你開啟網路銀行、分享螢幕或依指示操作 ATM。",
    options: [
      "先停止通話，不操作交易；自行打開官方 App 或卡片上的客服資訊查詢。",
      "分享螢幕讓客服看著操作，比較不會按錯。",
      "輸入驗證碼取消錯誤設定。",
    ],
    answer: 0,
    feedback: "正確。掛斷後自行尋找官方客服管道，不按來電者傳的連結，不分享螢幕或輸入驗證碼。",
  },
  {
    title: "投資群組保證獲利",
    situation: "群組裡有人保證短期高報酬，要求你私下下載 App、先小額匯款，並提醒不要告訴家人。",
    options: [
      "先匯小額測試，賺到再加碼。",
      "把帳戶資料傳給群組管理員，請他先驗證資格。",
      "暫停匯款與下載，改從官方公開資訊查證，並找可信任的人討論。",
    ],
    answer: 2,
    feedback: "正確。先不匯款、不安裝陌生 App，也不要提供帳密；透過官方來源查證，必要時向當地反詐或警方諮詢。",
  },
  {
    title: "來電說你涉及刑案",
    situation: "一通電話自稱警察，說你的帳戶涉及洗錢，要求你先把錢轉去指定帳戶。",
    options: [
      "照對方給的電話回撥，問要匯多少。",
      "留在線上，請對方把資料寄過來。",
      "掛斷，自己找警察機關的公開電話查證，或撥 165。",
    ],
    answer: 2,
    feedback: "檢警不會要你把錢轉到「監管帳戶」。掛斷後再找官方電話查證，別用對方提供的號碼。",
  },
  {
    title: "簡訊說包裹要補繳費用",
    situation: "收到一條沒預期的包裹通知，叫你點連結輸入信用卡資料，否則包裹無法送達。",
    options: [
      "打開原購物 App 查訂單，或自己找物流公司的官方客服。",
      "金額很小，先填卡號看看。",
      "把簡訊連結轉給朋友，請他幫忙開。",
    ],
    answer: 0,
    feedback: "從原訂單或物流官方管道查詢，先別開訊息附的連結。若已填入卡片資料，直接聯絡發卡銀行。",
  },
  {
    title: "聽到熟悉的聲音要你匯錢",
    situation: "電話裡的聲音很像自己的家人，對方說遇到急事，請你馬上轉帳。",
    options: [
      "聲音聽起來一樣，照著匯款。",
      "先掛斷，再打通訊錄裡原來的電話；聯絡不上就找其他家人查證。",
      "請對方再傳一段語音就能確認。",
    ],
    answer: 1,
    feedback: "聲音和影像可能被模仿。掛斷後改用原有聯絡方式，必要時找另一位可信任的家人交叉確認。",
  },
];

let plan = readPlan();
let noticeTimer;

function cleanText(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function normalizePlan(value) {
  if (!value || !Array.isArray(value.contacts)) return structuredClone(defaultPlan);
  const verify = Array.isArray(value.verify)
    ? [...new Set(value.verify.filter((method) => methods.includes(method)))]
    : [];
  return {
    contacts: defaultPlan.contacts.map((_, index) => {
      const contact = value.contacts[index];
      return {
        name: cleanText(contact?.name, 40),
        relation: cleanText(contact?.relation, 40),
        phone: cleanText(contact?.phone, 30),
      };
    }),
    verify: verify.length ? verify : [...defaultPlan.verify],
    safeWord: cleanText(value.safeWord, 40),
    firstStep: cleanText(value.firstStep, 80) || defaultPlan.firstStep,
  };
}

function readPlan() {
  try {
    return normalizePlan(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return structuredClone(defaultPlan);
  }
}

function writePlan(nextPlan) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPlan));
    plan = nextPlan;
    return true;
  } catch {
    showNotice("無法在此瀏覽器儲存，請確認儲存空間或隱私設定。");
    return false;
  }
}

function showNotice(message) {
  byId("notice").textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { byId("notice").textContent = ""; }, 4500);
}

function currentRoute() {
  return location.hash.slice(1);
}

function renderRoute(moveFocus) {
  const route = currentRoute();
  const requestedView = route.startsWith("topic/") ? "library" : route === "plan" ? "card" : route;
  const view = views.some((section) => section.dataset.view === requestedView) ? requestedView : "home";
  const activeView = views.find((section) => section.dataset.view === view);
  for (const section of views) section.hidden = section !== activeView;
  for (const link of document.querySelectorAll("[data-nav]")) {
    if (link.hash === "#" + view || (view === "library" && link.hash === "#practice")) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }

  const selected = guides.find((guide) => guide.id === route);
  const visibleGuide = selected ?? guides[0];
  byId("help").classList.toggle("has-selected", Boolean(selected));
  for (const guide of guides) guide.hidden = guide !== visibleGuide;
  const paymentOptions = byId("payment-options");
  paymentOptions.hidden = visibleGuide.dataset.caseGroup !== "sent";
  for (const link of paymentOptions.querySelectorAll("a")) {
    if (link.hash === "#" + visibleGuide.id) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
  for (const link of document.querySelectorAll("[data-case-link]")) {
    if (selected && link.hash === "#" + (selected.dataset.caseGroup ?? selected.id)) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }

  if (moveFocus || selected || route === "help") {
    const target = selected?.querySelector("h3")
      ?? (route === "help" ? byId("help-title") : activeView.querySelector("h1"));
    target.focus({ preventScroll: true });
    if (selected || route === "help") (paymentOptions.hidden ? target : paymentOptions).scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
  }
}

function renderPrivateFields() {
  const container = byId("private-fields");
  const fields = [
    { key: "name", text: "稱呼", length: 40, type: "text" },
    { key: "relation", text: "關係", length: 40, type: "text" },
    { key: "phone", text: "電話", length: 30, type: "tel" },
  ];

  plan.contacts.forEach((contact, index) => {
    const group = document.createElement("fieldset");
    const heading = document.createElement("legend");
    heading.textContent = index === 0 ? "主要聯絡人" : "備用聯絡人 " + index;
    group.append(heading);
    for (const field of fields) {
      if (index === 0 && field.key === "name") continue;
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.id = "contact-" + index + "-" + field.key;
      label.htmlFor = input.id;
      label.textContent = field.text + "（選填）";
      Object.assign(input, { maxLength: field.length, type: field.type, autocomplete: "off" });
      group.append(label, input);
    }
    container.append(group);
  });
}

function fillForm() {
  nameInput.value = plan.contacts[0].name;
  byId("verify").value = plan.verify[0];
  byId("safe-word").value = plan.safeWord;
  plan.contacts.forEach((contact, index) => {
    for (const [field, value] of Object.entries(contact)) {
      const input = byId("contact-" + index + "-" + field);
      if (input) input.value = value;
    }
  });
  byId("form-status").textContent = "";
}

function renderCard() {
  const contact = plan.contacts[0];
  const hasContacts = plan.contacts.some((person) => person.name);
  if (hasContacts) {
    byId("card-verification").textContent = methodGuidance[methods.indexOf(plan.verify[0])];
  } else {
    byId("card-verification").textContent = "以通訊錄原有的電話聯絡可信任的家人，或自行找官方客服。";
  }
  const localContact = byId("local-contact");
  localContact.hidden = !contact.name;
  localContact.textContent = contact.name ? "此裝置上的聯絡人：" + contact.name : "";
  const number = contact.phone.replace(/[\s()-]/g, "");
  if (contact.name && /^\+?\d{5,20}$/.test(number)) {
    const call = document.createElement("a");
    call.href = "tel:" + number;
    call.textContent = "撥打聯絡人";
    localContact.append(" · ", call);
  }
  byId("copy-fallback").hidden = true;
  byId("copy-text").value = "";
  byId("family-link").firstChild.textContent = hasContacts ? "開啟家庭小卡 " : "建立家庭小卡 ";
  byId("form-title").textContent = hasContacts ? "編輯應急卡" : "建立應急卡";
}

function saveForm(event) {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (!name) {
    byId("form-status").textContent = "請填入聯絡人的稱呼，例如「姐姐」。";
    nameInput.focus();
    return;
  }

  const selectedMethod = byId("verify").value;
  const contacts = plan.contacts.map((_, index) => ({
    name: index === 0 ? name : byId("contact-" + index + "-name").value,
    phone: byId("contact-" + index + "-phone").value,
    relation: byId("contact-" + index + "-relation").value,
  }));
  const nextPlan = normalizePlan({
    ...plan,
    contacts,
    verify: selectedMethod === plan.verify[0] ? plan.verify : [selectedMethod],
    safeWord: byId("safe-word").value,
  });
  if (!writePlan(nextPlan)) {
    byId("form-status").textContent = "小卡未儲存，請檢查此瀏覽器的儲存設定。";
    return;
  }

  fillForm();
  renderCard();
  byId("card-title").focus();
  showNotice("家庭小卡已儲存到這台裝置。");
}

async function copyReminder() {
  const message = [
    "家安小卡｜遇到可疑要求",
    "1. 先停止對話，不按連結、不轉帳、不提供驗證碼。",
    "2. " + byId("card-verification").textContent,
    "3. 臺灣可撥 165 諮詢。已匯款先聯絡銀行，有立即危險請打 110。",
  ].join("\n");
  try {
    await navigator.clipboard.writeText(message);
    byId("copy-fallback").hidden = true;
    showNotice("已複製家庭提醒，可貼到你們的家庭群組。");
  } catch {
    const field = byId("copy-text");
    field.value = message;
    byId("copy-fallback").hidden = false;
    field.focus();
    field.select();
  }
}

function downloadBackup() {
  const payload = {
    app: "家安小卡",
    exportedAt: new Date().toISOString(),
    note: "私人備份，包含本機聯絡資料與家庭暗號。",
    plan,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "家安小卡-本機備份.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

async function restoreBackup(event) {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  if (file.size > 1024 * 1024) {
    showNotice("備份檔超過 1 MB，沒有載入。");
    return;
  }

  try {
    const { plan: backup } = JSON.parse(await file.text());
    if (!backup || !Array.isArray(backup.contacts)) throw new Error("Invalid backup");
    if (!window.confirm("還原會取代此裝置目前的應急卡。要繼續嗎？")) return;
    if (!writePlan(normalizePlan(backup))) return;
    fillForm();
    renderCard();
    showNotice("已還原家庭小卡。");
  } catch {
    showNotice("無法讀取備份，請選擇家安小卡匯出的 JSON 檔。");
  }
}

function clearPlan() {
  if (!window.confirm("清除這台裝置的所有應急卡資料？此操作無法復原。")) return;
  try {
    localStorage.removeItem(STORAGE_KEY);
    plan = structuredClone(defaultPlan);
    fillForm();
    renderCard();
    showNotice("此裝置的小卡資料已清除。");
  } catch {
    showNotice("瀏覽器未能清除小卡資料。");
  }
}

function renderScenarios() {
  const list = byId("practice-list");
  const picker = byId("practice-picker");
  const select = byId("practice-select");
  const previous = byId("practice-prev");
  const next = byId("practice-next");
  const sceneButtons = [];
  const panels = [];
  let current = 0;

  scenarios.forEach((scenario, sceneIndex) => {
    const article = document.createElement("article");
    const title = document.createElement("h2");
    const question = document.createElement("p");
    const choices = document.createElement("div");
    const feedback = document.createElement("p");

    article.className = "panel practice-card";
    title.textContent = scenario.title;
    title.tabIndex = -1;
    question.textContent = scenario.situation;
    choices.className = "choice-list";
    feedback.className = "practice-feedback";
    feedback.setAttribute("role", "status");

    const buttons = scenario.options.map((option, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "button button-secondary answer-button";
      button.textContent = option;
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        buttons.forEach((choice, current) => {
          choice.setAttribute("aria-pressed", String(current === index));
          choice.classList.toggle("is-correct", current === scenario.answer);
          choice.classList.toggle("is-wrong", current === index && index !== scenario.answer);
        });
        const explanation = scenario.feedback.replace(/^正確。|^正確做法是/, "");
        feedback.classList.toggle("needs-review", index !== scenario.answer);
        feedback.textContent = (index === scenario.answer ? "答對了。" : "建議的下一步。") + explanation;
      });
      return button;
    });
    choices.append(...buttons);
    article.append(title, question, choices, feedback);
    list.append(article);
    panels.push({ article, title });

    const sceneButton = document.createElement("button");
    const number = document.createElement("span");
    sceneButton.type = "button";
    number.className = "practice-number";
    number.textContent = sceneIndex + 1;
    number.setAttribute("aria-hidden", "true");
    sceneButton.append(number, scenario.title);
    sceneButton.addEventListener("click", () => showScene(sceneIndex, true));
    picker.append(sceneButton);
    sceneButtons.push(sceneButton);
    select.add(new Option(scenario.title, sceneIndex));
  });

  function showScene(index, focus) {
    current = index;
    panels.forEach(({ article }, sceneIndex) => {
      article.hidden = sceneIndex !== index;
      if (sceneIndex === index) sceneButtons[sceneIndex].setAttribute("aria-current", "true");
      else sceneButtons[sceneIndex].removeAttribute("aria-current");
    });
    select.value = String(index);
    previous.disabled = index === 0;
    next.disabled = index === panels.length - 1;
    byId("practice-count").textContent = `第 ${index + 1} 題 / 共 ${panels.length} 題`;
    if (focus) panels[index].title.focus();
  }

  select.addEventListener("change", () => showScene(Number(select.value), false));
  previous.addEventListener("click", () => showScene(current - 1, true));
  next.addEventListener("click", () => showScene(current + 1, true));
  showScene(0, false);
}

window.addEventListener("hashchange", () => renderRoute(true));
document.querySelector(".skip-link").addEventListener("click", (event) => {
  event.preventDefault();
  const heading = document.querySelector("[data-view]:not([hidden]) h1");
  heading.focus();
});
nameInput.addEventListener("input", () => { byId("form-status").textContent = ""; });
byId("plan-form").addEventListener("submit", saveForm);
byId("copy-button").addEventListener("click", copyReminder);
byId("print-button").addEventListener("click", () => window.print());
byId("download-button").addEventListener("click", downloadBackup);
byId("import-file").addEventListener("change", restoreBackup);
byId("clear-button").addEventListener("click", clearPlan);

renderPrivateFields();
fillForm();
renderCard();
renderScenarios();
renderRoute(false);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
