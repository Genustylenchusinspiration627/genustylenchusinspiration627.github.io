// 스포티파이 플레이어 하나를 계속 돌려 씁니다. (config.json의 sound가 "spotify"일 때)
// 스포티파이 약관에 따라 플레이어를 가리거나 바꾸지 않고, 소리에 영상이나 장면 넘김을 맞추지 않으며, YouTube 재생과 섞지 않습니다.
const box = document.getElementById('spotify'), noteEl = document.getElementById('note');
let api, sp, ready = false, loading = false, loaded = '', now = null, text = {}, again, begun = false, over = false, cut = 0;
const uri = s => 'spotify:' + (s.spotify.includes(':') ? s.spotify : 'track:' + s.spotify), album = () => loaded.includes(':album:');

export const isMuted = () => false;
export const setText = t => { text = t; };
export function start() {
  window.onSpotifyIframeApiReady = a => { api = a; if (now) open(); };
  const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true; document.head.append(s);
}
function place(el) {
  const p = document.getElementById('phone').getBoundingClientRect(), r = el.getBoundingClientRect();
  Object.assign(box.style, { left: r.left - p.left + 'px', top: r.top - p.top + 'px', width: r.width + 'px', height: r.height + 'px' });
}
addEventListener('resize', () => { if (now && !box.classList.contains('off')) place(now.at); });

function open() {
  if (sp !== undefined) return;
  sp = null; loaded = uri(now.song);
  api.createController(box.firstElementChild, { uri: loaded, width: '100%', height: 152 }, c => {
    sp = c;
    // ready는 곡을 새로 올릴 때마다 옵니다
    c.addListener('ready', () => { ready = true; loading = false; if (now && !load() && now.play) go(); });
    c.addListener('playback_update', ({ data: d }) => {
      // 앨범 주소는 첫 곡이 끝나면 다음 곡(반주)으로 저절로 넘어가므로 거기서 멈춥니다
      if (cut > Date.now() && !d.isPaused && d.position < d.duration / 2) { cut = 0; sp.pause(); return; }
      if (loading || !now?.play) return; // 새 곡을 올리는 동안 오는 신호는 앞 곡의 것입니다
      if (!begun && !d.isPaused && d.position > 0) { begun = true; noteEl.textContent = ''; now.onStart?.(); }
      // 미리듣기가 끝나면 멈췄다는 신호 없이 재생 위치만 끝에 닿습니다
      if (begun && d.duration > 0 && d.position >= d.duration - 60) { const n = now; now = { ...n, play: false }; begun = false; over = true; cut = album() ? Date.now() + 4000 : 0; n.onEnd?.('end'); }
    });
  });
}
function load() { // 새로 올릴 곡이 있으면 올리고 true를 돌려줍니다
  if (!ready || loaded === uri(now.song)) return false;
  loaded = uri(now.song); put(); return true;
}
const put = () => { loading = true; over = false; cut = 0; sp.loadEntity(loaded); };
function go() {
  clearTimeout(again); begun = false;
  if (over && album()) return put(); // 앨범은 반주로 넘어가 있을 수 있어 새로 올립니다. 준비되면 다시 여기로 옵니다
  if (over) { over = false; sp.restart(); } else sp.play(); // 끝까지 나온 곡은 처음부터 다시 틉니다
  again = setTimeout(() => { // 아직 준비 중이었다면 한 번 더 누르고, 그래도 안 되면 알려 줍니다
    if (begun || !now?.play) return; sp.play();
    again = setTimeout(() => { if (!begun && now?.play) noteEl.textContent = text.press; }, 2500);
  }, 2000);
}
function calm() { clearTimeout(again); noteEl.textContent = ''; begun = false; }
// 카드가 바뀌면 그 곡을 미리 올려 둡니다. 앞 곡은 새 곡이 올라오면서 멈추고, 새 곡은 play를 부를 때 나옵니다
export function cue(song, at) {
  calm(); now = { song, at, play: false }; place(at); box.classList.remove('off');
  if (api) open(); load();
}
// play({ song, at, onStart, onEnd })
export function play(o) {
  calm(); now = { ...o, play: true }; place(o.at); box.classList.remove('off');
  if (api) open(); if (ready && !load() && !loading) go();
}
export function pause() { calm(); if (now) now.play = false; if (ready) sp.pause(); }
export function hide() { pause(); now = null; box.classList.add('off'); }
export const fade = pause;
document.addEventListener('visibilitychange', () => { if (document.hidden && ready) sp.pause(); });
