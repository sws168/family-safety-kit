import { reviewedOn, topics } from "./topics.js";

const query = document.querySelector("#topic-query");
const category = document.querySelector("#topic-category");
const list = document.querySelector("#topic-list");
const count = document.querySelector("#topic-count");
const empty = document.querySelector("#topic-empty");
const back = document.querySelector("#topic-back");

function makeElement(tag, text, className) {
  const item = document.createElement(tag);
  item.textContent = text;
  if (className) item.className = className;
  return item;
}

function renderTopic(topic) {
  const article = makeElement("details", "", "catalog-entry");
  article.dataset.category = topic.category;
  const heading = document.createElement("summary");
  const title = document.createElement("span");
  title.append(makeElement("strong", topic.title), makeElement("small", topic.quote));
  const firstAction = topic.check.split("。")[0];
  title.append(makeElement("small", firstAction + "。", "topic-first-action"));
  heading.append(title, makeElement("span", topic.category, "topic-tag"));

  const body = makeElement("div", "", "topic-body");
  const steps = document.createElement("dl");
  steps.append(
    makeElement("dt", "先辨認"),
    makeElement("dd", topic.signal),
    makeElement("dt", "這樣查證"),
    makeElement("dd", topic.check),
    makeElement("dt", "如果已經照做"),
    makeElement("dd", topic.after),
  );
  const source = makeElement("a", topic.source + " ↗");
  source.href = topic.url;
  source.target = "_blank";
  source.rel = "noreferrer";
  const details = makeElement("footer", "", "topic-details-footer");
  const share = makeElement("button", "複製這則連結", "button button-secondary");
  const shareStatus = makeElement("p", "", "share-status");
  shareStatus.setAttribute("role", "status");
  const manualLink = document.createElement("input");
  manualLink.readOnly = true;
  manualLink.hidden = true;
  manualLink.setAttribute("aria-label", "這則騙局的連結");
  share.type = "button";
  share.addEventListener("click", async () => {
    const url = new URL(location.href);
    url.hash = "topic/" + topic.id;
    try {
      await navigator.clipboard.writeText(url.href);
      shareStatus.textContent = "已複製，可以貼給家人。";
      manualLink.hidden = true;
    } catch {
      manualLink.value = url.href;
      manualLink.hidden = false;
      manualLink.focus();
      manualLink.select();
      shareStatus.textContent = "請手動複製這則連結。";
    }
  });
  details.append(source, makeElement("span", "資料核對 " + reviewedOn), share, shareStatus, manualLink);
  body.append(steps, details);
  article.append(heading, body);
  return article;
}

function normalize(text) {
  const aliases = {
    虚拟币: "虛擬幣", 验证码: "驗證碼", 转账: "轉帳", 假亲友: "假親友",
    贷款: "貸款", 保证金: "保證金", 诈骗: "詐騙", 助记词: "助記詞", 钓鱼: "釣魚",
  };
  return text.normalize("NFKC").toLowerCase().trim()
    .replace(/虚拟币|验证码|转账|假亲友|贷款|保证金|诈骗|助记词|钓鱼/g, (word) => aliases[word]);
}

const entries = topics.map((topic) => ({
  topic,
  card: renderTopic(topic),
  haystack: normalize([topic.title, topic.category, topic.keywords, topic.quote, topic.signal, topic.check, topic.after].join(" ")),
}));
list.append(...entries.map(({ card }) => card));
for (const label of new Set(topics.map((topic) => topic.category))) {
  category.add(new Option(label, label));
}

function filterTopics() {
  const sharedId = location.hash.startsWith("#topic/") ? location.hash.slice(7) : "";
  const sharedEntry = entries.find(({ topic }) => topic.id === sharedId);
  const terms = normalize(query.value).split(/\s+/).filter(Boolean);
  let matches = 0;
  for (const { topic, card, haystack } of entries) {
    const visible = sharedId
      ? topic.id === sharedId
      : (!category.value || topic.category === category.value) && terms.every((term) => haystack.includes(term));
    card.hidden = !visible;
    if (visible) matches++;
  }
  back.hidden = !sharedId;
  empty.hidden = matches > 0 || Boolean(sharedId);
  count.textContent = sharedId
    ? (sharedEntry ? "家人分享的騙局提醒" : "找不到這則分享內容。請返回全部騙局。")
    : `顯示 ${matches} 則，共 ${topics.length} 則`;
  if (sharedEntry) sharedEntry.card.open = true;
}

function leaveSharedTopic() {
  if (location.hash.startsWith("#topic/")) location.hash = "library";
  else filterTopics();
}

query.addEventListener("input", leaveSharedTopic);
category.addEventListener("change", leaveSharedTopic);
document.querySelector("#topic-reset").addEventListener("click", () => {
  query.value = "";
  category.value = "";
  filterTopics();
  query.focus();
});
document.querySelector("#home-search").addEventListener("submit", (event) => {
  event.preventDefault();
  query.value = document.querySelector("#home-query").value.trim();
  category.value = "";
  location.hash = "library";
  filterTopics();
});
window.addEventListener("hashchange", filterTopics);
filterTopics();
