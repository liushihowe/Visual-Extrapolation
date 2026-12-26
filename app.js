// 替换素材：把 RL 前 / RL 后的图片放进 assets/images/，再修改下方每条的
// prompt、before、after 与 extrapolated 即可。图片建议同分辨率、同比例。

const examples = [
  {
    prompt: "A cat sitting on a sofa, afternoon sunlight",
    before: "assets/placeholders/01-before.svg",
    after: "assets/placeholders/01-after.svg",
    extrapolated: ["窗外景深", "沙发布纹与褶皱", "光束与浮尘", "猫毛质感"],
  },
  {
    prompt: "A cup of coffee on a wooden table by the window",
    before: "assets/placeholders/02-before.svg",
    after: "assets/placeholders/02-after.svg",
    extrapolated: ["木纹与杯壁反光", "蒸汽形态", "窗边散景", "桌面陈设"],
  },
  {
    prompt: "A lantern-lit alley in the rain at night",
    before: "assets/placeholders/03-before.svg",
    after: "assets/placeholders/03-after.svg",
    extrapolated: ["湿石板的倒影", "雨丝与雾气", "招牌与管线", "冷暖光影对比"],
  },
  {
    prompt: "An astronaut standing on a rocky planet",
    before: "assets/placeholders/04-before.svg",
    after: "assets/placeholders/04-after.svg",
    extrapolated: ["地表碎岩纹理", "头盔面罩倒影", "远处天体与星云", "尘埃与投影"],
  },
  {
    prompt: "A cozy bookshop with a reading corner",
    before: "assets/placeholders/05-before.svg",
    after: "assets/placeholders/05-after.svg",
    extrapolated: ["书脊与书架层次", "暖光与阴影", "沙发与织物细节", "窗外街景"],
  },
  {
    prompt: "A traditional Chinese pavilion by a lotus pond in summer",
    before: "assets/placeholders/06-before.svg",
    after: "assets/placeholders/06-after.svg",
    extrapolated: ["斗拱与檐角细部", "荷叶脉络", "水面涟漪", "庭园纵深"],
  },
];

const galleryGrid = document.getElementById("gallery-grid");

galleryGrid.innerHTML = examples
  .map(
    (example, index) => `
    <article class="card" data-index="${index}">
      <p class="card-prompt"><span class="prompt-label">Prompt</span>${example.prompt}</p>
      <div class="pair">
        <figure class="shot shot-before">
          <img src="${example.before}" alt="RL 前生成结果：${example.prompt}" loading="lazy">
          <figcaption>RL 前</figcaption>
        </figure>
        <figure class="shot shot-after">
          <img src="${example.after}" alt="RL 后生成结果：${example.prompt}" loading="lazy">
          <figcaption>RL 后</figcaption>
        </figure>
      </div>
      <div class="card-details">
        <span class="card-details-label">视觉外延</span>
        <ul class="tags">
          ${example.extrapolated.map((tag) => `<li>${tag}</li>`).join("")}
        </ul>
      </div>
    </article>`,
  )
  .join("");

galleryGrid.addEventListener("mousemove", (event) => {
  const shot = event.target.closest(".shot");
  if (!shot) return;
  const bounds = shot.getBoundingClientRect();
  const originX = ((event.clientX - bounds.left) / bounds.width) * 100;
  const originY = ((event.clientY - bounds.top) / bounds.height) * 100;
  const image = shot.querySelector("img");
  image.style.transformOrigin = `${originX}% ${originY}%`;
  image.style.transform = "scale(2.2)";
});

galleryGrid.addEventListener("mouseout", (event) => {
  const shot = event.target.closest(".shot");
  if (!shot || shot.contains(event.relatedTarget)) return;
  const image = shot.querySelector("img");
  image.style.transformOrigin = "";
  image.style.transform = "";
});

galleryGrid.addEventListener("click", (event) => {
  const card = event.target.closest(".card");
  if (!card) return;
  openLightbox(Number(card.dataset.index));
});

const lightbox = document.getElementById("lightbox");
const lightboxIndex = document.getElementById("lightbox-index");
const lightboxPrompt = document.getElementById("lightbox-prompt-text");
const lightboxBefore = document.getElementById("lightbox-before");
const lightboxAfter = document.getElementById("lightbox-after");

let currentIndex = 0;

function openLightbox(index) {
  currentIndex = index;
  renderLightbox();
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
  document.getElementById("lightbox-close").focus();
}

function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = "";
}

function renderLightbox() {
  const example = examples[currentIndex];
  const total = String(examples.length).padStart(2, "0");
  lightboxIndex.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${total}`;
  lightboxPrompt.textContent = example.prompt;
  lightboxBefore.src = example.before;
  lightboxBefore.alt = `RL 前生成结果：${example.prompt}`;
  lightboxAfter.src = example.after;
  lightboxAfter.alt = `RL 后生成结果：${example.prompt}`;
}

function stepLightbox(direction) {
  currentIndex = (currentIndex + direction + examples.length) % examples.length;
  renderLightbox();
}

document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
document.getElementById("lightbox-prev").addEventListener("click", () => stepLightbox(-1));
document.getElementById("lightbox-next").addEventListener("click", () => stepLightbox(1));

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (lightbox.hidden) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") stepLightbox(-1);
  if (event.key === "ArrowRight") stepLightbox(1);
});
