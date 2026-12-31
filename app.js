/* Visual Extrapolation — 页面渲染 (数据来自 data.js, 由 build/data.py 生成) */

const data = window.VE_DATA;
const { meta, summary, pairs } = data;

const IMG = (id, stage) => `assets/images/pairs/${id}-${stage}.webp`;
const fmt2 = (value) => value.toFixed(2);
const deltaText = (value) => `${value >= 0 ? "+" : ""}${value.toFixed(2)}`;
const deltaClass = (value) => (value > 0.005 ? "up" : value < -0.005 ? "down" : "flat");

/* ---------- preview banner ---------- */

if (meta.preview) {
  document.getElementById("preview-banner").hidden = false;
}

/* ---------- hero stats ---------- */

document.getElementById("hero-stats").innerHTML = `
  <div class="hero-stat"><strong>${pairs.length.toLocaleString("en-US")}</strong><span>条评测提示词 · 同 seed 成对生成</span></div>
  <div class="hero-stat">
    <strong>奖励均分</strong><span class="num-arrow">${fmt2(summary.baseMean)} →</span>
    <strong class="num-up">${fmt2(summary.afterMean)}</strong>
  </div>
  <div class="hero-stat"><strong class="num-up">${(summary.winRate * 100).toFixed(1)}%</strong><span>提示词在强化学习后得分更高</span></div>
`;

/* ---------- stat cards ---------- */

document.getElementById("stat-cards").innerHTML = `
  <div class="stat-card">
    <p class="stat-label">强化学习前 · 平均分</p>
    <p class="stat-value">${fmt2(summary.baseMean)}</p>
    <p class="stat-sub">std ${fmt2(summary.baseStd)} · n = ${pairs.length.toLocaleString("en-US")}</p>
  </div>
  <div class="stat-card stat-card-accent">
    <p class="stat-label">强化学习后 · 平均分</p>
    <p class="stat-value" style="color: var(--accent)">${fmt2(summary.afterMean)}</p>
    <p class="stat-sub">std ${fmt2(summary.afterStd)} · epoch 20</p>
  </div>
  <div class="stat-card">
    <p class="stat-label">平均提升</p>
    <p class="stat-value up">${deltaText(summary.meanDelta)}</p>
    <p class="stat-sub">逐条得分差的均值</p>
  </div>
  <div class="stat-card">
    <p class="stat-label">强化学习后得分更高</p>
    <p class="stat-value up">${(summary.winRate * 100).toFixed(1)}%</p>
    <p class="stat-sub">其余 ${((1 - summary.winRate) * 100).toFixed(1)}% 持平或下降</p>
  </div>
`;

/* ---------- gallery viewer ---------- */

const sortedPairs = [...pairs].sort((a, b) => b.after - a.after);
let viewerPos = 0;

const viewerIndex = document.getElementById("viewer-index");
const viewerTotal = document.getElementById("viewer-total");
const viewerBase = document.getElementById("viewer-base");
const viewerAfter = document.getElementById("viewer-after");
const viewerBaseScore = document.getElementById("viewer-base-score");
const viewerAfterScore = document.getElementById("viewer-after-score");
const viewerPrompt = document.getElementById("viewer-prompt");

function preloadAround(position) {
  for (const offset of [-2, -1, 1, 2]) {
    const neighbor = sortedPairs[(position + offset + sortedPairs.length) % sortedPairs.length];
    for (const stage of ["base", "after"]) new Image().src = IMG(neighbor.id, stage);
  }
}

function renderViewer() {
  const pair = sortedPairs[viewerPos];

  viewerIndex.textContent = String(viewerPos + 1).padStart(4, "0");
  viewerTotal.textContent = ` / ${pairs.length.toLocaleString("en-US")}`;
  viewerBase.src = IMG(pair.id, "base");
  viewerBase.alt = `强化学习前：${pair.prompt}`;
  viewerBaseScore.textContent = fmt2(pair.base);
  viewerAfter.src = IMG(pair.id, "after");
  viewerAfter.alt = `强化学习后：${pair.prompt}`;
  viewerAfterScore.textContent = fmt2(pair.after);
  viewerPrompt.textContent = pair.prompt;

  preloadAround(viewerPos);
}

function stepViewer(step) {
  viewerPos = (viewerPos + step + sortedPairs.length) % sortedPairs.length;
  renderViewer();
}

document.getElementById("viewer-prev").addEventListener("click", () => stepViewer(-1));
document.getElementById("viewer-next").addEventListener("click", () => stepViewer(1));

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") stepViewer(-1);
  if (event.key === "ArrowRight") stepViewer(1);
});

renderViewer();
