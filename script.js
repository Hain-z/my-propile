const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const panels = [...document.querySelectorAll(".panel")];
const progressItems = [...document.querySelectorAll(".progress i")];
const stage = document.querySelector(".stage");

let width = 0;
let height = 0;
let dpr = 1;
let scrollProgress = 0;
let mouseX = 0;
let mouseY = 0;

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = width + "px";
  canvas.style.height = height + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function project(point, rx, ry, rz) {
  let x = point.x;
  let y = point.y;
  let z = point.z;

  let cy = Math.cos(ry), sy = Math.sin(ry);
  let tx = x * cy - z * sy;
  let tz = x * sy + z * cy;
  x = tx;
  z = tz;

  let cx = Math.cos(rx), sx = Math.sin(rx);
  let ty = y * cx - z * sx;
  tz = y * sx + z * cx;
  y = ty;
  z = tz;

  let cz = Math.cos(rz), sz = Math.sin(rz);
  tx = x * cz - y * sz;
  ty = x * sz + y * cz;
  return { x: tx, y: ty, z };
}

function draw(time) {
  ctx.clearRect(0, 0, width, height);
  const isLight = document.body.classList.contains("light");
  const cx = width * (width < 760 ? 0.68 : 0.68) + mouseX * 18;
  const cy = height * 0.5 + mouseY * 12;
  const scale = Math.min(width, height) * (width < 760 ? 0.28 : 0.31);
  const rx = 0.72 + scrollProgress * 1.8 + mouseY * 0.12;
  const ry = time * 0.00012 + scrollProgress * 4.2 + mouseX * 0.15;
  const rz = scrollProgress * 0.8;

  ctx.save();
  ctx.globalAlpha = 0.76;
  ctx.strokeStyle = isLight ? "rgba(60,58,72,.32)" : "rgba(210,205,235,.34)";
  ctx.lineWidth = 0.7;

  const rings = width < 760 ? 8 : 13;
  for (let i = 0; i < rings; i++) {
    const u = i / (rings - 1) * Math.PI * 2;
    ctx.beginPath();
    for (let j = 0; j <= 100; j++) {
      const v = j / 100 * Math.PI * 2;
      const r = 0.72 + 0.22 * Math.sin(v * 3 + u * 0.5);
      const point = project({
        x: r * Math.cos(v) * Math.cos(u),
        y: r * Math.sin(v),
        z: r * Math.cos(v) * Math.sin(u)
      }, rx, ry, rz);
      const perspective = 1.9 / (2.2 + point.z);
      const px = cx + point.x * scale * perspective;
      const py = cy + point.y * scale * perspective;
      if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  ctx.globalAlpha = 0.16;
  ctx.fillStyle = isLight ? "#7d6da5" : "#cfbeff";
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale);
  glow.addColorStop(0, isLight ? "rgba(121,101,170,.18)" : "rgba(207,190,255,.16)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  requestAnimationFrame(draw);
}

function updateScroll() {
  const max = stage.offsetHeight - window.innerHeight;
  scrollProgress = Math.max(0, Math.min(1, window.scrollY / max));
  const index = Math.min(panels.length - 1, Math.floor(scrollProgress * panels.length));

  panels.forEach((panel, i) => panel.classList.toggle("active", i === index));
  progressItems.forEach((item, i) => item.classList.toggle("active", i === index));
  document.querySelector(".scroll-hint").style.opacity = index === 0 ? "1" : "0";
}

window.addEventListener("scroll", updateScroll, { passive: true });
window.addEventListener("resize", resize);
window.addEventListener("mousemove", (event) => {
  mouseX = event.clientX / window.innerWidth - 0.5;
  mouseY = event.clientY / window.innerHeight - 0.5;
});

const themeToggle = document.getElementById("themeToggle");
const themeLabel = document.getElementById("themeLabel");
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  const light = document.body.classList.contains("light");
  themeLabel.textContent = light ? "Light" : "Dark";
  localStorage.setItem("portfolio-theme", light ? "light" : "dark");
});
if (localStorage.getItem("portfolio-theme") === "light") {
  document.body.classList.add("light");
  themeLabel.textContent = "Light";
}

const menuToggle = document.getElementById("menuToggle");
const menuLabel = document.getElementById("menuLabel");
const mobileMenu = document.getElementById("mobileMenu");
menuToggle.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.classList.toggle("open", open);
  menuLabel.textContent = open ? "Close" : "Menu";
  mobileMenu.hidden = !open;
  document.body.style.overflow = open ? "hidden" : "";
});
mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.classList.remove("open");
    menuLabel.textContent = "Menu";
    mobileMenu.hidden = true;
    document.body.style.overflow = "";
  });
});

resize();
updateScroll();
requestAnimationFrame(draw);
