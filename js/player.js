// YouTube 플레이어 하나를 계속 돌려 씁니다.
const box = document.getElementById('player'), noteEl = document.getElementById('note');
let yt, ready = false, now = null, muted = false, started = false, text = {}, wait, volume = 100;

export const isMuted = () => muted;
export const setText = t => { text = t; };
// 0에서 100까지. iPhone은 웹에서 음량을 바꿀 수 없어 폰 음량 버튼으로만 조절됩니다
export function setVolume(v) { volume = v; if (ready && now) yt.setVolume(v); }
function note(msg, fn) {
  noteEl.replaceChildren();
  if (!msg) return;
  if (!fn) { noteEl.textContent = msg; return; }
  const b = document.createElement('button'); b.textContent = msg; b.onclick = fn; noteEl.append(b);
}
function place(el) {
  const p = document.getElementById('phone').getBoundingClientRect(), r = el.getBoundingClientRect();
  Object.assign(box.style, { left: r.left - p.left + 'px', top: r.top - p.top + 'px', width: r.width + 'px', height: r.height + 'px' });
}
addEventListener('resize', () => { if (now && !box.classList.contains('off')) place(now.at); });

// 브라우저가 소리 있는 재생을 막았다고 YouTube가 알려줄 때만 음소거합니다.
// 시간으로 짐작하면 안 됩니다. 광고가 나오는 동안에도 노래는 '시작 전' 상태입니다.
function blocked() {
  if (!muted) { muted = true; yt.mute(); }
  yt.playVideo();
  note(text.unmute, () => { muted = false; yt.unMute(); yt.setVolume(volume); yt.playVideo(); note(''); });
}
function done(why) { const n = now; if (!n) return; hide(); n.onEnd?.(why); }

// 지금 플레이어에 올라와 있는 영상. 같은 곡이면 새로 부르지 않고 이어서 틉니다. (새로 부를 때마다 광고가 나올 수 있습니다)
let loaded = null, ticker;
function load(o) {
  const start = o.start || 0;
  if (loaded?.id === o.id) {
    const resume = loaded.start === start && loaded.end === o.end && !loaded.over;
    Object.assign(loaded, { start, end: o.end, over: false });
    if (!resume) loaded.begun ? yt.seekTo(start, true) : loaded.seek = true;
    yt.playVideo();
  } else {
    loaded = { id: o.id, start, end: o.end, begun: false, over: false };
    yt.loadVideoById({ videoId: o.id, startSeconds: start });
  }
}
// 미리 듣기가 끝날 시간인지 확인합니다. 광고 시간은 세지 않습니다.
function tick() {
  clearInterval(ticker);
  ticker = setInterval(() => { if (now && started && loaded.end && yt.getCurrentTime() >= loaded.end) { loaded.over = true; done('end'); } }, 250);
}

// play({ id, start, end, at, onStart, onEnd })
export function play(o) {
  now = o; started = false;
  if (!muted) note('');
  place(o.at);
  if (yt) {
    box.classList.remove('off');
    if (ready) { yt.setVolume(volume); load(o); tick(); }
    return;
  }
  if (!window.YT?.Player) { waitApi(); return; }
  box.classList.remove('off');
  loaded = { id: o.id, start: o.start || 0, end: o.end, begun: false, over: false };
  yt = new YT.Player('yt', {
    width: '100%', height: '100%', videoId: o.id,
    playerVars: { autoplay: 1, playsinline: 1, rel: 0, start: o.start || 0, origin: location.origin },
    events: {
      onReady() { ready = true; yt.setVolume(volume); tick(); if (!now) yt.stopVideo(); else if (now !== o) play(now); },
      onAutoplayBlocked: () => { if (now) blocked(); },
      onStateChange(e) {
        if (e.data === 1 && loaded) {
          loaded.begun = true;
          if (loaded.seek) { loaded.seek = false; yt.seekTo(loaded.start, true); }
          if (now && !started) { started = true; now.onStart?.(); }
        }
        if (e.data === 0 && started) { loaded.over = true; done('end'); }
      },
      onError(e) {
        // 5: 재생 환경 문제, 100: 없는 영상, 101·150: 외부 재생 금지, 153: 사이트 확인 실패
        const msg = `${text.blocked} (${e.data})`; if (!now?.quiet) note(msg); loaded = null; done('error');
        setTimeout(() => { if (noteEl.textContent === msg) note(''); }, 4000);
      },
    },
  });
}
function waitApi() {
  if (wait) return;
  const t0 = Date.now();
  wait = setInterval(() => {
    if (window.YT?.Player) { clearInterval(wait); wait = null; if (now) play(now); }
    else if (Date.now() - t0 > 10000) { clearInterval(wait); wait = null; note(text.offline); }
  }, 200);
}
export function hide() {
  now = null; box.classList.add('off');
  if (ready) yt.pauseVideo();
}
// 소리를 짧게 줄인 뒤 멈춥니다. (iPhone은 음량을 바꿀 수 없어 바로 멈춥니다)
export function fade() {
  if (!ready || !now) return hide();
  now = null; box.classList.add('off');
  [.6, .25].forEach((v, i) => setTimeout(() => { if (!now) yt.setVolume(volume * v); }, i * 70));
  setTimeout(() => { if (!now) yt.pauseVideo(); }, 150);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && ready) yt.pauseVideo(); });
