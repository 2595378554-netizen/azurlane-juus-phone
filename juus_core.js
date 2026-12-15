// 数据表只读。每个聊天独立保存状态，阶段、产量、群成员及 D0 全部即时派生。
const {ships, factions} = DATA, names = Object.keys(ships);
const PORT = '初临港区', PEACE = '五年后日谈', CITY = '现实反穿';
const route = /【世界线[：:](初临港区|五年后日谈|现实反穿)】/;
const P = window.parent, D = P.document;
const unique = list => [...new Set(list)];
const clip = (text, n) => text.length <= n ? text : text.slice(0, n-1) + '…';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let random = Math.random;
const pick = list => list[Math.floor(random() * list.length)];
const known = n => Object.hasOwn(ships, n);
const splitNames = str => unique(str.split(/[，、,｜|／/；; \n]+/).filter(known));
const matchers = names.map(n => [n, new RegExp(ships[n].match || n, 'u')]);
const check = (ok, why) => { if (!ok) throw Error(why); };
let s, recentBody = '', pendingPrompt = '';
const modern = () => s.line === CITY;
const active = n => known(n) && s.people[n].arrived;
const contacts = () => names.filter(active);
const levelStage = g => g.lv >= 130 ? '心智圆满' : g.lv >= 120 ? '极限觉醒' :
  g.lv >= 110 ? '深度觉醒' : g.lv >= 100 ? '心智觉醒' : g.lv >= 90 ? '精锐' : '熟练';
const affection = g => g.fav === 100 ? '爱' : g.fav >= 80 ? '喜欢' : g.fav >= 60 ? '友好' : '相识';
const limit = g => g.oath ? 130 : 125;
const ceiling = g => g.cap === 125 ? limit(g) : g.cap;
function member(n) {
  check(active(n), '跨维信号未接通');
  return s.people[n];
}
function mentioned(text) {
  const explicit = text.match(/首发登场舰娘为[：:]([^（。\n]+)/) ||
    text.match(/\[港区开局｜[^｜]+｜([^｜]+)/);
  if (explicit) return splitNames(explicit[1]).slice(0, 3);
  return matchers.map(([n, re]) => [n, text.search(re)]).filter(([, i]) => i >= 0)
    .sort((a,b) => a[1] - b[1]).slice(0, 3).map(([n]) => n);
}
function initial(line, scene) {
  const end = line === PEACE, city = line === CITY;
  const people = Object.fromEntries(names.map((n,i) => [n, {
    arrived: !city || scene.includes(n), lv:end ? 130 : 75 + (i*7+5)%16, xp:0,
    cap:end ? 125 : 100, fav:end ? 100 : 65 + (i*11+9)%21, mood:100,
    oath:end, skin:0, unlocked:[0]
  }]));
  return {
    line, people, scene, turn:0, time:city ? '21:30' : end ? '14:00' : '09:00',
    weather:city ? '秋雨' : '晴', place:city ? '温馨单身公寓' : end ? '指挥官大楼顶层' : '指挥室',
    event:'', funds:{gold:6000, oil:600, mind:120, gems:300},
    buildings:Array(4).fill(end ? 5 : 1), beds:[], buff:null, jobs:[],
    bag:{ring:0, ticket:0, gifts:{}}, beacon:null, charge:0, calledAt:0,
    fleet:[[],[]], chapter:1, node:1, report:'', chats:{}, custom:[], posts:[], notes:[], seq:0,
    unread:0
  };
}
function pay(cost) {
  const keys = Object.keys(cost);
  for (const k of keys) check(s.funds[k] >= cost[k], MONEY[k] + '不足');
  keys.forEach(k => s.funds[k] -= cost[k]);
}
function xp(n, amount) {
  const g = member(n);
  g.xp += amount;
  while (g.lv < ceiling(g) && g.xp >= 100) { g.lv++; g.xp -= 100; }
  if (g.lv === ceiling(g)) g.xp = 0;
}
function awaken(n) {
  const g = member(n);
  check(g.lv === g.cap && g.cap < 125, '到达 100、110、120 级时可突破');
  pay({gold:800, mind:30});
  g.cap = g.cap === 120 ? 125 : g.cap + 10;
}
function gift(n) {
  const g = member(n), f = ships[n].faction;
  check(g.fav < 100 && s.bag.gifts[f] > 0, '需要对应阵营礼物，且好感未满');
  s.bag.gifts[f]--;
  g.fav = Math.min(100, g.fav + 8);
}
function owned(n,i) {
  const g = s.people[n];
  return ships[n].skins[i].oath ? g.oath : s.line === PEACE || g.unlocked.includes(i);
}
function unlock(n,i) {
  const g = member(n);
  check(!ships[n].skins[i].oath && !owned(n,i) && s.bag.ticket, '需要换装券，誓约造型仅限誓约后解锁');
  s.bag.ticket--; g.unlocked.push(i);
}
function wear(n,i) {
  check(owned(n,i), '该造型尚未解锁');
  member(n).skin = i;
  if (s.scene.includes(n)) s.scene = unique([n, ...s.scene]);
}
function anchor(event, body, question) {
  s.event = event;
  pendingPrompt = `${body}（${question}？）`.replace(/\|/g,'｜');
}
function swear(n, story=false) {
  const g = member(n);
  if (story && g.oath) return;
  check(!g.oath && g.fav === 100 && s.bag.ring > 0, '需好感 100 与一枚誓约之戒');
  s.bag.ring--; g.oath = true;
  celebrate(n, n + '与指挥官缔结了誓约');
  if (story) return;
  s.place = modern() ? '海滨婚礼堂' : '誓约礼堂';
  s.scene = [n];
  anchor('誓约仪式 · ' + n, `【神圣誓约｜${s.place}】我在${n}面前打开戒盒，向她求婚，邀她一同宣誓。`,
    '她会怎样回应，又想把怎样的约定留在这一刻');
}
function arrive(n) {
  if (!modern() || active(n)) return;
  s.people[n].arrived = true;
  if (s.beacon?.name === n) { s.beacon = null; s.calledAt = s.turn; }
  celebrate(n, n + '已来到这座城市，今天一起回家');
}
function parseDelta(text) {
  const block = text.match(/<状态更新>([^<>]*)<\/状态更新>\s*$/);
  if (!block) return;
  const rows = block[1].trim().split(/\r?\n/).map(l => l.trim().match(/^([^：:]+)[：:]\s*(.+)$/))
    .filter(Boolean).map(m => [m[1].trim(),m[2].trim()]);
  const list = key => unique(rows.filter(([k]) => k === key).flatMap(([,v]) => splitNames(v)));
  const arrivals = list('降临');
  arrivals.forEach(arrive);
  const changes = Object.fromEntries(rows);
  if (changes.同场) s.scene = list('同场').filter(active).slice(0,6);
  else if (modern() && arrivals.length) s.scene = unique([...arrivals,...s.scene]).slice(0,6);
  for (const [k,field,size] of [['时间','time',24],['地点','place',24],['天气','weather',8]]) {
    if (changes[k]) s[field] = clip(changes[k].replace(/[{}]/g,''),size);
  }
  const resonance = list('本源共鸣'), vows = list('誓约');
  for (const n of s.scene) {
    const g = member(n), d = changes[n] || '';
    const m = d.match(/好感\s*([+＋\-−])\s*(\d+)/);
    if (m) g.fav = clamp(g.fav + (/[+＋]/.test(m[1]) ? 1 : -1)*Math.min(3, Number(m[2])),0,100);
    if (resonance.includes(n) || d.includes('本源共鸣')) { xp(n,240); if (modern()) s.charge++; }
    if ((vows.includes(n) || /已誓约|缔结誓约/.test(d)) && !g.oath && g.fav === 100 && s.bag.ring) swear(n,true);
  }
}
const contextFacts = {
  [PORT]: ['这里是太平洋联合港区，指挥官通过跨维召唤来到岛上，正以真身接掌指挥。','大洋深处仍受塞壬封锁，岛上的生活和外海警戒同时进行。','此前隔着屏幕积累的信赖延续到了港区，真正见面的共同记忆从这次召唤开始。','誓约以这条世界线实际交换戒指为准，未来的经历还没有发生。'],
  [PEACE]: ['太平洋人工岛港区已进入和平纪元，指挥官和舰娘在这里共同生活了五年。','塞壬主力已经平定，远洋任务以演习和巡航为主。','港区姐妹都已与指挥官交换戒指，她们熟悉彼此的起居与习惯。','日程由港区自行安排，例行事务已有蛮啾和指挥猫分担。'],
  [CITY]: ['这里是指挥官生活的现代城市，街坊邻居并不知道跨维来客的身份。','本源信标把两个世界短暂连在一起，记忆随人来到这里，新的共同生活从相遇算起。','只在信标里出现的名字还留在彼岸，不能参与这边的对话或日常。','现实中的誓约从双方在这里亲口立约开始，街上看不见舰装或公开的超凡力量。']
};
function status() {
  const small = s.scene.length<=2;
  const header = `【世界线：${s.line}】${s.time} · ${s.weather}｜${s.place}`;
  const anchorText = s.event || (s.duel ? s.duel.where + ' · 决战待定' : '');
  const event = anchorText ? '\n当前事件｜' + clip(anchorText,40) : '';
  const notes = s.notes.filter(x => s.turn-x.turn < 4 && !recentBody.includes(x.text))
    .slice(-3).map(x => x.label + ' ' + clip(x.text,24));
  const lines = s.scene.map(n => {
    const g = s.people[n], skin = ships[n].skins[g.skin];
    const title = skin.title, stage = levelStage(g);
    const vow = g.oath ? '已誓约' : '未誓约';
    const base = small
      ? `同场｜${n}［练度：${stage}／好感：${affection(g)}／${vow}］\n当前穿搭《${title}》：`
      : `${n}［${stage}／${affection(g)}／${vow}］${title}·`;
    return {base,look:skin.look};
  });
  const remaining = 450 - header.length - event.length - lines.reduce((a,l) => a+l.base.length+1,0);
  const newsLimit = Math.min(lines.length > 3 ? 42 : 90, remaining - lines.length*14 - 9);
  const news = notes.length && newsLimit >= 14 ? '\nJUUS 近讯｜' + clip(notes.reverse().join(' · '),newsLimit) : '';
  const room = remaining - news.length;
  const budget = Math.min(small ? 94 : 50, Math.floor(room / Math.max(lines.length,1)));
  let out = header + lines.map(l => '\n' + l.base + clip(l.look,budget)).join('') + event + news;
  if (!lines.length) out += '\n同场｜当前没有已确认在场的舰娘。远程消息来自别处，来访者需要先抵达此地。';
  const facts = [...contextFacts[s.line]];
  if (lines.length === 1) {
    const g = s.people[s.scene[0]];
    facts.unshift(g.oath
      ? '她与指挥官已经交换戒指，彼此知道这份约定。婚后的日常延续到眼下，穿搭以这一刻实际选定的造型为准。'
      : '她与指挥官尚未在这条世界线交换戒指。彼此熟悉的程度延续至此，礼堂的宣誓和婚纱仍是未来的可能。');
  }
  if (!lines.length) facts.push(
    '指挥官所在的位置与通讯对象所在的位置彼此独立。私聊内容只有收发双方知情，群消息只在所属的成员之间流通。',
    '这里还没有新的会面记录，上一幕离开的人仍在各自的去处。遇到新的来访者之后，服装和关系以相遇当时的记录为准。');
  for (const fact of facts) {
    if (out.length >= 250) break;
    out += '\n' + fact;
  }
  return clip(out,450);
}
