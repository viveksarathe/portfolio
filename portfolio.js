const chart = document.getElementById("rating-chart");
const rows = Array.from(document.querySelectorAll("#rating-data tr"));
const ratings = rows.map((row) => Number(row.cells[2].textContent));
const dateLabel = (row) => row.querySelector("time").textContent;
const canvas = document.createElement("canvas");
const context = canvas.getContext("2d");

if (context && ratings.length > 1) {
  canvas.setAttribute("aria-hidden", "true");
  chart.append(canvas);
  chart.hidden = false;

  const minimum = Math.floor(Math.min(...ratings) / 100) * 100;
  const maximum = Math.max(minimum + 100, Math.ceil(Math.max(...ratings) / 100) * 100);
  const peak = ratings.indexOf(Math.max(...ratings));

  function draw() {
    const { width, height } = chart.getBoundingClientRect();
    if (!width || !height) return;
    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const left = 43;
    const right = width - 12;
    const bottom = height - 23;
    const x = (index) => left + (right - left) * index / (ratings.length - 1);
    const y = (rating) => bottom - (bottom - 12) * (rating - minimum) / (maximum - minimum);

    context.font = "12px monospace";
    context.fillStyle = "#505a68";
    context.strokeStyle = "#ddd2b9";
    context.lineWidth = 1;
    for (let rating = minimum; rating <= maximum; rating += 100) {
      context.fillText(String(rating), 0, y(rating) + 4);
      context.beginPath();
      context.moveTo(left, y(rating));
      context.lineTo(right, y(rating));
      context.stroke();
    }
    context.fillText(dateLabel(rows[0]), left, height - 3);
    context.textAlign = "right";
    context.fillText(dateLabel(rows.at(-1)), right, height - 3);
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

  draw();
  if ("ResizeObserver" in window) new ResizeObserver(draw).observe(chart);
  else window.addEventListener("resize", draw);
}
