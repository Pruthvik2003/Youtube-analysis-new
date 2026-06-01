const formatNumber = new Intl.NumberFormat("en", { notation: "compact" });
const fullNumber = new Intl.NumberFormat("en");
const chart = document.querySelector("#shareChart");
const ctx = chart.getContext("2d");

function setText(id, value) {
  document.querySelector(`#${id}`).textContent = value;
}

function drawChart(categories) {
  const width = chart.width;
  const height = chart.height;
  const padding = 44;
  const barGap = 16;
  const barWidth = (width - padding * 2 - barGap * (categories.length - 1)) / categories.length;
  const max = Math.max(...categories.map((item) => item.viewers));

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#0b1220";
  ctx.fillRect(0, 0, width, height);

  categories.forEach((item, index) => {
    const x = padding + index * (barWidth + barGap);
    const barHeight = ((height - 130) * item.viewers) / max;
    const y = height - 68 - barHeight;
    const gradient = ctx.createLinearGradient(0, y, 0, height - 68);
    gradient.addColorStop(0, item.color);
    gradient.addColorStop(1, "rgba(255,255,255,0.09)");

    ctx.fillStyle = gradient;
    roundRect(ctx, x, y, barWidth, barHeight, 12);
    ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 22px Inter, system-ui, sans-serif";
    ctx.fillText(formatNumber.format(item.viewers), x, y - 14);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 13px Inter, system-ui, sans-serif";
    wrapText(item.name, x, height - 40, barWidth, 16);
  });
}

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  words.forEach((word, index) => {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && index > 0) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = testLine;
    }
  });
  ctx.fillText(line, x, y);
}

function renderCards(categories) {
  const cards = document.querySelector("#cards");
  cards.innerHTML = categories
    .map(
      (item) => `
        <article class="content-card" style="--accent: ${item.color}">
          <h3>${item.name}</h3>
          <span>${item.detail}</span>
          <strong>${formatNumber.format(item.viewers)}</strong>
          <p>${item.engagement}% engagement</p>
          <span class="growth">${item.growth >= 0 ? "+" : ""}${item.growth}% trend</span>
        </article>
      `
    )
    .join("");
}

function renderRegions(regions) {
  document.querySelector("#regionList").innerHTML = regions
    .map(
      (item) => `
        <article class="region-row">
          <div>
            <strong>${item.region}</strong>
            <span>${item.top}</span>
          </div>
          <strong>${formatNumber.format(item.active)}</strong>
        </article>
      `
    )
    .join("");
}

function renderEvents(events, updated) {
  const time = new Date(updated * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  document.querySelector("#eventFeed").innerHTML = events
    .map(
      (event) => `
        <article>
          <strong>${event}</strong>
          <span>${time}</span>
        </article>
      `
    )
    .join("");
}

async function refresh() {
  let data;
  try {
    const response = await fetch("/api/live", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("Live endpoint unavailable");
    }
    data = await response.json();
  } catch {
    data = simulatedSnapshot();
  }

  setText("totalViewers", fullNumber.format(data.totalViewers));
  setText("watchMinutes", fullNumber.format(data.watchMinutes));
  setText("creatorsLive", fullNumber.format(data.creatorsLive));
  setText("avgRetention", `${data.avgRetention}%`);

  drawChart(data.categories);
  renderCards(data.categories);
  renderRegions(data.regions);
  renderEvents(data.events, data.updated);
}

function simulatedSnapshot() {
  const now = Date.now() / 1000;
  const names = [
    ["Long Videos", "Documentaries, tutorials, reviews", "#ef4444"],
    ["Shorts/Reels", "Quick vertical videos", "#22c55e"],
    ["Gaming", "Streams, clips, walkthroughs", "#38bdf8"],
    ["Music", "Songs, remixes, performances", "#f59e0b"],
    ["Education", "Learning, courses, explainers", "#a78bfa"],
    ["Lifestyle", "Vlogs, fitness, travel, food", "#fb7185"],
  ];
  const totalViewers = Math.round(92000 + ((Math.sin(now / 8) + 1) / 2) * 52000 + Math.random() * 4000);
  const weights = [0.22, 0.31, 0.14, 0.12, 0.11, 0.1].map((value) => value + (Math.random() - 0.5) * 0.04);
  const sum = weights.reduce((total, value) => total + value, 0);
  const categories = names.map(([name, detail, color], index) => ({
    name,
    detail,
    color,
    viewers: Math.round((totalViewers * weights[index]) / sum),
    engagement: Math.round((58 + Math.random() * 36) * 10) / 10,
    growth: Math.round((-2 + Math.random() * 10) * 10) / 10,
  }));
  return {
    updated: Math.round(now),
    totalViewers,
    watchMinutes: Math.round(totalViewers * (4.6 + Math.random() * 3.8)),
    creatorsLive: Math.round(900 + Math.random() * 1700),
    avgRetention: Math.round((48 + Math.random() * 27) * 10) / 10,
    categories,
    events: [
      "Shorts discovery surged after a creator trend.",
      "Education watch time climbed in evening slots.",
      "Gaming clips are converting viewers into live streams.",
      "Music content gained repeat listens from mobile users.",
    ],
    regions: ["India", "United States", "Brazil", "Japan", "Germany", "Indonesia", "United Kingdom"]
      .map((region) => ({
        region,
        active: Math.round(4200 + Math.random() * 20600),
        top: names[Math.floor(Math.random() * names.length)][0],
      }))
      .sort((a, b) => b.active - a.active),
  };
}

document.querySelectorAll("nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll("nav a").forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  });
});

refresh();
setInterval(refresh, 2500);
