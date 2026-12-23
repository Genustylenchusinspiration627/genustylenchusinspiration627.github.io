// 스포티파이 플레이어. 다음에 나올 곡을 미리 올려 두어서, 카드를 넘기면 바로 소리가 납니다.
// 스포티파이 약관에 따라 플레이어를 가리거나 바꾸지 않고, 소리에 영상이나 장면 넘김을 맞추지 않으며, YouTube 재생과 섞지 않습니다.
import { el } from './util.js';
const home = document.getElementById('phone'), noteEl = document.getElementById('note');
const SIZE = 3; // 지금 곡 + 미리 올려 둔 두 곡
// 소리가 나기 시작하고 20초가 되면 노래가 남아 있어도 스포티파이 가입 안내가 플레이어를 덮습니다 (재어 보니 곡 길이와 상관없이 20초). 그 전에 다음 곡으로 넘깁니다
const NOTICE = 19000;
// 곡마다 플레이어를 새로 만듭니다. 하나에 곡을 바꿔 끼우면 뒤로 가기를 눌렀을 때 앞 곡으로 돌아가 버립니다
const slots = [];
/*임시*/ const T0 = performance.now(), pre = /[?&]log/.test(location.search) && document.body.appendChild(Object.assign(document.createElement('pre'), { id: 'plog', style: 'position:fixed;left:0;top:44px;z-index:99;margin:0;font:9px/1.25 monospace;background:#fffc;pointer-events:none;white-space:pre-wrap;max-height:120px;overflow:hidden' }));
/*임시*/ if (pre) { const k = document.body.appendChild(Object.assign(document.createElement('b'), { id: 'pclock', style: 'position:fixed;right:4px;top:2px;z-index:99;font:11px monospace' })); setInterval(() => { const c = cur(); k.textContent = '시계 ' + ((performance.now() - T0) / 1000).toFixed(2) + ' 곡 ' + (c ? sh(c.uri) + ' ' + (c.begun ? ((performance.now() - c.begun) / 1000).toFixed(2) : '-') : '-'); }, 50); }
/*임시*/ const plog = m => { if (pre) pre.textContent = ((performance.now() - T0) / 1000).toFixed(1) + ' ' + m + '\n' + pre.textContent; }, sh = u => u.slice(-4);
let api, text = {}, now = null, spot = null, wanted = [], again, later;
const uri = s => 'spotify:' + (s.spotify.includes(':') ? s.spotify : 'track:' + s.spotify);
const find = u => slots.find(s => s.uri === u), cur = () => now && find(now.uri);

export const isMuted = () => false;
export const setText = t => { text = t; };
export function start() {
  window.onSpotifyIframeApiReady = a => { api = a; if (now) show(now); soon(); };
  const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true; document.head.append(s);
}
function place(box) {
  const p = home.getBoundingClientRect(), r = spot.getBoundingClientRect();
  Object.assign(box.style, { left: r.left - p.left + 'px', top: r.top - p.top + 'px', width: r.width + 'px', height: r.height + 'px' });
}
addEventListener('resize', () => { const s = cur(); if (s) place(s.box); });

function open(u) {
  while (slots.length >= SIZE) close(slots.find(s => s !== cur() && !wanted.includes(s.uri)) || slots.find(s => s !== cur()));
  const box = el('div', 'spot off', el('div')), s = { uri: u, box, born: performance.now() };
  slots.push(s); home.append(box); if (spot) place(box); plog('만듦 ' + sh(u));
  api.createController(box.firstChild, { uri: u, width: '100%', height: 152 }, c => {
    s.sp = c; if (s.gone) return c.destroy();
    c.addListener('ready', () => { plog('준비 ' + sh(u)); if (s.ready) return; s.ready = true; if (s === cur()) { if (now.play) go(s); soon(); } else fill(); });
    c.addListener('playback_started', () => { plog('시작됨 ' + sh(u)); heard(s); });
    c.addListener('playback_update', ({ data }) => update(s, data));
  });
  return s;
}
function close(s) {
  plog('치움 ' + sh(s.uri)); s.gone = true; clearTimeout(s.end); slots.splice(slots.indexOf(s), 1);
  try { s.sp?.destroy(); } catch { /* 이미 사라진 플레이어 */ }
  s.box.remove();
}
// 미리 올리기: 지금 곡이 나온 다음에 하나씩 올립니다
function soon(ms = 1500) { clearTimeout(later); later = setTimeout(fill, ms); }
function fill() {
  if (!api || slots.some(s => !s.ready && performance.now() - s.born < 8000)) return;
  const u = wanted.find(u => !find(u)); if (u) open(u);
}
export function prepare(songs) {
  wanted = songs.filter(s => s?.spotify).map(uri).filter(u => u !== now?.uri).slice(0, SIZE - 1);
  if (!cur() || cur().ready) soon();
}

function show(o) {
  clearTimeout(again); noteEl.textContent = '';
  const u = uri(o.song); let old = cur(), s = find(u);
  if (s?.spent) { if (old === s) old = null; close(s); s = null; }
  now = { ...o, uri: u }; spot = o.at;
  if (old && old !== s) close(old);
  if (!api) { if (o.play) again = setTimeout(() => { if (!api) noteEl.textContent = text.offlineSpotify; }, 10000); return null; }
  s ||= open(u); place(s.box); s.box.classList.remove('off');
  return s;
}
// 카드가 바뀌면 그 곡을 올려 둡니다. 소리는 play를 부를 때 납니다
export function cue(song, at) { show({ song, at, play: false }); }
// play({ song, at, onStart, onEnd }). 이어서 다른 화면으로 넘어갈 때는 onEnd가 true를 돌려줍니다
export function play(o) { const s = show({ ...o, play: true }); if (s?.ready) go(s); }
function go(s) {
  if (s.begun) { if (s.paused) s.sp.resume(); return; }
  plog('재생 누름 ' + sh(s.uri)); s.sp.play();
  again = setTimeout(() => { // 아직 준비 중이었다면 한 번 더 누르고, 그래도 안 되면 알려 줍니다
    if (s.begun || s !== cur()) return; s.sp.play();
    again = setTimeout(() => { if (!s.begun && s === cur()) noteEl.textContent = text.press; }, 2500);
  }, 1500);
}
function heard(s) {
  if (s !== cur() || s.begun) return;
  s.begun = performance.now(); now.play = true; clearTimeout(again); noteEl.textContent = ''; now.onStart?.(); soon(300); plan(s);
}
// 언제 넘길지 정합니다: 곡이 끝나기 직전과 가입 안내가 뜨기 직전 가운데 먼저 오는 때
function plan(s, left = Infinity) {
  clearTimeout(s.end);
  const ms = Math.min(left - 300, s.own ? Infinity : s.begun + NOTICE - performance.now());
  if (ms < Infinity) s.end = setTimeout(() => done(s), Math.max(0, ms));
}
function update(s, d) {
  if (s !== cur()) { if (!d.isPaused) s.sp.pause(); return; }
  const left = d.duration > 0 ? d.duration - d.position : Infinity, at = s.begun ? performance.now() - s.begun : 0;
  { const k = [d.isPaused, d.isBuffering].join(); if (k !== s.lk) plog((d.isPaused ? '멈춤 ' : '재생 ') + sh(s.uri) + ' ' + d.position + '/' + d.duration); s.lk = k; }
  s.paused = d.isPaused;
  if (d.isPaused) {
    if (at > 5000 && (!(d.position > 0) || left < 1000)) done(s); // 끝까지 들어서 멈춘 것
    else if (at > 1000 && !d.isBuffering) { s.own = true; clearTimeout(s.end); } // 듣는 사람이 직접 멈춘 것. 이때 안내가 이미 떴으므로, 다시 틀면 끝까지 들려줍니다
  } else if (d.position > 0) { heard(s); plan(s, left); }
}
function done(s) {
  if (s !== cur() || s.spent) return;
  clearTimeout(s.end); s.spent = true;
  if (now.onEnd?.('end') !== true) setTimeout(() => { if (s === cur()) show({ ...now, play: false }); }, 230); // 넘어갈 곳이 없으면 처음 모습으로 되돌립니다
}
export function hide() { clearTimeout(again); noteEl.textContent = ''; const s = cur(); now = null; if (s) close(s); }
export const fade = hide;
document.addEventListener('visibilitychange', () => {
  const s = cur(); if (!s) return;
  if (document.hidden) { if (s.begun) { s.spent = true; clearTimeout(s.end); s.sp.pause(); } }
  else if (s.spent) show({ ...now, play: false });
});
