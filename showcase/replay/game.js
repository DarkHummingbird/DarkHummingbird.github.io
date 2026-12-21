const $ = (id) => document.getElementById(id),
  board = $("board"),
  scene = board.querySelector("svg");
const maps = [
  {
    start: 2,
    goal: [6, 0],
    mirrors: [
      [2, 2, 0],
      [2, 0, 0],
    ],
  },
  {
    start: 1,
    goal: [5, 0],
    mirrors: [
      [1, 1, 1],
      [1, 3, 1],
      [5, 3, 0],
    ],
  },
  {
    start: 3,
    goal: [6, 2],
    mirrors: [
      [1, 3, 0],
      [1, 0, 0],
      [4, 0, 1],
      [4, 2, 1],
    ],
  },
];
let level = 0,
  mode = 0,
  steps,
  config,
  values,
  hit,
  last;
const point = (x, y) => [50 + x * 100, 50 + y * 100];
function trace() {
  let x = 0,
    y = config.start,
    dx = 1,
    dy = 0;
  const points = [point(x, y)];
  hit = false;
  last = -1;
  for (let n = 0; n < 120; n++) {
    x += dx;
    y += dy;
    if (x === config.goal[0] && y === config.goal[1]) {
      points.push(point(x, y));
      hit = true;
      break;
    }
    if (x < 0 || x > 6 || y < 0 || y > 3) {
      points.push(point(x, y));
      break;
    }
    const k = config.mirrors.findIndex(([a, b]) => a === x && b === y);
    if (k >= 0) {
      last = k;
      points.push(point(x, y));
      const s = values[k] ? 1 : -1;
      [dx, dy] = [dy * s, dx * s];
    }
  }
  const [gx, gy] = point(...config.goal),
    sy = point(0, config.start)[1],
    line = points.join(" ");
  scene.innerHTML = `<defs><pattern width="100" height="100" patternUnits="userSpaceOnUse" id="dots"><path d="M0 100V0H100" fill="none" stroke="#91cddd30" stroke-width="2"/><circle cx="50" cy="50" r="3" fill="#a4d7ff50"/></pattern><radialGradient id="halo"><stop stop-color="#fac65f" stop-opacity=".8"/><stop offset="1" stop-color="#ffbc48" stop-opacity="0"/></radialGradient></defs>
 <rect width="700" height="400" fill="url(#dots)"/>
 <polyline points="${line}" stroke="#caff77" opacity=".16" stroke-width="19" fill="none"/><polyline points="${line}" stroke="#b8fc7f" stroke-width="5" fill="none"/><polyline points="${line}" class="beam" stroke="white" stroke-width="4" fill="none"/>
 <circle cx="50" cy="${sy}" r="21" fill="#cbff85"/><path d="M45 ${sy - 10}l15 10 -15 10Z" fill="#122339"/>
 <g transform="translate(${gx} ${gy})"><circle r="${hit ? 60 : 34}" fill="url(#halo)"/><circle r="28" stroke="#ffd27f" fill="none" stroke-width="3"/><path d="M0-19L6-6L19 0L6 6L0 19L-6 6L-19 0L-6-6Z" fill="${hit ? "white" : "#ffce76"}"/></g>`;
  board.querySelectorAll("button").forEach((b, i) => {
    b.className = values[i] ? "flip" : "";
    b.setAttribute(
      "aria-label",
      "镜片 " + (i + 1) + (values[i] ? " 左上至右下" : " 左下至右上"),
    );
  });
  $("steps").textContent = steps + " 次旋转";
  $("next").disabled = !hit;
  $("feedback").textContent = hit
    ? level
      ? "两关完成！可以换一种难度再试。"
      : "光路接通！选好难度就可以进入第二关。"
    : "点击镜片，旋转 90°";
}
function reset() {
  config = maps[level ? 1 + mode : 0];
  steps = 0;
  $("counter").textContent = level ? "02 / 02　连续折射" : "01 / 02　初次转向";
  $("next").textContent = level ? "再玩一次" : "下一关";
  board.querySelectorAll("button").forEach((b) => b.remove());
  values = config.mirrors.map(([x, y, s], i) => {
    const b = document.createElement("button");
    b.style.left = ((x + 0.5) / 7) * 100 + "%";
    b.style.top = ((y + 0.5) / 4) * 100 + "%";
    b.onclick = () => {
      steps++;
      values[i] ^= 1;
      trace();
    };
    board.append(b);
    return s ^ 1;
  });
  trace();
}
$("hint").onclick = () => {
  if (hit) return;
  let k = config.mirrors.findIndex((m, i) => m[2] !== values[i]);
  if (k >= 0) {
    board.querySelectorAll("button")[k].classList.add("hint");
    $("feedback").textContent = "试试旋转虚线标记的镜片。";
  }
};
$("next").onclick = () => {
  if (hit) {
    level = 1 - level;
    reset();
  }
};
$("reset").onclick = reset;
document.querySelectorAll("[data-mode]").forEach(
  (b) =>
    (b.onclick = () => {
      if (mode === +b.dataset.mode) return;
      mode = +b.dataset.mode;
      document
        .querySelectorAll("[data-mode]")
        .forEach((a) => a.setAttribute("aria-pressed", String(a === b)));
      if (level) reset();
      else
        $("feedback").textContent =
          "第二关已选" + (mode ? "进阶" : "标准") + "路线。";
    }),
);
reset();
