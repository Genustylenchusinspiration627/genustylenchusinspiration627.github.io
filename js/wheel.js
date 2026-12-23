// 그 달에 몇 곡이 있는지 막대로 보여 줍니다. 가운데 네모가 지금 카드이고, 카드를 넘기면 한 칸씩 돕니다.
export function wheel(box, n, i) {
  box.setAttribute('aria-label', `${i + 1} / ${n}`);
  if (n < 2) return box.replaceChildren();
  if (box.children.length !== n) box.replaceChildren(...Array.from({ length: n }, () => document.createElement('i')));
  const side = Math.floor(n / 2), reach = Math.min(20 + (side - 1) * 9, Math.min(126, box.clientWidth / 2 - 4)); // 가운데에서 끝 막대까지의 거리
  [...box.children].forEach((bar, j) => {
    let k = ((j - i) % n + n) % n; if (k > side) k -= n; // 가운데에서 몇 번째인지
    const d = Math.abs(k), far = side > 1 ? (d - 1) / (side - 1) : 0; // 0: 가운데 바로 옆, 1: 맨 끝
    const x = d ? Math.sign(k) * (20 + (reach - 20) * (n > 9 ? Math.sin(far * Math.PI / 2) : far)) : 0; // 곡이 많으면 끝으로 갈수록 촘촘하게 돌아 들어갑니다
    const jump = bar.k == null || Math.abs(k - bar.k) > 1; if (jump) bar.style.transition = 'none'; // 끝에서 반대쪽 끝으로 넘어가는 막대는 바로 옮깁니다
    bar.className = d ? '' : 'on'; bar.style.transform = `translateX(${x}px) translateX(-50%)`; bar.style.opacity = d ? 1 - far * .7 : 1; bar.k = k;
    if (jump) { bar.offsetWidth; bar.style.transition = ''; }
  });
}
