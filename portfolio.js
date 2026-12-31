const get = (id) => document.getElementById(id);
const number = new Intl.NumberFormat("en-IN");
const shortDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const snapshotDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
const monthName = new Intl.DateTimeFormat("en-IN", { month: "short", year: "2-digit", timeZone: "UTC" });
const versions = {};

const chart = get("rating-chart");
const canvas = document.createElement("canvas");
const context = canvas.getContext("2d");
let rows = Array.from(get("rating-data").rows);
const ratingRange = get("rating-round");
const ratingSelection = get("rating-selection");
let selectedRound = rows.length - 1;

function selectRound(index) {
  selectedRound = index;
  ratingRange.max = rows.length - 1;
  ratingRange.value = index;
  const [contest, date, score] = rows[index].cells;
  const rating = Number(score.textContent);
  const milestone = date.querySelector("time").dateTime === "2026-11-22" ? " · Pupil milestone" : "";
  const change = index ? rating - Number(rows[index - 1].cells[2].textContent) : null;
  const delta = change === null ? "" : ` (${change > 0 ? "+" : ""}${change})`;
  ratingSelection.textContent = `${date.textContent} · ${contest.textContent} · ${number.format(rating)}${delta}${milestone}`;
  ratingRange.setAttribute("aria-valuetext", ratingSelection.textContent);
  get("rating-explorer").hidden = false;
  drawRatings();
}

function drawRatings() {
  if (!context || rows.length < 2) return;
  chart.hidden = false;
  const ratings = rows.map((row) => Number(row.cells[2].textContent));
  const minimum = Math.floor(Math.min(...ratings) / 100) * 100;
  const maximum = Math.max(minimum + 100, Math.ceil(Math.max(...ratings) / 100) * 100);
  const peak = ratings.indexOf(Math.max(...ratings));
  const { width, height } = chart.getBoundingClientRect();
  if (!width || !height) return;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const left = 44, right = width - 12, bottom = height - 23;
  const x = (index) => left + (right - left) * index / (ratings.length - 1);
  const y = (rating) => bottom - (bottom - 12) * (rating - minimum) / (maximum - minimum);
  const interval = Math.ceil((maximum - minimum) / 500) * 100;

  context.font = "12px monospace";
  context.fillStyle = "#505a68";
  context.strokeStyle = "#ddd2b9";
  for (let rating = minimum; rating <= maximum; rating += interval) {
    context.fillText(number.format(rating), 0, y(rating) + 4);
    context.beginPath();
    context.moveTo(left, y(rating));
    context.lineTo(right, y(rating));
    context.stroke();
  }
  const label = (row) => row.querySelector("time").textContent;
  context.fillText(label(rows[0]), left, height - 3);
  context.textAlign = "right";
  context.fillText(label(rows.at(-1)), right, height - 3);
  context.textAlign = "left";

  context.strokeStyle = "#172439";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(x(0), y(ratings[0]));
  ratings.slice(1).forEach((rating, index) => context.lineTo(x(index + 1), y(rating)));
  context.stroke();
  ratings.forEach((rating, index) => {
    const pupil = rows[index].querySelector("time").dateTime === "2026-11-22";
    const size = index === peak || pupil ? 9 : 4;
    context.fillStyle = index === peak ? "#9c4b11" : pupil ? "#48796b" : "#172439";
    context.fillRect(x(index) - size / 2, y(rating) - size / 2, size, size);
  });
  context.strokeStyle = "#873e20";
  context.lineWidth = 2;
  context.strokeRect(x(selectedRound) - 6, y(ratings[selectedRound]) - 6, 12, 12);
}

function barChart(id, values) {
  const max = Math.max(1, ...values.map(({ count }) => count));
  get(id).replaceChildren(...values.map(({ name, count }) => {
    const row = document.createElement("li");
    const label = document.createElement("span");
    const track = document.createElement("span");
    const bar = document.createElement("span");
    const value = document.createElement("strong");
    label.textContent = name;
    value.textContent = number.format(count);
    track.className = "bar-track";
    track.setAttribute("aria-hidden", "true");
    bar.className = "bar-fill";
    bar.style.setProperty("--length", `${100 * count / max}%`);
    track.append(bar);
    row.append(label, track, value);
    return row;
  }));
}

function renderCodeforces(stats) {
  const { contests, updatedAt } = stats;
  for (const [id, value] of Object.entries({
    "cf-peak": stats.peak,
    "hero-cf-peak": stats.peak,
    "cf-current": stats.current,
    "cf-contests": contests.length,
  })) {
    const metric = get(id);
    if (metric) metric.textContent = number.format(value);
  }
  if (Number.isSafeInteger(stats.problemsSolved) && stats.problemsSolved >= 0) {
    const solved = number.format(stats.problemsSolved);
    get("cf-solved").textContent = solved;
    get("cf-solved-source").hidden = true;
  }

  const table = get("rating-data");
  table.replaceChildren();
  for (const contest of contests.slice(-12)) {
    const row = table.insertRow();
    row.insertCell().textContent = contest.name;
    const time = document.createElement("time");
    time.dateTime = contest.date;
    time.textContent = shortDate.format(new Date(contest.date));
    row.insertCell().append(time);
    row.insertCell().textContent = contest.rating;
  }
  rows = Array.from(table.rows);
  if (context && rows.length > 1) selectRound(rows.length - 1);

  const date = new Date(updatedAt);
  const months = Array.from({ length: 6 }, (_, index) => {
    const month = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() - 5 + index, 1));
    const key = month.toISOString().slice(0, 7);
    return { name: monthName.format(month), count: contests.filter((contest) => contest.date.startsWith(key)).length };
  });
  barChart("contest-bars", months);
  get("contest-panel").hidden = false;
  get("cf-source").textContent = `Codeforces API · ${snapshotDate.format(date)}`;
}

function renderGitHub(stats) {
  get("gh-repos").textContent = number.format(stats.repositories);
  get("gh-stars").textContent = number.format(stats.stars);
  barChart("language-bars", stats.languages);
  get("gh-source").textContent = `GitHub API · ${snapshotDate.format(new Date(stats.updatedAt))}`;
  get("github-live").hidden = false;
}

async function loadStats(url) {
  try {
    const response = await fetch(url, { cache: "no-cache", signal: AbortSignal.timeout(8000) });
    if (!response.ok) return;
    const data = await response.json();
    for (const [source, render] of Object.entries({ codeforces: renderCodeforces, github: renderGitHub })) {
      const snapshot = data[source];
      if (!snapshot || !(Date.parse(snapshot.updatedAt) > (versions[source] ?? 0))) continue;
      render(snapshot);
      versions[source] = Date.parse(snapshot.updatedAt);
    }
  } catch {
    // The bundled snapshot remains visible when the network is unavailable.
  }
}

if (context) {
  canvas.setAttribute("aria-hidden", "true");
  chart.append(canvas);
  if (rows.length > 1) selectRound(rows.length - 1);
  ratingRange.addEventListener("input", () => selectRound(Number(ratingRange.value)));
  canvas.addEventListener("click", (event) => {
    const { left, width } = canvas.getBoundingClientRect();
    const index = Math.round((event.clientX - left - 44) / (width - 56) * (rows.length - 1));
    selectRound(Math.max(0, Math.min(rows.length - 1, index)));
  });
  if ("ResizeObserver" in window) new ResizeObserver(drawRatings).observe(chart);
  else window.addEventListener("resize", drawRatings);
}
loadStats("stats.json");
loadStats("https://raw.githubusercontent.com/viveksarathe/portfolio/portfolio-data/stats.json");

const lightbox = document.querySelector(".journal-lightbox");
const previews = Array.from(document.querySelectorAll("[data-preview]"));
let previewIndex = 0;

function showPreview(index) {
  previewIndex = (index + previews.length) % previews.length;
  const link = previews[previewIndex];
  const image = lightbox.querySelector("img");
  image.src = link.href;
  image.alt = link.querySelector("img").alt;
  get("journal-caption").textContent = link.closest("figure").querySelector("figcaption").textContent;
}

if (typeof lightbox.showModal === "function") {
  previews.forEach((link, index) => link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showPreview(index);
    lightbox.showModal();
  }));
  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showPreview(previewIndex + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });
  lightbox.querySelectorAll("[data-gallery-step]").forEach((button) => {
    button.addEventListener("click", () => showPreview(previewIndex + Number(button.dataset.galleryStep)));
  });
}

for (const demo of document.querySelectorAll("[data-replay]")) {
  const steps = Array.from(demo.querySelectorAll(".journal-steps li"));
  const controls = document.createElement("div");
  controls.className = "journal-controls";
  const previous = document.createElement("button");
  const next = document.createElement("button");
  const progress = document.createElement("output");
  for (const [button, label] of [[previous, "Previous"], [next, "Next"]]) {
    button.className = "button";
    button.type = "button";
    button.textContent = label;
  }
  let current = 0;
  function showStep(index) {
    current = Math.max(0, Math.min(steps.length - 1, index));
    steps.forEach((step, i) => { step.hidden = i !== current; });
    previous.setAttribute("aria-disabled", String(current === 0));
    next.setAttribute("aria-disabled", String(current === steps.length - 1));
    progress.textContent = `Step ${current + 1} of ${steps.length}`;
  }
  previous.addEventListener("click", () => showStep(current - 1));
  next.addEventListener("click", () => showStep(current + 1));
  controls.append(previous, progress, next);
  demo.append(controls);
  showStep(0);
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      entry.target.classList.toggle("is-current", entry.isIntersecting);
    }
  }, { rootMargin: "-15% 0px -35%", threshold: 0 });
  document.querySelectorAll(".timeline-entry").forEach((entry) => observer.observe(entry));
}

const timelineArchive = get("timeline-archive");
const shellDemo = get("shell-demo");

function revealTimelineLink() {
  const target = get(location.hash.slice(1));
  if (!target || target === timelineArchive || !timelineArchive.contains(target)) return;
  timelineArchive.open = true;
  if (target === shellDemo) shellDemo.open = true;
  const focusTarget = target === shellDemo ? shellDemo.querySelector("summary") : target;
  focusTarget.focus({ preventScroll: true });
  target.scrollIntoView();
}

window.addEventListener("hashchange", revealTimelineLink);
document.querySelectorAll('a[href="#shell-demo"], .timeline-highlights a').forEach((link) => {
  link.addEventListener("click", () => {
    if (link.hash === location.hash) revealTimelineLink();
  });
});
revealTimelineLink();


const worldCard = document.querySelector(".world-card");
const mapMotion = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
worldCard?.addEventListener("pointermove", (event) => {
  if (!mapMotion.matches || event.pointerType !== "mouse") return;
  const bounds = worldCard.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  const y = (event.clientY - bounds.top) / bounds.height - .5;
  worldCard.style.setProperty("--map-x", `${x * -12}px`);
  worldCard.style.setProperty("--map-y", `${y * -10}px`);
});
worldCard?.addEventListener("pointerleave", () => {
  worldCard.style.removeProperty("--map-x");
  worldCard.style.removeProperty("--map-y");
});


// Enhance content already in the document; never hide it while waiting for JS.
if ("IntersectionObserver" in window) {
  const reveals = document.querySelectorAll([
    ".section-header",
    ".studio-section-heading",
    ".work-flagship",
    ".studio-project",
    ".project-demos",
    "#codeforces .metrics",
    "#codeforces .trend",
    "#codeforces .stats-plot",
    ".timeline > h2",
    ".timeline-highlights",
    ".timeline-entry-copy",
    ".github .metrics",
    ".footer-inner",
  ].join(", "));
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("scroll-revealed");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  reveals.forEach((element) => revealObserver.observe(element));

  // A single data-flow sequence plays when a diagram enters view or its tab is selected.
  // There are no infinite animations or timers running off screen.
  const flowObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      entry.target.classList.toggle("flow-in-view", entry.isIntersecting && entry.intersectionRatio >= 0.35);
    }
  }, { threshold: 0.35 });
  document.querySelectorAll(".case-flow").forEach((element) => flowObserver.observe(element));
}


// An intentionally local demonstration of sequence-based catch-up, not production telemetry.
const preview = get("replay-preview");
if (preview) {
  const button = get("preview-action");
  const status = get("preview-status");
  const indicator = get("preview-indicator");
  const server = [21, 22, 23, 24, 25];
  let cursor = 23;
  function render() {
    const missing = server.filter(sequence => sequence > cursor);
    for (const sequence of [24,25]) {
      const cell = get("event"+sequence);
      const arrived = sequence <= cursor;
      cell.textContent = arrived ? sequence : "–";
      cell.classList.toggle("event-missing", !arrived);
      cell.classList.toggle("event-restored", arrived);
    }
    const recovered = missing.length === 0;
    preview.classList.toggle("recovered", recovered);
    indicator.textContent = recovered ? "Reconnected" : "Offline";
    status.textContent = recovered ? "0 missed events · caught up" : missing.length + " events to replay";
    button.firstChild.textContent = recovered ? "Simulate disconnect " : "Replay events ";
  }
  button.addEventListener("click", () => {
    if (cursor === server.at(-1)) cursor = 23;
    else for (const sequence of server.filter(sequence => sequence > cursor)) cursor = sequence;
    render();
  });
  render();
}
