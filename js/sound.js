// 카드가 슬리브에 들어가는 소리. 녹음 파일 없이 매번 조금씩 다르게 만들어냅니다.
let ac;
export function unlock() {
  const A = window.AudioContext || window.webkitAudioContext;
  if (!ac && A) ac = new A();
  ac?.resume?.();
}
export function sleeve(seconds, volume) {
  unlock();
  if (!ac || !volume) return;
  const r = ac.sampleRate, n = Math.floor(r * seconds), buf = ac.createBuffer(1, n, r), d = buf.getChannelData(0);
  let lo = 0, band = 0, slow = 0, max = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, f = 2 * Math.sin(Math.PI * (1000 + 700 * t) / r), hi = Math.random() * 2 - 1 - lo - 1.1 * band;
    band += f * hi; lo += f * band; slow += ((Math.random() * 2 - 1) - slow) * .002;
    d[i] = band * Math.sin(Math.PI * t ** .85) ** 2 * (1 + slow * 6);
    max = Math.max(max, Math.abs(d[i]));
  }
  for (let i = 0; i < n; i++) d[i] /= max || 1;
  const src = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 3000; g.gain.value = volume;
  src.connect(lp).connect(g).connect(ac.destination); src.start();
}
