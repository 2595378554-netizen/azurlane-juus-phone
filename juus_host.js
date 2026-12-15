const chat = {type:'chat'};
const vars = () => getVariables(chat);
const clone = value => JSON.parse(JSON.stringify(value));
let stopped = false, beforeLast, lastFloor, noticeTimer;
P.__AZ_JUUS?.stop();
const host = D.createElement('div');
host.id = 'az-juus-root';
const root = host.attachShadow({mode:'open'});
root.innerHTML = SHELL;
D.body.appendChild(host);
const $ = selector => root.querySelector(selector);
const val = id => $('#'+id).value.trim();
const selected = id => Array.from($('#'+id).selectedOptions,o=>o.value);
const main = $('main'), phone = $('#phone'), orb = $('#orb');
function save() {
  if (!s || stopped) return;
  replaceVariables({...vars(),az_juus:clone(s),az_worldline:s.line,az_status_text:status()},chat);
}
function notice(msg) {
  const area = $('aside');
  area.textContent = msg;
  area.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(()=>area.hidden=true,3200);
}
function draw(reset=false) {
  if (phone.hidden) return;
  const scroll = reset ? 0 : main.scrollTop;
  $('#sky').textContent = s ? s.time+' · '+s.weather : '等待世界线';
  $('#funds').innerHTML = Object.entries(MONEY).map(([k,title])=>`<span>${title}<b>${s?s.funds[k]:'—'}</b></span>`).join('');
  $('nav').innerHTML = tabs.map(([icon,title],i)=>`<button data-act="tab" data-v="${i}" class="${i===ui.tab?'on':''}"><b>${icon}</b>${title}${s && i===3 && ready()?' 🔴':''}</button>`).join('');
  if (!s) { main.innerHTML = box('请先从首楼选择世界线，或滑到一篇文字开场白。'); return; }
  const titles = ['啾啾通讯','舰娘档案',modern()?'都市生活圈':'港区海图',modern()?'居所与产业':'港区建设',modern()?'跨维裂隙':'舰队出击'];
  main.innerHTML = `<div class="kicker">${s.line} ／ 第 ${s.turn} 回合</div><h2>${titles[ui.tab]}</h2>`+
    [socialPage,()=>ui.ship?wardrobe():directory(true),mapPage,farmPage,fleetPage][ui.tab]();
  main.scrollTop = ui.thread ? main.scrollHeight : scroll;
  if (ui.ship) $('.strip .on')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function open() { phone.hidden = true; sync(); orb.hidden = true; phone.hidden = false; draw(); }
function close() { phone.hidden = true; orb.hidden = false; }
function reset() {
  s = beforeLast = lastFloor = undefined;
  pendingPrompt = recentBody = '';
  ui = initUI();
}
function sync() {
  if (stopped) return;
  const last = getLastMessageId(), v = vars();
  const logs = last >= 0 ? getChatMessages('0-'+last) : [];
  const start = logs.findIndex(m => route.test(m.message));
  const opening = logs[start]?.message || '';
  if (start < 0 && logs[0]?.message==='{azur_start}') {
    reset();
    if (v.az_status_text) replaceVariables({...v,az_status_text:''},chat);
    draw(); return;
  }
  const line = route.exec(opening)?.[1] || v.az_worldline || v.az_juus?.line;
  if (![PORT,PEACE,CITY].includes(line)) { reset(); draw(); return; }
  const scene = opening ? mentioned(opening) : v.az_juus?.scene || [];
  const key = line+'#'+scene.join(',');
  if (!s || line!==s.line || (opening && s.origin!==key)) {
    reset();
    const saved = v.az_juus;
    if (saved?.line===line && (!opening || saved.origin===key)) s = clone(saved);
    else {
      s = initial(line,scene);
      s.origin = key;
      if (modern()) refreshBeacon();
    }
  }
  const replies = logs.slice(start+1).filter(m => m.role==='assistant' && m.message.trim() && m.message!=='{azur_start}');
  recentBody = logs.slice(-8).map(m=>m.message.replace(/<状态更新>[\s\S]*?<\/状态更新>/g,'')).join('\n');
  // 近期重抽、编辑及删除可回滚至本楼之前。手动操作后保留已确认的手机交易。
  if (beforeLast && (replies.length<s.turn || replies[s.turn-1]?.message!==lastFloor)) {
    s = beforeLast;
    beforeLast = lastFloor = undefined;
  }
  const old = s.turn;
  let refresh = false;
  for (let i=s.turn; i<replies.length; i++) {
    const body = replies[i].message;
    if (i===replies.length-1) { beforeLast = clone(s); lastFloor = body; }
    tick();
    if (modern() && !contacts().length) {
      s.scene = mentioned(body.split('<状态更新>')[0]).slice(0,1);
      s.scene.forEach(arrive);
    }
    parseDelta(body);
    if (s.auto && s.turn%s.every===0) refresh = true;
  }
  if (!v.az_juus || v.az_juus.origin!==s.origin || old!==s.turn || v.az_juus.turn!==s.turn || v.az_status_text!==status()) save();
  if (!root.activeElement?.matches('input,textarea,select')) draw();
  if (refresh) {
    const current = s;
    moments().then(()=>{
      if (s===current && !stopped) { save(); if (!root.activeElement?.matches('input,textarea,select')) draw(); }
    }).catch(e=>{ console.warn('JUUS 动态刷新失败',e); if (s===current) notice(e.message); });
  }
}
async function sendStory() {
  const text = pendingPrompt;
  pendingPrompt = '';
  close();
  await triggerSlash('/send '+text);
  await triggerSlash('/trigger');
}
function apiFields() {
  connection.url = val('url');
  connection.key = val('key');
  connection.model = val('model');
}
async function copyTags(tags) {
  if (P.navigator.clipboard) await P.navigator.clipboard.writeText(tags);
  else {
    const field=D.createElement('textarea');
    field.value=tags; main.appendChild(field); field.select();
    check(D.execCommand('copy'),'浏览器未允许复制，已选中可手动复制的 Tag');
    field.remove();
  }
  return '已复制当前造型 Tag';
}
const actions = {
  tab(i){ ui = {...initUI(),tab:+i}; },
  sub(i){ ui.sub = +i; },
  farm(i){ ui.farm = +i; },
  region(i){ ui.region = +i; },
  back(){ ui.ship = ui.thread = ''; },
  ship(n){ ui.ship=n; ui.skin=s.people[n].skin; },
  skin(i){ ui.skin=+i; },
  copy(i){ return copyTags(ships[ui.ship].skins[i].tags); },
  unlock(i){ unlock(ui.ship,+i); },
  wear(i){ wear(ui.ship,+i); return '已设为当前穿搭'; },
  gift(){ gift(ui.ship); },
  awaken(){ awaken(ui.ship); },
  oath(){ swear(ui.ship); },
  visit(n){ visit(ui.region,n); },
  welcome,
  call(){ refreshBeacon(val('target')); ui.region=s.beacon.region; },
  pulse(){ refreshBeacon('',true); ui.region=s.beacon.region; },
  upgrade(i){ upgrade(+i); },
  buy(id){ buy(id,val('giftFac')); return '已放入背包'; },
  bed(){ rest(val('tenant')); },
  rest,
  feed(i){ serve(+i); },
  job(n){ dispatch(selected('crew'),+n); },
  collect(i){ return collect(+i); },
  best,
  clear(){ formation([],[]); },
  leave(n){ formation(...s.fleet.map(list=>list.filter(x=>x!==n))); },
  join(i){ formation(...s.fleet.map((list,j)=>j===+i ? [...list,val('line'+i)] : list)); },
  sortie(){ sortie(); }, duel(){ sortie(true); },
  won(){ confirmDuel(true); }, lost(){ confirmDuel(false); },
  thread(id){ ui.tab=0; ui.ship=''; ui.thread=id; ui.sub=active(id)?0:1; },
  create(){ ui.thread=createGroup(val('group'),selected('members')); },
  send(){ const text=val('msg'); $('#msg').value=''; return message(ui.thread,text); },
  post(){ post('我',val('draft')); },
  moments,
  like(id){ like(+id); },
  comment(id){ return discuss(+id,val('reply'+id)); },
  async models(){ apiFields(); modelList=await request(true); return '已拉取 '+modelList.length+' 个模型'; },
  async test(){ apiFields(); await testApi(); return '连接成功'; },
  settings(){
    const n = Number(val('every'));
    check(Number.isSafeInteger(n) && n>0,'N 必须为正整数');
    apiFields(); s.auto=$('#auto').checked; s.every=n;
    return '设置已保存';
  }
};
const navigation = ['tab','sub','farm','region','ship','skin','thread','back','copy','models','test'];
async function run(action,value='') {
  if (action==='close') { close(); return; }
  if (!s || stopped) return;
  if (action==='mention') { $('#msg').value+='@'+value+' '; $('#msg').focus(); return; }
  const current = s, local = navigation.includes(action);
  const result = actions[action](value);
  if (!local) {
    beforeLast = undefined;
    save();
  }
  if (pendingPrompt) await sendStory();
  const info = await result;
  if (s!==current || stopped) return;
  if (result instanceof Promise && !local) save();
  draw(['tab','sub','farm','ship','thread','back','create'].includes(action));
  if (info) notice(info);
}
root.addEventListener('click',async e=>{
  const target=e.target.closest('[data-act]');
  if (!target || target.disabled) return;
  const {act,v}=target.dataset;
  if (['send','test','models','moments','comment'].includes(act)) target.disabled=true;
  try { await run(act,v); }
  catch (err) { notice(err.message); }
  finally { if (target.disabled) target.disabled=false; }
});
root.addEventListener('input',e=>{
  if (e.target.id!=='search' || e.isComposing) return;
  ui.q=e.target.value;
  const pos=e.target.selectionStart;
  draw(true);
  $('#search').focus();
  $('#search').setSelectionRange(pos,pos);
});
root.addEventListener('change',e=>{
  const {id,value}=e.target;
  if (id==='models' && e.target.selectedIndex>0) $('#model').value=value;
  if (['fac','hull','vow'].includes(id)) { ui[id]=value; draw(true); }
});
root.addEventListener('keydown',e=>{
  e.stopPropagation();
  if (e.key==='Escape') close();
  if (e.key==='Enter' && e.target.id==='msg' && !e.isComposing) $('[data-act="send"]').click();
  if (e.key==='Enter' && e.target.matches('g[data-act]')) run('region',e.target.dataset.v);
});
root.addEventListener('load',e=>{
  if (e.target.tagName==='IMG' && !LOCAL_ART && e.target.dataset.cdn) activeCdn=+e.target.dataset.cdn;
},true);
root.addEventListener('error',e=>{
  if (e.target.tagName!=='IMG') return;
  const meta=e.target.dataset, list=artPaths(meta.ship,+meta.skin);
  if (!LOCAL_ART) {
    const tries=(+meta.tries||0)+1;
    if (tries < IMG_CDNS.length) {
      meta.tries=tries;
      meta.cdn=(+meta.cdn+1)%IMG_CDNS.length;
      e.target.src=artURL(list[+meta.step],+meta.cdn);
      return;
    }
    meta.tries=0;
  }
  const next=list[++meta.step];
  if (!next) e.target.remove();
  else { meta.cdn=activeCdn; e.target.src=artURL(next,activeCdn); }
},true);
let drag, moved=false;
orb.addEventListener('pointerdown',e=>{
  drag={y:e.clientY,top:orb.getBoundingClientRect().top};
  moved=false; orb.setPointerCapture(e.pointerId);
});
orb.addEventListener('pointermove',e=>{
  if (!drag) return;
  const dy=e.clientY-drag.y;
  if (Math.abs(dy)>4) moved=true;
  if (moved) orb.style.top=clamp(drag.top+dy,5,P.innerHeight-64)+'px';
});
orb.addEventListener('lostpointercapture',()=>drag=null);
orb.addEventListener('click',()=>{ if (!moved) open(); moved=false; });
const subscriptions=[];
function listen(event,fn) {
  if (event) subscriptions.push(eventOn(event,fn));
}
function stop() {
  stopped=true;
  clearTimeout(noticeTimer);
  subscriptions.forEach(sub=>sub?.stop?.());
  localURLs.forEach(url=>P.URL.revokeObjectURL(url));
  localURLs.clear();
  host.remove();
  if (P.__AZ_JUUS?.stop===stop) delete P.__AZ_JUUS;
}
P.__AZ_JUUS = {open,close,stop};
window.addEventListener('pagehide',stop,{once:true});
for (const e of ['MESSAGE_SENT','MESSAGE_RECEIVED','MESSAGE_SWIPED','MESSAGE_EDITED','MESSAGE_DELETED',
  'GENERATION_STARTED','GENERATION_AFTER_COMMANDS','GENERATION_ENDED']) listen(tavern_events[e],sync);
listen(tavern_events.CHAT_CHANGED,()=>{ reset(); close(); sync(); });
if (typeof getButtonEvent==='function') listen(getButtonEvent('⚓ JUUS'),open);
sync();
