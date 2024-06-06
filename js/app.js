const syllabusList = document.getElementById("syllabusList");
const statsGrid = document.getElementById("statsGrid");

let progress = JSON.parse(localStorage.getItem("neet_tracker_progress") || "{}");

function saveProgress() {
  localStorage.setItem("neet_tracker_progress", JSON.stringify(progress));
}

function getTopicState(id) {
  return progress[id] || { lecture: false, ncert: false, pyq: false };
}

function isTopicDone(state) {
  return state.lecture && state.ncert && state.pyq;
}

function renderStats() {
  const subjects = ["all", "biology", "physics", "chemistry"];
  statsGrid.innerHTML = "";

  subjects.forEach(function (sub) {
    const items = sub === "all"
      ? NEET_SYLLABUS
      : NEET_SYLLABUS.filter(function (t) { return t.subject === sub; });

    const doneCount = items.filter(function (t) {
      return isTopicDone(getTopicState(t.id));
    }).length;

    const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;

    const card = document.createElement("div");
    card.className = "stat-card";
    card.innerHTML =
      '<div class="stat-title">' + (sub === "all" ? "Overall Progress" : sub.toUpperCase()) + "</div>" +
      '<div class="stat-value">' + doneCount + " / " + items.length + " (" + pct + "%)</div>" +
      '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>';
    statsGrid.appendChild(card);
  });
}

function renderList() {
  syllabusList.innerHTML = "";
  NEET_SYLLABUS.forEach(function (topic) {
    const state = getTopicState(topic.id);
    const done = isTopicDone(state);

    const row = document.createElement("div");
    row.className = "topic-row" + (done ? " completed" : "");
    row.innerHTML =
      "<div>" +
      '<div class="topic-meta">' +
      '<span class="badge badge-' + topic.subject + '">' + topic.subject + "</span>" +
      '<span class="class-tag">Class ' + topic.cls + "</span>" +
      "</div>" +
      "<strong>" + topic.name + "</strong>" +
      "</div>";

    const checks = document.createElement("div");
    checks.className = "topic-checks";

    [["lecture", "Lecture"], ["ncert", "NCERT"], ["pyq", "PYQs"]].forEach(function (pair) {
      const key = pair[0];
      const labelText = pair[1];
      const label = document.createElement("label");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = !!state[key];
      cb.addEventListener("change", function () {
        const curr = getTopicState(topic.id);
        curr[key] = cb.checked;
        progress[topic.id] = curr;
        saveProgress();
        renderStats();
        renderList();
      });
      label.appendChild(cb);
      label.appendChild(document.createTextNode(labelText));
      checks.appendChild(label);
    });

    row.appendChild(checks);
    syllabusList.appendChild(row);
  });
}

renderStats();
renderList();
