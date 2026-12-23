// 미리 정한 30자리 중에서 겹치지 않게 골라 카드를 흩뿌립니다. 같은 seed면 항상 같은 배치입니다.
import { el, thumb, rng, calm } from './util.js';
const J = [2, -3, 1, 3, -2, 0, -1, 3, -3, 2, 1, -2, 3, 0, -3, 2, -1, 1, -2, 3, 0, 2, -3, 1, -1, 3, -2, 0, 2, -1];
const W = 290, H = 390, ROW = 62;
const slots = [];
for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) slots.push({ x: 37 + c * 54 + J[r * 5 + c] / 2, y: 25 + r * ROW + (c % 2 ? ROW / 2 : 0) + J[(r * 7 + c * 3) % 30] / 2 });
const inner = slots.filter(s => s.x > 60 && s.x < 230 && s.y > 40 && s.y < H - 30);

export function layout(count, big, seed) {
  const rand = rng(seed), any = a => a[Math.floor(rand() * a.length)], small = count - (big == null ? 0 : 1);
  for (let t = 0; t < 500; t++) {
    const m = big == null ? null : any(inner), used = [];
    let free = m ? slots.filter(s => s !== m && !(Math.abs(s.x - m.x) < 86 && Math.abs(s.y - m.y) < 54)) : slots;
    while (used.length < small && free.length) { const s = any(free); used.push(s); free = free.filter(q => q !== s && !(Math.abs(q.x - s.x) < 65 && Math.abs(q.y - s.y) < 42)); }
    if (used.length < small) continue;
    return Array.from({ length: count }, (_, i) => { const b = i === big, s = b ? m : used.pop(); return { x: s.x, y: s.y, r: (rand() * 2 - 1) * (b ? 3 : 5), k: b ? 1.5 : 1 }; });
  }
}

export function scatter(table, songs, big, seed, open, labels, still) {
  const w = table.clientWidth, h = table.clientHeight - 76, s = Math.min(w / W, h / H), ox = (w - W * s) / 2, oy = Math.max(0, (h - H * s) / 2) + 8;
  const at = layout(songs.length, big, seed), cw = 62 * s;
  table.replaceChildren(...songs.map((song, i) => {
    const p = at[i], c = el('button', 'card mini', el('div', 'pic', thumb(song.id, i !== big))), to = `translate(${ox + p.x * s - cw / 2}px,${oy + p.y * s - cw * .32}px) rotate(${p.r.toFixed(1)}deg) scale(${p.k})`;
    c.type = 'button'; c.setAttribute('aria-label', labels(song)); c.style.width = cw + 'px'; c.style.zIndex = i === big ? 2 : 1; c.style.transform = to;
    c.onclick = e => { e.stopPropagation(); open(i); };
    if (!still && !calm() && c.animate) c.animate([{ transform: `translate(${w / 2 - cw / 2}px,${table.clientHeight + 80}px)` }, { transform: to }], { duration: 540, delay: i * 45, easing: 'cubic-bezier(.15,.8,.3,1)', fill: 'backwards' });
    return c;
  }));
}
export function playOrder(n, big, seed) {
  const rand = rng(seed ^ 0x5bd1e995), a = [...Array(n).keys()].filter(i => i !== big);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return big == null ? a : [...a, big];
}
