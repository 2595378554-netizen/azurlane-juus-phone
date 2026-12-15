const esc = val => String(val).replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn = (label,act,v='',cls='',disabled=false) =>
  `<button data-act="${act}" data-v="${esc(v)}" class="${cls}" ${disabled?'disabled':''}>${esc(label)}</button>`;
const box = txt => '<div class="box">'+txt+'</div>';
const hint = txt => '<div class="hint">'+esc(txt)+'</div>';
const row = (...items) => '<div class="row">'+items.join('')+'</div>';
const strip = items => '<div class="strip">'+items.join('')+'</div>';
const moneyText = cost => Object.entries(cost).map(([k,v])=>MONEY[k]+v).join(' · ');
const options = (list,selected) => list.map(v=>`<option ${v===selected?'selected':''}>${esc(v)}</option>`).join('');
const select = (id,list,selected,multi=false) =>
  `<select aria-label="${id}" id="${id}" ${multi?'multiple':''}>${options(list,selected)}</select>`;
const input = (id,label,value='',type='text') =>
  `<input id="${id}" aria-label="${label}" type="${type}" placeholder="${label}" value="${esc(value)}">`;
const initUI = () => ({tab:0,sub:0,farm:0,region:0,ship:'',skin:0,thread:'',q:'',fac:'全部阵营',hull:'全部舰种',vow:'全部关系'});
let ui = initUI(), modelList = [];
const tabs = [['💬','JUUS'],['⚓','船坞'],['🗺️','地图'],['🌱','基建'],['⚔️','出击']];
const segments = (list,act,current) => strip(list.map((title,i)=>btn(title,act,i,i===current?'on':'')));
const artIndex = {portraits:new Set(DATA.art.portraits),avatars:new Set(DATA.art.avatars)};
// 离线图只解码一次。通讯录反复筛选时 HTML 使用短地址，不再重复解析大段 Base64。
const localURLs = new Map();
const IMG_CDNS = [
  k => 'https://cdn.jsdelivr.net/gh/'+DATA.repo+'@main/'+encodeURI(k)+'.webp',
  k => 'https://fastly.jsdelivr.net/gh/'+DATA.repo+'@main/'+encodeURI(k)+'.webp',
  k => 'https://testingcf.jsdelivr.net/gh/'+DATA.repo+'@main/'+encodeURI(k)+'.webp',
  k => 'https://gcore.jsdelivr.net/gh/'+DATA.repo+'@main/'+encodeURI(k)+'.webp',
  k => 'https://raw.githubusercontent.com/'+DATA.repo+'/main/'+encodeURI(k)+'.webp'
];
let activeCdn = 0;
function artURL(key, cdnIdx=activeCdn) {
  if (!LOCAL_ART) return IMG_CDNS[cdnIdx % IMG_CDNS.length](key);
  if (!P.URL?.createObjectURL) return LOCAL_ART[key];
  if (!localURLs.has(key)) {
    const raw = atob(LOCAL_ART[key].split(',')[1]);
    const bytes = new Uint8Array(raw.length);
    for (let i=0; i<raw.length; i++) bytes[i]=raw.charCodeAt(i);
    localURLs.set(key, P.URL.createObjectURL(new Blob([bytes],{type:'image/webp'})));
  }
  return localURLs.get(key);
}
function artPaths(n,i) {
  const skin = ships[n].skins[i];
  const paths = unique(['portraits/'+skin.stem,'portraits/'+n,'avatars/'+n]);
  return paths.filter(p => {
    const [kind,stem] = p.split('/');
    return artIndex[kind].has(stem);
  });
}
function art(n,i,large=false) {
  const m = ships[n], g = s.people[n], paths = artPaths(n,i);
  const picture = paths.length ? `<img loading="lazy" alt="" src="${esc(artURL(paths[0]))}" data-ship="${n}" data-skin="${i}" data-step="0" data-cdn="${activeCdn}" data-tries="0">` : '';
  const crest = large ? `<span class="crest"><i>⚓</i>${n}<small>${m.faction} ／ ${m.hull}</small></span>` : n[0];
  const stamp = large ? `<span class="stamp">${g.oath?'💍 ':''}${m.faction} · ${m.hull} / S${i}</span>` : '';
  return `<span class="art ${large?'portrait':'avatar'} ${g.oath?'ring':''}" style="--t:${tint(n)}">${crest}${picture}${stamp}</span>`;
}
function person(n,dock) {
  const m = ships[n], g = s.people[n], last = s.chats[n]?.at(-1);
  const desc = !dock && last ? clip(last.text,21) : m.faction+' · '+m.hull+' · '+(g.arrived?'Lv.'+g.lv+' '+affection(g):'待降临');
  return `<button class="person" data-act="${dock?'ship':'thread'}" data-v="${n}">${art(n,g.skin)}<span>${n} ${g.oath?'💍':''}<small>${esc(desc)}</small></span><i>›</i></button>`;
}
function directory(dock) {
  const matches = names.filter(n => {
    const m = ships[n], g = s.people[n];
    return n.toLowerCase().includes(ui.q.toLowerCase()) && (ui.fac==='全部阵营' || m.faction===ui.fac) &&
      (!dock || ((ui.hull==='全部舰种' || ui.hull===m.hull) && (ui.vow==='全部关系' || (ui.vow==='已誓约')===g.oath)));
  });
  const list = dock ? matches : matches.filter(active), waiting = matches.filter(n=>!active(n));
  return row(input('search','搜索舰名',ui.q),select('fac',['全部阵营',...Object.keys(factions)],ui.fac)) +
    (dock?row(select('hull',['全部舰种',...unique(names.map(n=>ships[n].hull))],ui.hull),
      select('vow',['全部关系','已誓约','未誓约'],ui.vow)):'') +
    hint((dock?'造型档案 · 675 套':'已接通')+' ／ '+list.length+' 人') +
    '<div class="list">'+list.map(n=>person(n,dock)).join('')+'</div>'+
    (dock || !waiting.length?'':`<details><summary>📡 跨维信号未接通 · ${waiting.length}</summary>${waiting.join('、')}</details>`);
}
function wardrobe() {
  const n = ui.ship, i = ui.skin, g = s.people[n], m = ships[n], skin = m.skins[i], open = owned(n,i);
  const chips = m.skins.map((k,j)=>btn((owned(n,j)?'':'🔒')+'S'+j+' '+k.title,'skin',j,i===j?'on':''));
  const action = open ? btn(g.skin===i?'✓ 当前穿搭':'设为当前穿搭','wear',i,'primary',g.skin===i || !g.arrived) :
    skin.oath ? btn('💍 誓约后解锁','none','','',true) : btn('解锁 · 券 '+s.bag.ticket+' 张','unlock',i,'',!g.arrived || !s.bag.ticket);
  return btn('‹ 船坞','back')+' <b>'+n+'</b>'+art(n,i,true)+strip(chips)+
    '<h3>'+esc(skin.title)+'</h3>'+hint(skin.look)+row(action,btn('🎨 复制生图 Tag','copy',i))+
    (!g.arrived?box('📡 跨维信号未接通 · 可在地图定向呼唤'):
    box(`<h3>Lv.${g.lv} / ${ceiling(g)} · ${levelStage(g)}　${g.oath?'💍 已誓约':'未誓约'}</h3>
    <p>经验 ${g.xp}/100　心情 ${g.mood}　好感 ${g.fav} · ${affection(g)}</p>`+
    row(btn('🎁 '+m.faction+'礼物 ×'+(s.bag.gifts[m.faction]||0),'gift','','',g.fav>=100 || !s.bag.gifts[m.faction]),
        btn('💬 私聊','thread',n))+
    (g.cap<125 ? btn('心智突破 · 🪙800 💠30','awaken','','wide',g.lv!==g.cap) : '')+
    (g.oath ? hint('誓约上限 Lv.130 · 专属婚纱已开放') :
      btn('💍 缔结神圣誓约 · 戒指 ×'+s.bag.ring,'oath','','gold wide',g.fav!==100 || !s.bag.ring)+hint('好感 100 且持戒可宣誓，解锁 Lv.130'))));
}
function apiForm() {
  return box('<h3>独立副 API</h3>'+hint('地址请包含版本路径。只在当前会话使用密钥，不会写入聊天或卡片。')+
    input('url','https://example.org/v1',connection.url)+input('key','API Key',connection.key,'password')+
    input('model','模型 ID',connection.model)+(modelList.length?select('models',['选择模型',...modelList]):'')+
    row(btn('拉取模型','models'),btn('测试连接','test'))+
    `<label><input id="auto" type="checkbox" ${s.auto?'checked':''}> 每隔 N 楼自动刷新动态</label>`+
    input('every','楼层间隔',s.every,'number')+btn('保存设置','settings','','wide primary'));
}
function threadPage() {
  const t = thread(ui.thread);
  const msgs = (s.chats[ui.thread] || []).map(m=>`<div class="bubble ${m.author==='我'?'mine':''}"><small>${esc(m.author)} · ${esc(m.time)}</small>\n${esc(m.text)}</div>`).join('');
  return btn('‹ 返回','back')+' <b>'+esc(t.title)+'</b>'+
    (t.private?art(ui.thread,s.people[ui.thread].skin):strip(t.members.map(n=>btn('@'+n,'mention',n))))+
    (msgs || hint('还没有消息，打个招呼吧。'))+input('msg','输入消息')+btn('发送','send','','primary wide');
}
function timeline() {
  return input('draft','分享此刻…')+row(btn('发布动态','post','','primary'),btn('刷新动态','moments'))+
    s.posts.map(p=>box(`<div class="line">${p.author==='我'?'':art(p.author,s.people[p.author].skin)}<b>${p.author}</b><small>${esc(p.time)}</small></div>
    <p>${esc(p.text)}</p>`+p.comments.map(c=>`<div class="comments">${esc(c.author)} · ${esc(c.text)}</div>`).join('')+
      input('reply'+p.id,'写评论')+row(btn(p.liked?'♥ 已点赞':'♡ 点赞','like',p.id),btn('评论','comment',p.id)))).join('');
}
function groupPage() {
  return '<details><summary>＋ 创建群聊</summary>'+input('group','群名')+select('members',contacts(),null,true)+
    btn('创建并进入','create','','wide')+'</details><div class="list">'+
    groups().filter(g=>g.members.length).map(g=>btn(g.title+' · '+g.members.length+' 人','thread',g.id,'person')).join('')+'</div>';
}
function socialPage() {
  if (ui.thread) return threadPage();
  return segments(['私聊','群聊','啾啾动态','设置'],'sub',ui.sub)+[()=>directory(false),groupPage,timeline,apiForm][ui.sub]();
}
function mapPage() {
  const zones = regions(), zone = zones[ui.region], b = s.beacon;
  const people = zone.residents.map(n=>btn(n+' · 找她聊聊','visit',n,'wide')).join('');
  const waiting = names.filter(n=>!active(n));
  const signal = modern() && waiting.length ? box('<h3>⚡ 跨维魔方信标波动点</h3>'+
    (b?`<p style="color:${tint(b.name)}">${zones[b.region].title} · ${ships[b.name].faction} ／ ${ships[b.name].hull} · ${b.name}</p>`+
      btn('出门接引','welcome','','wide gold'):hint('暂无信号'))+
    hint('下次刷新 · '+Math.max(0,s.calledAt+beaconPeriod()-s.turn)+' 楼后')+
    select('target',waiting)+row(btn('定向呼唤 💠30','call'),btn('共鸣刷新 ×'+s.charge,'pulse','','',!s.charge))):'';
  return chart(zones,ui.region)+box('<h3>'+zone.title+'</h3>'+hint(people?zone.activity:'目前无人驻留')+
    people+btn('前往此处','visit','','wide primary'))+signal;
}
