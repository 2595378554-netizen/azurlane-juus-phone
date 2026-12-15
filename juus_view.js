// 原生双色矢量图标，统一 24 单位画布。
const icons = {
  smile:['M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0','M8.5 9v1m7-1v1M8 14q4 5 8 0'],
  home:['M3 10 12 3l9 7v10H3Z','M9 20v-7h6v7'],
  social:['M3 4h18v13H9l-5 4v-4H3Z','M7 9h10M7 13h6'],
  dock:['M9 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0','M12 8v13M7 11h10M2 14q1 6 10 7 9-1 10-7M2 18v-4h4m12 0h4v4'],
  map:['M3 5 9 3l6 3 6-2v15l-6 2-6-3-6 2Z','M9 3v15M15 6v15'],
  port:['M12 21C5 21 2 17 2 11q12 0 10 10ZM12 15Q11 3 22 3q0 12-10 12Z','M12 21v-7l5-6M7 15l5 6'],
  store:['M4 10v11h16V10M2 10l3-7h14l3 7q-3 5-6 0-4 5-8 0-3 5-6 0Z','M9 21v-6h6v6'],
  beds:['M3 10h18v7H3Z','M3 20V5m18 15V9M5 10V6h6v4M3 15h18'],
  fleet:['M2 10 12 6l10 4-5 9H7ZM7 7V3h10v4','M12 6v10M2 21q3-2 5 0 3 2 5 0 3-2 5 0 2 2 5 0'],
  jobs:['M12 2a10 10 0 1 0 .01 0Z','m16 8-3 6-6 3 3-6Z'],
  settings:['M9 3h6l1 3 4 1 2 5-3 3 1 4-5 3-3-2-4 2-5-4 1-4-2-3 2-5 4 .2Z','M12 9a3 3 0 1 0 .01 0Z'],
  swap:['M3 7h17l-4-4m4 14H3l4 4','M20 7l-4 4M3 17l4-4'],
  sun:['M12 7a5 5 0 1 0 .01 0Z','M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1'],
  moon:['M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12Z','M17 3v6m-3-3h6'],
  gold:['M12 2a10 10 0 1 0 .01 0Z','M12 7l4 5-4 5-4-5Z'],
  oil:['M12 2C7 9 5 11 5 15a7 7 0 0 0 14 0c0-4-2-6-7-13Z','M9 14q0 3 3 4'],
  mind:['M12 2 3 7v10l9 5 9-5V7Z','M3 7l9 5 9-5M12 12v10'],
  gems:['M2 9l5-6h10l5 6-10 12Z','M2 9h20M12 3 8 9l4 12 4-12Z'],
  heart:['M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5Z','M15 7q2-2 4 1'],
  gift:['M4 10v11h16V10M2 6h20v5H2Z','M12 6v15M12 6C4 7 5-1 9 2l3 4 3-4c4-3 5 5-3 4'],
  ring:['M12 8a7 7 0 1 0 .1 0Z','M8 4l2-2h4l2 2-4 4Z'],
  ticket:['M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4Z','M15 6v2m0 3v2m0 3v2'],
  pin:['M12 22Q4 14 4 10a8 8 0 1 1 16 0q0 4-8 12Z','M12 7a3 3 0 1 0 .1 0Z'],
  search:['M10 3a7 7 0 1 0 .1 0Z','M15 15l6 6'],
  news:['M3 4h18v16H3Z','M7 9h10M7 13h10M7 16h4'],
  update:['M12 3a9 9 0 1 1-8.5 6','M4 3v6h6m2-1v8m-3-3 3 3 3-3'],
  connect:['M5 8h14v3a7 7 0 0 1-14 0Z','M8 3v5m8-5v5m-4 10v4']
};
function glyph(id) {
  const [body,detail]=icons[id];
  return `<svg class="ico i-${id}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${body}" fill="currentColor" fill-opacity=".16"/><path d="${detail}" stroke="var(--tone,currentColor)"/></svg>`;
}
const esc = val => String(val).replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button = (html,act,v='',cls='',disabled=false) =>
  `<button type="button" data-act="${act}" data-v="${esc(v)}" class="${cls}" ${disabled?'disabled':''}>${html}</button>`;
const btn = (label,...args)=>button(esc(label),...args);
const box = txt=>'<section class="box">'+txt+'</section>';
const hint = txt=>'<div class="hint">'+esc(txt)+'</div>';
const row = (...items)=>'<div class="row">'+items.join('')+'</div>';
const input = (id,label,value='',type='text') =>
  `<input id="${id}" type="${type}" aria-label="${label}" placeholder="${label}" autocomplete="off" value="${esc(value)}">`;
const search = (id,value)=>`<label class="search">${icon('search')}${input(id,'搜索舰名',value,'search')}</label>`;
const chips = (items,act,current)=>`<div class="chips" data-scroll="${act}">${items.map(x=>btn(x,act,x,x===current?'on':'')).join('')}</div>`;
const segments = (items,act,current)=>`<div class="segments">${items.map((x,i)=>btn(x,act,i,i===current?'on':'')).join('')}</div>`;
const initUI = ()=>({tab:'home',sub:0,farm:0,ship:'',skin:0,thread:'',q:'',fac:'全部阵营',hull:'全部舰种',
  vow:'全部关系',arrived:'全部信号',sheet:'',chosen:[],filter:'全部阵营',query:'',drafts:{},sticks:{},pack:'精选',stickerQuery:'',fold:{},backScroll:0});
let ui=initUI();
const tabs={home:'首页',social:'通讯',dock:'船坞',map:'地图',port:'港区'};
const factionList = ['全部阵营',...Object.keys(factions)];
const local = window.__JUUS_PREVIEW__ === true;
const assetRoutes=version=>['cdn','fastly','testingcf','gcore'].map(h=>`https://${h}.jsdelivr.net/gh/${DATA.repo}@${version}/`)
  .concat(`https://raw.githubusercontent.com/${DATA.repo}/${version}/`);
const routes=assetRoutes('main'), stickerRoutes=assetRoutes(DATA.stickers.tag);
const mirrorsFor=path=>path.startsWith('stickers/')?stickerRoutes:routes;
const goodMirror=new Map();
function urlFor(path,step=0) {
  if (local) return encodeURI(path);
  return mirrorsFor(path)[((goodMirror.get(path) || 0)+step)%routes.length]+encodeURI(path);
}
function picture(paths,cls='',lazy=true) {
  return `<img class="${cls}" data-files="${esc(paths.join('|'))}" data-step="0" data-index="0" src="${esc(urlFor(paths[0]))}" alt="" draggable="false" loading="${lazy?'lazy':'eager'}" decoding="async">`;
}
function imageError(img) {
  const meta=img.dataset;
  if (!meta.files) return;
  const list=meta.files.split('|');
  if (local || ++meta.step>=routes.length) { meta.step=0; meta.index++; }
  if (+meta.index>=list.length) {img.remove();return;}
  img.src=urlFor(list[meta.index],+meta.step);
}
function art(n,i=s.people[n].skin,kind='avatar') {
  const m=ships[n], g=s.people[n], stem=m.skins[i].stem;
  const avatar='avatars/'+n+'.webp';
  const files=kind==='avatar' && !i ? [avatar] :
    unique(['portraits/'+stem+'.webp','portraits/'+n+'.webp',avatar]);
  return `<span class="art ${kind} ${g.oath?'ring':''}" style="--t:${tint(n)}">
    <span class="crest">${kind==='avatar'?n[0]:icon('dock')+'<b>'+n+'</b><small>'+m.faction+'</small>'}</span>
    ${picture(files,'',kind!=='full')}</span>`;
}
const fundIconKey='az_juus_fund_icons';
let fundIcons=stored(fundIconKey,{});
function icon(id) {
  if(!Object.hasOwn(MONEY,id))return glyph(id);
  const src=fundIcons[id], path=DATA.art.funds[id];
  const localPic=typeof src==='string' && src.startsWith('data:image/png;base64,');
  const img=localPic?`<img class="custom-fund" src="${esc(src)}" alt="">`:path?picture([path],'',false):'';
  return `<span class="fund-icon fund-${id}" role="img" aria-label="${MONEY[id]}">${glyph(id)}${img}</span>`;
}
const amounts=(cost,withName=false)=>Object.entries(cost).map(([id,n])=>
  `<span class="fund-amount">${icon(id)}${withName?MONEY[id]:''}${n}</span>`).join(' ');
function wallet(big=false) {
  const items=Object.entries(s.funds).map(([id,v])=>
    `<span title="${MONEY[id]}">${icon(id)}${big?'<small>'+MONEY[id]+'</small>':''}<b>${v.toLocaleString('en-US')}</b></span>`).join('');
  return button(items,'funds','',big?'funds large':'funds');
}
function settingsPage() {
  const sections=[
    ['api','connect','副 API 与社交',apiForm],
    ['appearance','sun','外观',appearancePanel],
    ['update','update','系统更新',updatePanel]
  ];
  const nav=sections.map(([id,svg,label])=>button(icon(svg)+label,'panel',id,ui.panel===id?'on':'')).join('');
  const render=sections.find(([id])=>id===ui.panel)[3];
  return `<div class="settings-page"><div class="segments settings-nav">${nav}</div>${render()}</div>`;
}
function appearancePanel() {
  const cards=['light','dark'].map((mode,i)=>{
    const on=dark===!!i;
    return button(`<span class="theme-sky">${icon(i?'moon':'sun')}</span><span class="line">${i?'深海星辉':'海天蔚蓝'}<i>${on?'✓':''}</i></span>`,
      'theme',mode,'theme-card '+mode+(on?' on':''));
  });
  return box('<h3>主题</h3>'+row(...cards)+hint('主题在此浏览器保存，也可以点顶部的日月图标切换。'))+
    box('<h3>资源图标</h3>'+button('<span>'+Object.keys(MONEY).map(icon).join('')+'</span>更换图标 ›','funds','','line wide appearance-icons'));
}
function fundSettings() {
  return hint('点选图标更换 PNG 或 WebP。自选图片仅保存在当前浏览器，三条世界线共用。')+
    Object.entries(MONEY).map(([id,label])=>
      `<div class="line icon-row">${button(icon(id)+'<b>'+label+'</b>','chooseIcon',id,'icon-pick')}
      <input hidden type="file" id="fund-${id}" data-fund="${id}" accept="image/png,image/webp">
      ${fundIcons[id]?btn('恢复默认','clearIcon',id,'sm'):''}${btn('选择图片','chooseIcon',id,'sm')}</div>`).join('');
}
function storeFundIcon(id,src) {
  const next={...fundIcons};
  if(src)next[id]=src;
  else delete next[id];
  try{P.localStorage.setItem(fundIconKey,JSON.stringify(next));}
  catch {throw Error('浏览器未能保存图标，请检查本地存储空间');}
  fundIcons=next;
}
async function importFundIcon(id,file) {
  check(['image/png','image/webp'].includes(file.type),'请选择 PNG 或 WebP 图片');
  check(file.size<=4*1024*1024,'请选择 4 MB 以内的图标');
  const src=P.URL.createObjectURL(file),img=new P.Image();
  img.src=src;
  try{await img.decode();}
  catch {throw Error('图片无法读取，请换一张图片');}
  finally{P.URL.revokeObjectURL(src);}
  const canvas=root.createElement('canvas');
  const scale=Math.min(1,128/Math.max(img.naturalWidth,img.naturalHeight));
  canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
  canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const ctx=canvas.getContext('2d');
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(img,0,0,canvas.width,canvas.height);
  storeFundIcon(id,canvas.toDataURL('image/png'));
}
function todolist() {
  const todo=[];
  if(ready()) todo.push(btn('远征委托已完成 ›','quick','jobs'));
  if(s.beacon) todo.push(btn('⚡ 跨维信标 · '+s.beacon.name,'locate'));
  if(s.duel) todo.push(btn('旗舰决战待结算','quick','fleet'));
  for(const n of contacts().filter(n=>s.people[n].lv===s.people[n].cap && s.people[n].cap<125))
    todo.push(btn(n+' · 可心智突破','ship',n));
  return todo;
}
function homePage() {
  const todo=todolist(), links={dock:'船坞衣橱',beds:'后宅宿舍',jobs:'远征委托',store:'明石商会',fleet:'舰队出击',settings:'设置',swap:'世界线',news:'啾啾动态'};
  const hour=hourOfDay(), period=hour<6?'凌晨':hour<12?'上午':hour<18?'午后':'晚间';
  const date=s.time.replace(/\d{1,2}[:：]\d{2}/,'').trim();
  const quick=Object.entries(links).map(([id,label])=>button('<i>'+icon(id)+'</i>'+label,'quick',id)).join('');
  const skim=s.scene.map(n=>button(art(n,undefined,'mini')+'<b>'+n+'</b>','ship',n)).join('');
  const posts=s.posts.slice(0,3).map(m=>button((m.author==='我'?icon('social'):art(m.author))+
    `<span><b>${m.author}</b> · ${esc(m.time)}<p>${esc(clip(m.text,45))}</p></span>`,'quick','news','snippet')).join('');
  return (trial ? lineGuide() : '')+
    `<section class="hero">
      <div class="scenery">${picture([backgroundFile()],'',false)}</div>
      <div class="line"><span class="badge">${icon('dock')}${s.line}</span>
      <button class="round" data-act="quick" data-v="settings" aria-label="设置" title="设置">${icon('settings')}</button></div>
      <div class="when">${esc(date || (s.turn?'第 '+s.turn+' 回合':'启程日'))} · ${period}　${esc(s.weather)}</div>
      <strong>${esc(clockText())}</strong>
      ${button(icon('pin')+esc(s.place)+' ›','current','','place')}
      ${wallet(true)}
    </section>
    <section class="home-todo"><div class="line"><b>港区待办</b>${ready()?btn('一键收菜','harvest','','sm'):'<small>'+(todo.length?todo.length+' 项':'暂无待办')+'</small>'}</div>${todo.join('')}</section>
    <div class="qa">${quick}</div>
    <details data-fold="scene" ${ui.fold.scene===false?'':'open'}><summary>当前同场 <small>${s.scene.length} 人</small></summary><div class="skim">${skim || hint('暂时独处，去地图看看大家吧。')}</div></details>
    <details data-fold="news" ${ui.fold.news===false?'':'open'}><summary>最近动态 <small>${s.posts.slice(0,3).length} 条</small></summary>${posts || btn('去看看啾啾动态 ›','quick','news','wide')}</details>`;
}
function lineGuide() {
  return box('<h3>选择世界线</h3>'+hint(local?'本地模拟，不会发送到酒馆。':trial?'可先预览三种开局。确认开启后将首发名单发送至正文。':'已锚定本局。为保护存档，切换世界线请新开聊天。')+
    (local || trial ? row(...[PORT,PEACE,CITY].map(x=>btn(x,'line',x,x===s.line?'on':''))) : '')+
    (trial && !local ? btn('开启「'+s.line+'」','launch','','wide primary'):''));
}
const filterNames = (query,fac)=>names.filter(n=>(fac==='全部阵营' || ships[n].faction===fac) && n.toLowerCase().includes(query.toLowerCase()));
function dockPage() {
  const list=filterNames(ui.q,ui.fac).filter(n=>(ui.hull==='全部舰种' || ships[n].hull===ui.hull) &&
    (ui.vow==='全部关系' || (ui.vow==='已誓约')===s.people[n].oath) &&
    (ui.arrived==='全部信号' || (ui.arrived==='已降临')===active(n)));
  return search('search',ui.q)+chips(factionList,'fac',ui.fac)+chips(['全部舰种',...unique(names.map(n=>ships[n].hull))],'hull',ui.hull)+
    chips(['全部关系','已誓约','未誓约'],'vow',ui.vow)+(modern()?chips(['全部信号','已降临','待降临'],'arrived',ui.arrived):'')+
    `<div class="line caption"><b>舰娘档案 · ${list.length}</b><small>675 套造型</small></div><div class="wall">${list.map(n=>{
      const g=s.people[n];
      return button(art(n,g.skin,'portrait')+`<small class="flag" style="--t:${tint(n)}">${ships[n].faction}</small>
      <small class="level">${g.oath?'💍 ':''}Lv.${g.lv}</small><span class="nameplate"><b>${n}</b>${ships[n].hull} · ${g.arrived?affection(g):'待降临'}</span>`,'ship',n,'poster');
    }).join('')}</div>`+(!list.length?hint('没有符合这些条件的舰娘，请调整筛选。'):'');
}
const gauge=(title,v,max,cls='')=>`<div class="line"><small>${title}</small><div class="gauge ${cls}"><i style="width:${100*v/max}%"></i></div><small>${v}/${max}</small></div>`;
function wardrobe() {
  const n=ui.ship, i=ui.skin, g=s.people[n], m=ships[n], skin=m.skins[i], open=owned(n,i);
  const forms=m.skins.map((k,j)=>button(art(n,j,'thumb')+`<span>${!owned(n,j)?'🔒 ':g.skin===j?'✓ ':''}${esc(k.title)}</span>`,'skin',j,i===j?'on':'')).join('');
  const unlocker=!g.arrived?button('⚡ 定向呼唤 · '+amounts({mind:30}),'target',n,'wide'):
    open?'':skin.oath?hint('缔结誓约后即可穿戴婚纱'):g.unlocked.includes(i)?'':
      s.bag.ticket?btn('解锁换装 · 券 ×'+s.bag.ticket,'unlock',i,'wide'):btn('前往明石商会购买换装券','quick','store','wide');
  const giftCount=s.bag.gifts[m.faction] || 0;
  return `<div class="poster big">${art(n,i,'full')}<span class="nameplate"><b>${esc(skin.title)}</b>${m.faction} · ${m.hull} ／ S${i}</span></div>
    <div class="form-sw">${forms}</div>`+
    btn(i===g.skin?'✓ 当前穿搭':'设为当前穿搭','wear',i,'primary wide',!open || !g.arrived || g.skin===i)+
    unlocker+hint(skin.look)+(!g.arrived?'':box(`<h3>Lv.${g.lv} / ${ceiling(g)}　${levelStage(g)} · ${g.oath?'💍 已誓约':'未誓约'}</h3>`+
    gauge('经验',g.xp,100)+gauge('好感 · '+affection(g),g.fav,100,'love')+gauge('心情',g.mood,100,'spirit')+
    row(btn(m.faction+'礼物 ×'+giftCount,'gift','','',!giftCount || g.fav===100),btn('💬 私聊','thread',n))+
    (g.cap<125?button('心智突破 · '+amounts({gold:800,mind:30}),'awaken','','wide',g.lv!==g.cap):'')+
    (g.oath?hint('誓约等级上限 Lv.130 · 婚纱已开放'):btn('💍 缔结神圣誓约 · 戒指 ×'+s.bag.ring,'oath','','gold wide',g.fav!==100 || !s.bag.ring)+hint('好感 100 且持戒可宣誓，解锁 Lv.130'))));
}
