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
    const size = index === peak ? 9 : 4;
    context.fillStyle = index === peak ? "#9c4b11" : "#172439";
    context.fillRect(x(index) - size / 2, y(rating) - size / 2, size, size);
  });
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
    "hero-peak": stats.peak,
    "cf-peak": stats.peak,
    "cf-current": stats.current,
    "cf-contests": contests.length,
  })) get(id).textContent = number.format(value);
  if (Number.isSafeInteger(stats.problemsSolved) && stats.problemsSolved >= 0) {
    get("cf-solved").textContent = number.format(stats.problemsSolved);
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
  drawRatings();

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
  drawRatings();
  if ("ResizeObserver" in window) new ResizeObserver(drawRatings).observe(chart);
  else window.addEventListener("resize", drawRatings);
}
loadStats("stats.json");
loadStats("https://raw.githubusercontent.com/viveksarathe/portfolio/portfolio-data/stats.json");
