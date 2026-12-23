export const $ = id => document.getElementById(id);
export const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.filter(k => k != null)); return n; };
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// 썸네일은 원본 그대로 씁니다. 큰 이미지가 없는 영상은 작은 것으로 바꿉니다.
export function thumb(id, small) {
  const img = el('img'); img.alt = ''; img.draggable = false;
  const low = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
  if (!small) {
    const swap = () => { img.onload = img.onerror = null; img.src = low; };
    img.onerror = swap; img.onload = () => { if (img.naturalWidth <= 120) swap(); };
  }
  img.src = small ? low : `https://i.ytimg.com/vi/${id}/hq720.jpg`;
  return img;
}
export function animate(node, frames, ms, easing = 'cubic-bezier(.35,0,.3,1)') {
  node.style.transform = frames.at(-1).transform;
  if (calm() || !node.animate) return Promise.resolve();
  return node.animate(frames, { duration: ms, easing }).finished.catch(() => {});
}
export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
