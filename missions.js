const scenes = [
  {
    id: "school",
    name: "校門口",
    coach: "換到補習班的情境，問孩子：「沒收到接送通知，你會找誰確認？」",
    missions: [
      {
        title: "接你的人臨時換了",
        map: true,
        story: "放學時有人說要接你。你沒有收到家人的通知，老師還在校門內。",
        choices: [["老師", "■"], ["校門外的車", "▰"], ["校門外等候區", "↗"]],
        answer: [0],
        hint: "想想誰能照學校的方式幫你確認接送安排。",
        help: "留在校方照顧的範圍，請老師聯絡家人。即使認識接你的人，也要先確認臨時變更。",
        line: "老師，可以先幫我聯絡家人嗎？",
      },
      {
        title: "找老師後，還要做什麼？",
        story: "你剛發現接送安排有變。點出你會依序做的兩件事。",
        choices: [["先跟對方走", "↗"], ["留在老師身邊", "■"], ["請老師用原本的方式確認", "✓"]],
        answer: [1, 2],
        hint: "先讓自己留在安全範圍，再確認新的接送安排。",
        help: "先留在老師身邊，再讓老師用已知的聯絡方式確認。",
        line: "我會在這裡等，收到家人確認後再離開。",
      },
    ],
  },
  {
    id: "mall",
    name: "商場",
    coach: "下次到商場，請孩子自己找到服務台，並約好走散時可以等候的安全位置。",
    missions: [
      {
        title: "商場裡找不到家人",
        story: "你和家人走散了。附近有明亮的服務台，也有人表示能帶你去外面找。",
        choices: [["停車場", "▰"], ["商場外的路口", "↗"], ["附近的服務台", "■"]],
        answer: [2],
        hint: "哪裡有人值班、看得見，也不用離開商場？",
        help: "留在安全、有人看得見的地方，請附近的服務台人員幫忙。",
        line: "你好，我和家人走散了，可以幫我聯絡他們嗎？",
      },
      {
        title: "換成在圖書館走散",
        story: "這次你在圖書館找不到家人。服務櫃檯就在附近。選出兩個依順序的動作。",
        choices: [["先留在安全且看得到的地方", "■"], ["向館員說明我和家人走散了", "✓"], ["去沒人的地方找看看", "↗"]],
        answer: [0, 1],
        hint: "先留在容易被找到的位置，再請附近當班的工作人員協助。",
        help: "換了地方也能用同一個方法：留在安全處，找現場值班人員。",
        line: "您好，可以幫我聯絡家人嗎？我會在這裡等。",
      },
    ],
  },
  {
    id: "park",
    name: "公園",
    coach: "陪孩子練習拒絕時講得清楚，然後往照顧者方向移動。",
    missions: [
      {
        title: "有人請你離開家人身邊",
        story: "在公園裡，有位大人請你到看不見家人的地方幫忙找東西。",
        choices: [["去僻靜角落幫忙", "↗"], ["回到照顧我的人身邊", "■"], ["一個人先走去看看", "▰"]],
        answer: [1],
        hint: "大人要幫忙時，可以先請照顧你的人來處理。",
        help: "你可以拒絕並回到照顧者身邊，讓大人來幫忙。",
        line: "我先去問照顧我的大人。",
      },
      {
        title: "認識的人也可能讓你不舒服",
        story: "一個你認識的人邀你去別處，還說別告訴其他大人。你覺得不舒服。請點出兩步。",
        choices: [["一直保守秘密", "↗"], ["告訴另一位可信任的大人", "✓"], ["拒絕並回到安全的地方", "■"]],
        answer: [2, 1],
        hint: "你可以先離開讓你不舒服的地方，再跟信任的大人說。",
        help: "你有權拒絕和求助，認識對方也一樣。先讓自己安全，再把事情說出來。",
        line: "剛才有一件事讓我不舒服，我想跟你說。",
      },
    ],
  },
  {
    id: "help",
    name: "開口求助",
    coach: "讓孩子自己想出兩位信任的大人，練習第一位沒幫上忙時，怎麼向第二位開口。",
    missions: [
      {
        title: "第一個大人沒有聽懂",
        story: "你告訴一位大人剛剛發生的事，但他沒有幫上忙。你還可以去找誰？",
        choices: [["另一位可信任的大人", "■"], ["只回去找讓我不舒服的人", "↗"], ["自己留在沒人的地方", "▰"]],
        answer: [0],
        hint: "第一個人沒幫上忙，仍然可以去找其他你信任的人。",
        help: "繼續找另一位可信任的大人。把發生什麼、在哪裡、你需要什麼說清楚。",
        line: "我需要你現在幫忙，請先陪我待在安全的地方。",
      },
      {
        title: "現在有立即危險",
        story: "有人抓住你，想把你帶走。附近有其他人。點出你現在要做的事。",
        choices: [["等沒人時再求助", "↗"], ["大聲求救，請附近的人打 110", "■"], ["安靜等對方放手", "▰"]],
        answer: [1],
        hint: "現在就讓附近的人知道你需要幫助。",
        help: "可以大聲求救。有機會就往人多的安全處移動，請大人幫忙打 110。",
        line: "救命！請幫我打 110！",
      },
    ],
  },
];

const byId = (id) => document.getElementById(id);
const rounds = scenes.flatMap((scene) => scene.missions.map((mission) => ({ scene, mission })));
const next = byId("mission-next");
const title = byId("mission-title");
const story = byId("mission-story");
const answerPanel = byId("mission-answers");
const sceneArt = byId("mission-scene");
const instructions = byId("mission-instruction");
const feedback = byId("mission-feedback");
const save = byId("mission-save");
let round = 0;
let completed = 0;

function renderProgress() {
  const items = scenes.map((scene, index) => {
    const item = document.createElement("li");
    const finished = completed >= (index + 1) * 2;
    item.textContent = finished ? "★" : "☆";
    item.classList.toggle("earned", finished);
    item.setAttribute("aria-label", scene.name + (finished ? "已完成" : "尚未完成"));
    return item;
  });
  byId("mission-progress").replaceChildren(...items);
}

function renderRound(focusTitle = false) {
  const entry = rounds[round];
  const lesson = entry?.mission;
  answerPanel.replaceChildren();
  feedback.textContent = "";
  feedback.classList.remove("try-again");
  instructions.textContent = "";
  sceneArt.hidden = !entry;
  byId("mission-map").dataset.mode = lesson?.map ? "map" : "choices";
  next.hidden = Boolean(entry);
  save.hidden = Boolean(entry);
  renderProgress();

  if (!entry) {
    title.textContent = "四個場景全完成！";
    story.textContent = "換個沒練過的地方，說出你會找誰，以及你會怎麼開口。";
    byId("mission-count").textContent = "完成 8 個任務";
    next.textContent = "再玩一次 ↻";
  } else {
    const scene = entry.scene;
    byId("mission-count").textContent = scene.name + " · 任務 " + (round + 1) + " / " + rounds.length;
    title.textContent = lesson.title;
    story.textContent = lesson.story;
    sceneArt.dataset.scene = scene.id;
    instructions.textContent = lesson.map
      ? "點選你會先去找的人或地方。"
      : (lesson.answer.length === 2 ? "按順序點選兩個動作。" : "選一個最安全的做法。");
    byId("mission-coach").textContent = scene.coach;
    next.textContent = round === rounds.length - 1 ? "看看我的成果 →" : "下一個任務 →";
    renderChoices(lesson);
  }

  if (focusTitle) title.focus();
}

function renderChoices(lesson) {
  let step = 0;
  const buttons = lesson.choices.map(([label, icon], index) => {
    const button = document.createElement("button");
    const marker = document.createElement("span");
    marker.textContent = icon;
    marker.setAttribute("aria-hidden", "true");
    button.type = "button";
    button.className = "button mission-option";
    button.append(marker, label);
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-disabled") === "true") return;
      for (const option of buttons) option.classList.remove("is-wrong");
      if (index !== lesson.answer[step]) {
        button.classList.add("is-wrong");
        feedback.classList.add("try-again");
        feedback.textContent = "再試一次。" + lesson.hint;
        return;
      }

      step++;
      button.classList.add("is-correct");
      button.setAttribute("aria-disabled", "true");
      marker.textContent = step + " ✓";
      feedback.classList.remove("try-again");
      if (step < lesson.answer.length) {
        feedback.textContent = "第一步完成。接下來呢？";
        return;
      }

      for (const option of buttons) option.setAttribute("aria-disabled", "true");
      completed = round + 1;
      renderProgress();
      feedback.textContent = lesson.help + " 現在說一次：「" + lesson.line + "」";
      next.hidden = false;
    });
    return button;
  });
  answerPanel.append(...buttons);
}

next.addEventListener("click", () => {
  if (round === rounds.length) {
    round = 0;
    completed = 0;
  } else {
    round++;
  }
  renderRound(true);
});
renderRound();
