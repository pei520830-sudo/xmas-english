// 共用：題庫、工具、連線（Firebase；網址加 ?fake=1 時改用本機測試用的假資料庫）
import { firebaseConfig, TEACHER_EMAIL } from './config.js';

export const W = [['🎄','tree'],['🎅','Santa'],['🦌','reindeer'],['⛄','snowman'],['🎁','gift'],['🔔','bell'],['⭐','star'],['🧦','stocking'],['🍬','candy'],['❄️','snow'],['🛷','sleigh'],['🕯️','candle'],['🍪','cookie'],['👼','angel'],['💌','card'],['🧝','elf']];
export const P = [
  ['聖誕節早上見到朋友，你可以說：','Merry Christmas!','聖誕快樂！'],
  ['1月1日見到老師，你可以說：','Happy New Year!','新年快樂！'],
  ['你想問朋友聖誕節想要什麼禮物：','What do you want for Christmas?','你聖誕節想要什麼？'],
  ['朋友問你想要什麼，你想要一隻泰迪熊：','I want a teddy bear.','我想要一隻泰迪熊。'],
  ['你把禮物拿給朋友時，說：','This is for you.','這是給你的。'],
  ['朋友送你一份禮物，你要說：','Thank you so much!','非常謝謝你！'],
  ['你想找大家一起裝飾聖誕樹：',"Let's decorate the tree!",'我們來裝飾聖誕樹吧！'],
  ['外面好冷，你提醒弟弟：',"It's cold. Put on your coat.",'好冷，穿上你的外套。'],
  ['聽到雪橇鈴鐺響，你興奮地說：','Santa is coming!','聖誕老人要來了！'],
  ['12月31日放學，跟同學道別：','See you next year!','明年見！'],
  ['下雪了，你想找朋友一起堆雪人：',"Let's make a snowman!",'我們來堆雪人吧！'],
  ['看到朋友家的聖誕樹好漂亮，你說：','What a beautiful tree!','好漂亮的聖誕樹啊！']];

export const RULES = {
  t60: { label: '計時 1 分鐘', sec: 60 }, t120: { label: '計時 2 分鐘', sec: 120 }, t180: { label: '計時 3 分鐘', sec: 180 },
  f10: { label: '先答對 10 題', goal: 10 }, f15: { label: '先答對 15 題', goal: 15 }
};
export const MAX_PLAYERS = 40;

export const $ = id => document.getElementById(id);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const cleanName = s => String(s || '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12);

export const deck = () => shuf([...W.map((_, i) => ({ t: 'pic', i })), ...P.map((_, i) => ({ t: 'phr', i })), ...P.map((_, i) => ({ t: 'talk', i }))]);
export function build(q) {
  if (q.t === 'pic') { const o = shuf([q.i, ...shuf(W.map((_, j) => j).filter(j => j !== q.i)).slice(0, 3)]); return { html: `<span class="em">${W[q.i][0]}</span>`, opts: o.map(j => W[j][1]), ans: o.indexOf(q.i), one: false }; }
  const o = shuf([q.i, ...shuf(P.map((_, j) => j).filter(j => j !== q.i)).slice(0, 2)]);
  return { html: q.t === 'phr' ? `「${P[q.i][2]}」<br><small>英文怎麼說？</small>` : esc(P[q.i][0]), opts: o.map(j => P[j][1]), ans: o.indexOf(q.i), one: true };
}
/** 老師畫面上「目前題目」的短標籤 */
export function qLabel(q) {
  if (q.t === 'pic') return W[q.i][0] + ' → ?';
  if (q.t === 'phr') return P[q.i][2];
  return P[q.i][0].replace(/[，,：:]?\s*(你可以說|你要說|說)?[：:]?$/, '').slice(0, 24) + '…';
}

/** 依分數排名（同分比答錯較少者；完全相同同名次） */
export function ranked(players) {
  const r = Object.entries(players || {}).map(([uid, p]) => ({ uid, name: String(p?.name || ''), score: +p?.score || 0, wrong: +p?.wrong || 0, fin: +p?.fin || 0 }))
    .filter(p => p.name).sort((a, b) => b.score - a.score || a.wrong - b.wrong || (a.fin || 9e15) - (b.fin || 9e15));
  let place = 0, prev = null;
  r.forEach((p, i) => { if (!prev || p.score !== prev.score || p.wrong !== prev.wrong) place = i + 1; p.place = place; prev = p; });
  return r;
}
export const medal = n => n === 1 ? '🥇' : n === 2 ? '🥈' : n === 3 ? '🥉' : n;

let ac;
export function tone(ok) { try { ac = ac || new AudioContext(); const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = ok ? 'triangle' : 'square'; o.frequency.setValueAtTime(ok ? 784 : 220, t); if (ok) o.frequency.setValueAtTime(1046, t + .08); g.gain.setValueAtTime(ok ? .08 : .05, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .3); } catch (e) { } }

export const isTeacherUser = u => !!u && !u.isAnonymous && String(u.email || '').toLowerCase() === TEACHER_EMAIL.toLowerCase();
export const configReady = () => !/請貼上|你的專案/.test(JSON.stringify(firebaseConfig));

export async function connect() {
  return new URLSearchParams(location.search).has('fake') ? fakeBackend() : firebaseBackend();
}

async function firebaseBackend() {
  const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const [{ initializeApp }, A, D] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-database.js')]);
  const app = initializeApp(firebaseConfig), auth = A.getAuth(app), db = D.getDatabase(app), r = p => D.ref(db, p);
  let offset = 0; D.onValue(r('.info/serverTimeOffset'), s => offset = s.val() || 0);
  return {
    kind: 'firebase',
    onAuth: cb => A.onAuthStateChanged(auth, cb),
    anon: async () => { if (!auth.currentUser) await A.signInAnonymously(auth); return auth.currentUser.uid; },
    teacherSignIn: async () => (await A.signInWithPopup(auth, new A.GoogleAuthProvider())).user,
    signOut: () => A.signOut(auth),
    now: () => Date.now() + offset,
    get: async p => (await D.get(r(p))).val(),
    set: (p, v) => D.set(r(p), v),
    update: (p, v) => D.update(r(p), v),
    remove: p => D.remove(r(p)),
    push: (p, v) => D.push(r(p), v),
    on: (p, cb) => D.onValue(r(p), s => cb(s.val()), () => cb(null)),
    onConnected: cb => D.onValue(r('.info/connected'), s => cb(!!s.val())),
    removeOnDisconnect: p => D.onDisconnect(r(p)).remove(),
    cancelOnDisconnect: p => D.onDisconnect(r(p)).cancel()
  };
}

/* 本機測試用：連到測試伺服器（test_server.py）上的假資料庫，只在網址加 ?fake=1 時使用 */
function fakeBackend() {
  const subs = new Set(), seg = p => p.split('/').filter(Boolean);
  const read = (t, p) => seg(p).reduce((o, k) => (o && typeof o === 'object') ? o[k] : undefined, t) ?? null;
  let tree = {}, ver = -1;
  const fire = () => subs.forEach(s => { const v = JSON.stringify(read(tree, s.p)); if (v !== s.last) { s.last = v; s.cb(JSON.parse(v)); } });
  const pull = async () => { try { const r = await (await fetch('/__db?v=' + ver)).json(); if (r.v !== ver) { ver = r.v; tree = r.t || {}; fire(); } } catch (e) { } };
  setInterval(pull, 150); pull();
  const send = async ops => { const r = await (await fetch('/__db', { method: 'POST', body: JSON.stringify(ops) })).json(); ver = r.v; tree = r.t || {}; fire(); };
  let uid = sessionStorage.getItem('fakeuid'); if (!uid) { uid = 'u' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem('fakeuid', uid); }
  let user = sessionStorage.getItem('fakeTeacher') ? { uid: 'teacher', email: TEACHER_EMAIL, isAnonymous: false } : null;
  const authCbs = new Set(), dis = new Set();
  addEventListener('pagehide', () => { if (dis.size) navigator.sendBeacon('/__db', JSON.stringify([...dis].map(p => [p, null]))); });
  return {
    kind: 'fake',
    onAuth: cb => { authCbs.add(cb); setTimeout(() => cb(user)); return () => authCbs.delete(cb); },
    anon: async () => { if (!user) user = { uid, isAnonymous: true }; return user.uid; },
    teacherSignIn: async () => { sessionStorage.setItem('fakeTeacher', 1); user = { uid: 'teacher', email: TEACHER_EMAIL, isAnonymous: false }; authCbs.forEach(c => c(user)); return user; },
    signOut: async () => { sessionStorage.removeItem('fakeTeacher'); user = null; authCbs.forEach(c => c(null)); },
    now: () => Date.now(),
    get: async p => { await pull(); return read(tree, p); },
    set: (p, v) => send([[p, v ?? null]]),
    update: (p, v) => send(Object.entries(v).map(([k, x]) => [p + '/' + k, x ?? null])),
    remove: p => send([[p, null]]),
    push: (p, v) => send([[p + '/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), v]]),
    on: (p, cb) => { const s = { p, cb, last: undefined }; subs.add(s); setTimeout(fire); return () => subs.delete(s); },
    onConnected: cb => { setTimeout(() => cb(true)); return () => { }; },
    removeOnDisconnect: async p => dis.add(p),
    cancelOnDisconnect: async p => dis.delete(p)
  };
}

/* ===== 背景音樂（Jingle Bells、We Wish You a Merry Christmas，兩首都是公共領域，用瀏覽器合成） ===== */
const P_ = s => s.split(',').map(x => x.trim().split(' '));
const WV = 'G4 1,G4 .5,A4 .5,G4 .5,F#4 .5,E4 1,E4 1,E4 1,A4 1,A4 .5,B4 .5,A4 .5,G4 .5,F#4 1,D4 1,D4 1,B4 1,B4 .5,C5 .5,B4 .5,A4 .5,G4 1,E4 1,D4 .5,D4 .5,E4 1,A4 1,F#4 1';
const WR = 'G4 1,G4 1,G4 1,F#4 2,F#4 1,G4 1,F#4 1,E4 1,D4 2,A4 1,B4 1,A4 1,G4 1,D5 1,D4 1,D4 .5,D4 .5,E4 1,A4 1,F#4 1';
const SONGS = [
  { name: 'Jingle Bells', beat: .36, bar: 4, pick: 0, hits: [0, 2], hold: 1.6, ticks: [1, 3],
    mel: P_('E5 1,E5 1,E5 2,E5 1,E5 1,E5 2,E5 1,G5 1,C5 1.5,D5 .5,E5 4,F5 1,F5 1,F5 1.5,F5 .5,F5 1,E5 1,E5 1,E5 .5,E5 .5,E5 1,D5 1,D5 1,E5 1,D5 2,G5 2,E5 1,E5 1,E5 2,E5 1,E5 1,E5 2,E5 1,G5 1,C5 1.5,D5 .5,E5 4,F5 1,F5 1,F5 1.5,F5 .5,F5 1,E5 1,E5 1,E5 .5,E5 .5,G5 1,G5 1,F5 1,D5 1,C5 4'),
    bass: 'C3 C3 C3 C3 F3 C3 D3 G2 C3 C3 C3 C3 F3 C3 G2 C3'.split(' ') },
  { name: 'We Wish You a Merry Christmas', beat: .42, bar: 3, pick: 1, hits: [0], hold: 2.5, ticks: [1, 2],
    mel: P_(`D4 1,${WV},G4 2,D4 1,${WR},G4 2,D4 1,${WV},G4 3`),
    bass: 'G2 C3 A2 D3 B2 E3 C3 G2 G2 D3 E3 D3 G2 B2 C3 G2 G2 C3 A2 D3 B2 E3 C3 G2'.split(' ') }];
const hz = n => { const m = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[n[0]] + (n[1] === '#' ? 1 : 0) + 12 * (+n.slice(-1) + 1); return 440 * 2 ** ((m - 69) / 12); };
let bgm = null, songI = 0;
function note(f, t, d, type, vol) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + Math.max(d * .95, .15)); o.connect(g).connect(bgm.g); o.start(t); o.stop(t + d + .05); }
function playSong(t0) {
  const S = SONGS[songI], B = S.beat; let t = t0;
  S.mel.forEach(([n, b]) => { const d = b * B; note(hz(n) * (S.bar === 3 ? 2 : 1), t, d, 'triangle', .22); note(hz(n) * (S.bar === 3 ? 4 : 2), t, Math.min(d, .4), 'sine', .05); t += d; });
  S.bass.forEach((n, i) => { const s = t0 + (S.pick + i * S.bar) * B; S.hits.forEach(k => note(hz(n), s + k * B, B * S.hold, 'sine', .18)); S.ticks.forEach(k => note(2600, s + k * B, .08, 'square', .015)); });
  bgm.timer = setTimeout(() => { if (!bgm) return; songI = (songI + 1) % SONGS.length; playSong(t + B * 2); }, (t - ac.currentTime - .5) * 1000);
}
/** 開或關背景音樂（要在按鈕的點擊裡呼叫，瀏覽器才允許出聲）；回傳目前是否開著 */
export function setMusic(on) {
  if (bgm) { clearTimeout(bgm.timer); const g = bgm.g; try { g.gain.setTargetAtTime(0, ac.currentTime, .1); } catch (e) { } setTimeout(() => g.disconnect(), 400); bgm = null; }
  if (on) { try { ac = ac || new AudioContext(); ac.resume(); bgm = { g: ac.createGain() }; bgm.g.gain.value = .45; bgm.g.connect(ac.destination); playSong(ac.currentTime + .1); } catch (e) { bgm = null; } }
  return !!bgm;
}
export const musicOn = () => !!bgm;
