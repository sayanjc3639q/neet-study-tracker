const syllabusList = document.getElementById("syllabusList");
const statsGrid = document.getElementById("statsGrid");
const searchInput = document.getElementById("searchInput");
const subjectFilter = document.getElementById("subjectFilter");
const classFilter = document.getElementById("classFilter");
const statusFilter = document.getElementById("statusFilter");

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
  const query = searchInput.value.trim().toLowerCase();
  const subVal = subjectFilter.value;
  const clsVal = classFilter.value;
  const stVal = statusFilter.value;

  NEET_SYLLABUS.forEach(function (topic) {
    if (subVal !== "all" && topic.subject !== subVal) return;
    if (clsVal !== "all" && String(topic.cls) !== clsVal) return;
    if (query && !topic.name.toLowerCase().includes(query)) return;
    if (stVal === "completed" && !done) return;
    if (stVal === "pending" && done) return;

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
  if (syllabusList.children.length === 0) {
    syllabusList.innerHTML = '<p style="color:var(--muted);padding:12px;">No chapters match the selected filters.</p>';
  }
}

renderStats();
renderList();

searchInput.addEventListener("input", renderList);
subjectFilter.addEventListener("change", renderList);
classFilter.addEventListener("change", renderList);
statusFilter.addEventListener("change", renderList);

const resetBtn = document.getElementById("resetBtn");
resetBtn.addEventListener("click", function () {
  if (confirm("Reset all syllabus progress?")) {
    progress = {};
    saveProgress();
    renderStats();
    renderList();
  }
});

const themeBtn = document.getElementById("themeBtn");
if (localStorage.getItem("neet_tracker_theme") === "dark") {
  document.body.classList.add("dark");
  themeBtn.innerText = "Light Mode";
}

themeBtn.addEventListener("click", function () {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeBtn.innerText = isDark ? "Light Mode" : "Dark Mode";
  localStorage.setItem("neet_tracker_theme", isDark ? "dark" : "light");
});

const hoursTotal = document.getElementById("hoursTotal");
const addHourBtn = document.getElementById("addHourBtn");
const resetHoursBtn = document.getElementById("resetHoursBtn");

let studyHours = parseInt(localStorage.getItem("neet_study_hours") || "0", 10);
hoursTotal.innerText = studyHours;

addHourBtn.addEventListener("click", function () {
  studyHours++;
  hoursTotal.innerText = studyHours;
  localStorage.setItem("neet_study_hours", String(studyHours));
});

resetHoursBtn.addEventListener("click", function () {
  studyHours = 0;
  hoursTotal.innerText = studyHours;
  localStorage.setItem("neet_study_hours", "0");
});
