// 기수 → 멤버 → 곡. 항상 두 칸만 보입니다.
import { el } from './util.js';
const NS = 'http://www.w3.org/2000/svg';

// 곡을 어디에 둘지: 기수 전원은 "다 함께", 여러 기수가 섞인 6명 이상은 "모두 함께", 나머지는 부른 멤버 각자
export function arrange(songs, members) {
  const place = new Map(), add = (k, s) => { if (!place.has(k)) place.set(k, []); place.get(k).push(s); };
  for (const s of songs) {
    if (s.group) add('g:' + s.group, s);
    else if (s.by?.length > 5) add('g:all', s);
    else s.by?.forEach(m => add('m:' + m, s));
  }
  place.forEach(a => a.sort((x, y) => y.date.localeCompare(x.date)));
  const gens = members.generations.map(g => ({ ...g, members: g.members.filter(m => place.has('m:' + m)), whole: place.has('g:' + g.id) })).filter(g => g.members.length || g.whole);
  return { place, gens, all: place.has('g:all') };
}

export function openTree(root, { place, gens, all }, words, choose, last) {
  const left = el('div', 'col'), svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
  let right = el('div', 'col right'), scroll = last.scroll || 0;
  svg.setAttribute('aria-hidden', 'true'); svg.append(path);
  root.replaceChildren(left, right, svg);
  const row = (text, fn, sub) => { const b = el('button', '', text, sub && el('small', '', sub)); b.type = 'button'; b.onclick = () => fn(b); return b; };

  function wire() {
    const s = left.querySelector('[aria-pressed=true]'), items = [...right.querySelectorAll('button')];
    if (!s || !items.length) return path.setAttribute('d', '');
    const o = root.getBoundingClientRect(), mid = e => { const r = e.getBoundingClientRect(); return r.top + r.height / 2 - o.top; };
    const range = document.createRange(); range.selectNodeContents(s);
    const x0 = Math.min(range.getBoundingClientRect().right - o.left + 8, 146), x = right.getBoundingClientRect().left - o.left + 12, y = mid(s), ys = items.map(mid);
    path.setAttribute('d', `M${x0} ${y}H${x}M${x} ${Math.min(y, ys[0])}V${Math.max(y, ys.at(-1))}` + ys.map(v => `M${x} ${v}h14`).join(''));
  }
  function branch(rows) {
    const n = el('div', 'col right', ...rows); right.replaceWith(n); right = n; n.onscroll = wire;
    const s = left.querySelector('[aria-pressed=true]');
    if (s && rows.length) {
      const h = rows.reduce((a, r) => a + r.offsetHeight, 0), r = s.getBoundingClientRect(), y = r.top + r.height / 2 - root.getBoundingClientRect().top;
      n.style.paddingTop = Math.max(12, Math.min(root.clientHeight - h - 12, y - h / 2)) + 'px';
    }
    wire();
  }
  const press = b => { [...left.children].forEach(x => x.setAttribute('aria-pressed', x === b)); left.classList.add('dim'); };

  function songs(key, me) {
    last.key = key;
    const list = place.get(key) || [], years = new Set(list.map(s => s.date.slice(0, 4))), rows = []; let year = '';
    for (const s of list) {
      if (years.size > 1 && list.length > 7 && s.date.slice(0, 4) !== year) rows.push(el('p', '', year = s.date.slice(0, 4)));
      rows.push(row(s.title, () => choose(s), words.others(s, me)));
    }
    branch(rows);
  }
  const keyed = (b, k) => { b.dataset.k = k; return b; };
  const memberRows = (g, act) => [
    ...g.members.map(m => keyed(row(words.member(m), b => act(b, 'm:' + m, m)), 'm:' + m)),
    ...(g.whole ? [keyed(row(words.together, b => act(b, 'g:' + g.id)), 'g:' + g.id)] : []),
  ];
  function roots(openId) {
    last.gen = null; last.key = null;
    left.classList.remove('dim');
    left.replaceChildren(
      ...gens.map(g => keyed(row(words.gen(g), b => { press(b); last.gen = g.id; branch(memberRows(g, (_, k, m) => inside(g, k, m))); }), g.id)),
      ...(all ? [keyed(row(words.all, b => { press(b); last.gen = 'all'; songs('g:all'); }), 'all')] : []));
    left.scrollTop = scroll; branch([]);
    if (openId) [...left.children].find(b => b.dataset.k === openId)?.click();
  }
  function inside(g, key, me) {
    scroll = last.scroll = left.scrollTop; last.gen = g.id;
    const up = row(words.gen(g), () => roots(g.id)); up.className = 'up';
    left.replaceChildren(up, ...memberRows(g, (b, k, m) => { press(b); songs(k, m); }));
    left.scrollTop = 0; press([...left.children].find(b => b.dataset.k === key)); songs(key, me);
  }
  left.onscroll = () => { if (!left.querySelector('.up')) last.scroll = scroll = left.scrollTop; wire(); };

  const g = gens.find(x => x.id === last.gen);
  if (g && last.key) inside(g, last.key, last.key.startsWith('m:') ? last.key.slice(2) : undefined); else roots(last.gen);
}
