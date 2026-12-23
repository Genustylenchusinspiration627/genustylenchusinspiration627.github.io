// 그 달에 몇 곡이 있는지 점으로 보여 줍니다. 점 하나가 한 곡이고, 가운데 길쭉한 점이 지금 카드입니다. 카드를 밀면 손가락을 따라 돌아갑니다.
import { calm } from './util.js';
const GAP = 11, HALF = 118; // 가운데 점 사이 간격, 점을 두른 원통의 가장 큰 반지름 (px)
let box, n = 0, at = 0, to = 0, pull = 0, raf = 0, last = 0; // at: 지금 가운데에 온 자리(소수 가능), to: 가야 할 자리, pull: 손가락이 민 만큼

function draw() {
  const turn = Math.PI / (n + 2), r = Math.min(HALF, GAP / Math.sin(turn));
  [...box.children].forEach((dot, j) => {
    let k = ((j - at) % n + n) % n; if (k > n / 2) k -= n; // 가운데에서 몇 칸 떨어져 있는지
    const face = Math.cos(k * turn), near = Math.exp(-k * k * 2.2), long = Math.round(130 * near) / 10; // 앞을 보고 있는 정도, 가운데에 가까운 정도
    const x = r * Math.sin(k * turn) + Math.sign(k) * 6 * Math.min(1, Math.abs(k)); // 가운데 점이 긴 만큼 양옆을 벌립니다
    if (dot.long !== long) dot.style.width = (dot.long = long) + 'px';
    dot.style.transform = `translate(${x}px) translate(-50%, -50%) scale(${.7 + .3 * face})`;
    dot.style.opacity = Math.max(near, .4 * face);
  });
}
function spin(t) {
  const goal = to + pull; at += (goal - at) * (1 - Math.exp(-Math.min(50, Math.max(0, t - last)) / 75)); last = t;
  if (Math.abs(goal - at) < .003) { at = goal; raf = 0; } else raf = requestAnimationFrame(spin);
  draw();
}
function go() {
  if (calm()) { at = to; draw(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(spin); }
}
export function wheel(el, count, i) {
  el.setAttribute('aria-label', `${i + 1} / ${count}`);
  if (count < 2) return el.replaceChildren();
  if (box === el && n === count && el.children.length === count) {
    let d = ((i - to) % n + n) % n; if (d && (pull < 0 || !pull && d > n / 2)) d -= n; // 민 쪽으로, 아니면 가까운 쪽으로 돌립니다
    to += d; pull = 0; return go();
  }
  box = el; n = count; at = to = i; pull = 0;
  el.replaceChildren(...Array.from({ length: n }, () => document.createElement('i'))); draw();
}
// 카드를 미는 동안 따라 돌립니다 (한 장을 다 밀면 1 또는 -1)
export function nudge(f) { if (box?.children.length) { pull = f; go(); } }
