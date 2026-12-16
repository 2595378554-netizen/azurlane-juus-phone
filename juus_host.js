P.__AZ_JUUS?.stop();
const host=D.createElement('div'), orb=D.createElement('button'), style=D.createElement('style');
style.textContent=HOST_CSS; D.head.appendChild(style);
host.id='az-juus-root';host.hidden=true;
if(local)host.className='preview';
const shell=D.createElement('div'), frame=D.createElement('iframe');
shell.id='az-phone-box';frame.id='az-phone-frame';frame.title='JUUS 港区总控终端';
shell.appendChild(frame);host.appendChild(shell);D.body.appendChild(host);
orb.id='az-orb';orb.innerHTML=icon('dock');orb.title='JUUS · 点击展开，拖动后自动贴边';D.body.appendChild(orb);
const root=frame.contentDocument;
root.open();root.write(SHELL);root.close();
const $=selector=>root.querySelector(selector);
const main=$('#view'), sheet=$('#sheet'), phone=host;
const val=id=>$('#'+id).value.trim();
let dark=stored('az_juus_dark',false),noticeTimer;
function theme(value,persist=true) {
  dark=value;
  root.documentElement.classList.toggle('dk',value);
  $('#theme').innerHTML=icon(dark?'sun':'moon');
  if(persist)P.localStorage.setItem('az_juus_dark',JSON.stringify(dark));
}
theme(dark,false);
function notice(msg) {
  const area=$('aside');
  area.textContent=msg;area.hidden=false;clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>area.hidden=true,3200);
}
function scrollPositions() {
  return Array.from(root.querySelectorAll('[data-scroll]'),el=>[el.dataset.scroll,el.scrollLeft,el.scrollTop]);
}
function draw(resetScroll=false) {
  if(!s || stopped)return;
  const alert=ready() || s.unread || s.beacon || s.duel;
  orb.classList.toggle('alert',!!alert);
  if(host.hidden)return;
  const positions=resetScroll?[]:scrollPositions(), y=resetScroll?0:main.scrollTop;
  const inSettings=ui.tab==='settings';
  const title=ui.thread?thread(ui.thread).title:ui.ship || ({home:'港区总控',settings:'设置',social:'通讯',dock:'船坞',map:'地图',port:modern()?'居所与产业':'港区'})[ui.tab];
  const subtitle=inSettings?'JUUS  /  SETTINGS':ui.tab==='home'?'JUUS  /  COMMAND':ui.thread?(active(ui.thread)?ships[ui.thread].faction+' · '+ships[ui.thread].hull:thread(ui.thread).members.length+' 人'):s.line;
  $('#clock').textContent=clockText()+' · '+clip(s.weather,4);
  $('#nav').innerHTML=Object.entries(tabs).map(([k,v])=>{
    const red={home:ready(),social:s.unread,map:s.beacon,port:s.duel || ready()}[k];
    return button(icon(k)+v+(red?'<i></i>':''),'tab',k,k===(inSettings?'home':ui.tab)?'active':'');
  }).join('');
  const view={home:homePage,settings:settingsPage,social:socialPage,dock:ui.ship?wardrobe:dockPage,map:mapPage,port:portPage};
  const back=ui.thread || ui.ship || inSettings;
  main.innerHTML=`<header class="bar">${back?btn('‹','back','','round'):''}<h1>${esc(title)}<small>${esc(subtitle)}</small></h1>
    ${ui.tab==='home'?button(icon('swap')+(trial?'预览中':'世界线'),'quick','swap','sm'):wallet()}</header>
    <div class="body ${ui.thread?'sms-body':''} ${resetScroll?'enter':''}">${view[ui.tab]()}</div>`;
  sheet.innerHTML=sheetBody();sheet.hidden=!ui.sheet;
  main.inert=$('#nav').inert=!!ui.sheet;
  if(ui.tab==='map')bindMap();
  main.scrollTop=y;
  if(ui.thread){const list=$('.bubbles');list.scrollTop=list.scrollHeight;}
  for(const [id,x,top] of positions) {
    const item=$('[data-scroll="'+id+'"]');
    if(item){item.scrollLeft=x;item.scrollTop=top;}
  }
  if(ui.sheet==='models')syncModelRail();
}
function open() {
  if(stopped)return;
  sync();host.hidden=false;orb.hidden=true;draw();
}
function close() {host.hidden=true;orb.hidden=false;placeOrb(orbDock.side,orbDock.top,false);}
function tab(name) {
  ui={...initUI(),tab:name,fold:ui.fold,drafts:ui.drafts,sticks:ui.sticks,pending:ui.pending};
  if(name==='social')s.unread=0;
}
function quick(id) {
  if(id==='swap'){ui.sheet='guide';return;}
  if(id==='dock'){tab('dock');return;}
  if(id==='news'){tab('social');ui.sub=2;return;}
  if(id==='settings'){tab('settings');ui.panel='api';ui.backScroll=main.scrollTop;return;}
  tab('port');ui.farm={beds:1,jobs:1,store:2,fleet:3}[id];
}
function confirmPick() {
  const [n]=ui.chosen;
  check(n && ui.chosen.every(x=>pickable(x,ui.mode)),'请选择可用的舰娘');
  switch(ui.mode) {
    case 'group':ui.thread=createGroup(val('group'),ui.chosen);break;
    case 'mention':ui.drafts[ui.thread]=(ui.drafts[ui.thread] || '')+'@'+n+' ';break;
    case 'call':actions.target(n);break;
    case 'gift':perform('gift',n);break;
    case 'holiday':perform('holiday',ui.item,n);break;
    case 'bed':perform('rest',n);break;
    case 'job':perform('dispatch',ui.chosen,[3,5,8][ui.duration]);break;
    case 'line0':case 'line1':perform('formation',...s.fleet.map((r,i)=>ui.mode==='line'+i?[...r,n]:r));break;
  }
  ui.sheet='';
}
const actions={
  tab,quick,choose,confirm:confirmPick,pick:pickSheet,
  ...apiActions,checkUpdate,installUpdate,
  panel(name){if(ui.panel!==name){ui.apiPending=null;ui.panel=name;}},
  funds(){ui.sheet='funds';},
  clearIcon(id){storeFundIcon(id,'');},
  dismiss(){ui.sheet=ui.sheet==='release'?'picker':ui.sheet==='removeSticker'?'stickers':'';},
  duration(i){ui.duration=+i;},
  release(n){ui.release=n;ui.sheet='release';},
  free(){perform('release',ui.release);ui.sheet='picker';},
  sub(i){ui.sub=+i;ui.q='';ui.fac='全部阵营';},
  farm(i){ui.farm=+i;},
  theme(mode){theme(mode?mode==='dark':!dark);},
  line(line){
    check(trial || local,'当前聊天已锚定');
    if(local)P.previewWorld(line);
    else {previewLine(line);draw(true);}
  },
  launch(){
    check(trial,'当前聊天已锚定');
    pendingPrompt=`【世界线：${s.line}】\n首发登场舰娘为：${s.scene.join('、')}（请从此刻的见面写起，她们会如何回应？）`;
  },
  back(){
    if(ui.tab==='settings'){const scroll=ui.backScroll;tab('home');ui.backScroll=scroll;return;}
    if(ui.thread && ui.fromDock){ui.thread='';ui.tab='dock';ui.fromDock=false;return;}
    if(ui.ship && ui.fromHome){ui.tab='home';ui.fromHome=false;}
    ui.ship=ui.thread='';
  },
  ship(n){ui.fromHome=ui.tab==='home';ui.backScroll=main.scrollTop;ui.tab='dock';ui.ship=n;ui.skin=s.people[n].skin;},
  skin(i){ui.skin=+i;},
  unlock(i){perform('unlock',ui.ship,+i);},
  wear(i){perform('wear',ui.ship,+i);return '已设为当前穿搭';},
  gift(){perform('gift',ui.ship);},
  awaken(){perform('awaken',ui.ship);},
  oath(){perform('swear',ui.ship);},
  locate(){tab('map');showSignal();},
  current(){tab('map');showCurrent();},
  overview(){overview();},
  region(i){showArea(regions()[i]);},
  resident:focusResident,spot:selectSpot,visit:visitSelection,
  welcome(){perform('welcome',s.beacon?.name);ui.sheet='';},
  target(n){perform('refreshBeacon',n);actions.locate();},
  pulse(){perform('refreshBeacon','',true);showSignal();},
  layer(key){chart[key]=!chart[key];saveChart();},
  upgrade(i){perform('upgrade',+i);},
  product(id){ui.item=id;ui.sheet='shop';ui.giftFac=factionList[1];},
  present(f){ui.giftFac=f;pickSheet('gift');},
  buy(id){check(shelves().includes(id),'商品已下架');perform('buy',id,ui.giftFac);ui.sheet='';return '已放入背包';},
  rest(n){perform('rest',n);},
  feed(i){perform('serve',+i);},
  collect(i){return perform('collect',+i);},
  harvest(){return perform('harvest');},
  best(){perform('best');},
  clear(){perform('formation',[],[]);},
  leave(n){perform('formation',...s.fleet.map(list=>list.filter(x=>x!==n)));},
  sortie(){perform('sortie');},duel(){perform('sortie',true);},
  won(){perform('confirmDuel',true);},lost(){perform('confirmDuel',false);},
  thread(id){thread(id);ui.fromDock=ui.tab==='dock';ui.tab='social';ui.thread=id;ui.sub=active(id)?0:1;s.unread=0;},
  stickers(){check(!thread(ui.thread).private,'仅限群聊');ui.manage=false;ui.stickerQuery='';ui.sheet='stickers';},
  pack(name){ui.pack=name;ui.manage=false;ui.stickerQuery='';},
  chooseSticker,
  clearSticker(){delete ui.sticks[ui.thread];},
  viewSticker(i){ui.index=+i;ui.sheet='viewSticker';},
  manageStickers(){ui.manage=!ui.manage;},
  removeSticker(id){ui.removeSticker=id;ui.sheet='removeSticker';},
  forgetSticker:removeSticker,
  async send(){
    const id=ui.thread,text=val('msg');
    const sticker=stickerLibrary.get(ui.sticks[id]);
    check(!ui.pending && (text || sticker),'请输入消息，等上一条回复完成后发送');
    delete ui.sticks[id];
    ui.pending=id;ui.drafts[id]='';$('#msg').value='';
    const current=s;
    try {const waiting=message(id,text,sticker);draw();return await waiting;}
    finally {if(current===s){ui.pending='';draw();}}
  },
  edit(i){ui.sheet='edit';ui.index=+i;},
  applyEdit(){changeMessage(ui.thread,ui.index,val('edit'));ui.sheet='';},
  delete(i){ui.sheet='delete';ui.index=+i;},
  removeMsg(){changeMessage(ui.thread,ui.index,null);ui.sheet='';},
  regen(i){return regenerate(ui.thread,+i);},
  post(){post('我',val('draft'));ui.post='';},
  moments(){return moments();},
  like(id){like(+id);},
  comment(id){return discuss(+id,val('reply'+id));}
};
const fresh=['tab','sub','panel','farm','ship','thread','back','quick','line','overview','region','resident','current','locate','pulse'];
const writes=['free','confirm','unlock','wear','gift','awaken','oath','visit','welcome','target','pulse','upgrade','buy',
  'rest','feed','collect','harvest','best','clear','leave','sortie','duel','won','lost','send','applyEdit','removeMsg','regen','post','moments','like','comment','tab','thread','quick'];
async function run(action,value='') {
  if(action==='importStickers'){$('#sticker-files').click();return;}
  if(action==='chooseIcon'){$('#fund-'+value).click();return;}
  if(action==='close'){close();return;}
  if(action==='light'){changeLight(value);return;}
  if(fresh.includes(action))$('aside').hidden=true;
  if(action==='zoom'){mapZoom(value);return;}
  if(!s || stopped)return;
  const current=s;
  if(['fac','hull','vow','arrived','filter','giftFac'].includes(action))ui[action]=value;
  else {
    const result=actions[action](value);
    const info=result instanceof Promise?await result:result;
    if(stopped || current!==s)return;
    if(writes.includes(action) && ui.tab!=='settings')save();
    if(info)notice(info);
  }
  draw(fresh.includes(action) || action==='skin' || (action==='confirm' && ui.tab==='map'));
  if(action==='back' && !ui.ship)main.scrollTop=ui.backScroll;
  if(action==='quick' && value==='jobs')$('#jobs')?.scrollIntoView({block:'start'});
  if(action==='confirm' && ui.thread)$('#msg').focus();
  if(pendingPrompt){
    const text=pendingPrompt;pendingPrompt='';
    if(trial && action!=='launch'){notice('预览中，未发送正文');return;}
    close();
    try {await triggerSlash('/send '+text);await triggerSlash('/trigger');}
    catch(e){open();throw e;}
  }
}
root.addEventListener('click',async e=>{
  if(e.target===sheet){ui.sheet='';draw();return;}
  const target=e.target.closest('[data-act]');
  if(!target || target.disabled)return;
  const {act,v}=target.dataset;
  const lock=['send','test','models','checkUpdate','installUpdate','moments','comment','regen'].includes(act);
  if(lock)target.disabled=true;
  try {await run(act,v);}
  catch(err){notice(err.message);}
  finally {if(lock)target.disabled=false;}
});
root.addEventListener('change',async e=>{
  if(e.target.id==='sticker-files' && e.target.files.length && !importingStickers){
    const files=Array.from(e.target.files);
    importingStickers=true;draw();
    try{const msg=await importStickers(files);if(msg)notice(msg);}
    catch(err){notice('表情导入失败：'+err.message);}
    finally{importingStickers=false;draw();}
    return;
  }
  const id=e.target.dataset.fund;
  if(!id || !e.target.files.length)return;
  try{await importFundIcon(id,e.target.files[0]);draw();notice(MONEY[id]+'图标已更新');}
  catch(err){e.target.value='';notice(err.message);}
});
root.addEventListener('input',e=>{
  const el=e.target,id=el.id;
  if(id==='group')ui.group=el.value;
  if(id==='msg')ui.drafts[ui.thread]=el.value;
  if(id==='draft')ui.post=el.value;
  if(id==='stickerQuery'){
    ui.stickerQuery=el.value;
    $('#sticker-results').innerHTML=stickerResults();
    return;
  }
  if(ui.tab==='settings')settingsInput(el);
  if(!['search','query'].includes(id) || e.isComposing)return;
  ui[id==='search'?'q':'query']=el.value;
  const pos=el.selectionStart;
  draw(true);
  $('#'+id).focus();$('#'+id).setSelectionRange(pos,pos);
});
root.addEventListener('toggle',e=>{if(e.target.dataset?.fold)ui.fold[e.target.dataset.fold]=e.target.open;},true);
root.addEventListener('scroll',e=>{
  if(e.target.id==='model-list' && ui.sheet==='models')$('#model-rail').value=e.target.scrollTop;
},true);
frame.contentWindow?.addEventListener('resize',()=>{if(ui.sheet==='models')syncModelRail();});
root.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(ui.sheet){ui.sheet='';draw();}
    else if(ui.tab==='settings')run('back');
    else if(ui.tab==='map' && chart.area){overview();draw(true);}
    else close();
  }
  if(e.key==='Enter' && e.target.id==='msg' && !e.isComposing)$('[data-act="send"]').click();
});
root.addEventListener('error',e=>{
  if(e.target.tagName!=='IMG')return;
  if(e.target.classList.contains('custom-fund'))e.target.remove();
  else imageError(e.target);
},true);
root.addEventListener('load',e=>{
  const img=e.target;
  if(img.tagName!=='IMG' || !img.dataset.files)return;
  if(!local){
    const path=img.dataset.files.split('|')[img.dataset.index];
    goodMirror.set(path,mirrorsFor(path).findIndex(base=>img.src.startsWith(base)));
  }
  img.classList.add('loaded');
},true);
host.addEventListener('click',e=>{if(e.target===host)close();});
const orbKey='az_juus_orb_pos',orbGap=16,orbPad=8;
const orbSize=()=>orb.offsetWidth || 54;
const viewBox=()=>({
  w:P.innerWidth || D.documentElement?.clientWidth || 1280,
  h:P.innerHeight || D.documentElement?.clientHeight || 840
});
let orbDock={side:'right',top:Math.round(viewBox().h*0.44)};
function placeOrb(side,top,animate=false) {
  const {w,h}=viewBox(), size=orbSize();
  const maxX=Math.max(orbPad,w-size-orbGap);
  const left=side==='left'?Math.min(orbGap,maxX):maxX;
  const y=clamp(Number.isFinite(top)?top:Math.round(h*0.44),orbPad,Math.max(orbPad,h-size-orbPad));
  orbDock={side:side==='left'?'left':'right',top:y};
  orb.classList.toggle('snap',animate);
  orb.style.right='auto';
  orb.style.left=left+'px';
  orb.style.top=y+'px';
}
{
  const savedOrb=stored(orbKey,null);
  if(savedOrb && (savedOrb.side==='left' || savedOrb.side==='right') && Number.isFinite(savedOrb.top)) {
    placeOrb(savedOrb.side,savedOrb.top,false);
  } else placeOrb('right',Math.round(viewBox().h*0.44),false);
}
const onHostResize=()=>placeOrb(orbDock.side,orbDock.top,false);
P.addEventListener?.('resize',onHostResize);
let drag,moved=false,dragEndedAt=0;
orb.addEventListener('pointerdown',e=>{
  if(e.button && e.button!==0)return;
  const rect=orb.getBoundingClientRect?.();
  const left=rect && rect.width?rect.left:(parseFloat(orb.style.left) || 0);
  const top=rect && rect.height?rect.top:(parseFloat(orb.style.top) || orbDock.top);
  drag={x:e.clientX,y:e.clientY,left,top};
  moved=false;
  orb.classList.remove('snap');
  orb.setPointerCapture?.(e.pointerId);
});
orb.addEventListener('pointermove',e=>{
  if(!drag)return;
  const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
  if(!moved && Math.hypot(dx,dy)>4){moved=true;orb.classList.add('dragging');}
  if(moved){
    const {w,h}=viewBox(), size=orbSize();
    orb.style.right='auto';
    orb.style.left=clamp(drag.left+dx,orbPad,Math.max(orbPad,w-size-orbPad))+'px';
    orb.style.top=clamp(drag.top+dy,orbPad,Math.max(orbPad,h-size-orbPad))+'px';
  }
});
function finishOrbDrag() {
  if(!drag)return;
  const wasMoved=moved;
  drag=null;moved=false;
  orb.classList.remove('dragging');
  if(!wasMoved)return;
  dragEndedAt=Date.now();
  const {w}=viewBox(), size=orbSize();
  const left=parseFloat(orb.style.left) || 0, top=parseFloat(orb.style.top);
  placeOrb(left+size/2<w/2?'left':'right',top,true);
  try{P.localStorage.setItem(orbKey,JSON.stringify(orbDock));}catch{}
}
orb.addEventListener('pointerup',finishOrbDrag);
orb.addEventListener('pointercancel',finishOrbDrag);
orb.addEventListener('lostpointercapture',finishOrbDrag);
orb.addEventListener('click',()=>{if(Date.now()-dragEndedAt<350)return;open();});
const subscriptions=[];
function listen(event,fn){if(event)subscriptions.push(eventOn(event,fn));}
function stop() {
  stopped=true;clearTimeout(noticeTimer);
  P.removeEventListener?.('resize',onHostResize);
  releaseStickers();
  subscriptions.forEach(sub=>sub?.stop?.());
  host.remove();orb.remove();style.remove();
  if(P.__AZ_JUUS?.stop===stop)delete P.__AZ_JUUS;
}
P.__AZ_JUUS={open,close,stop,theme(value){theme(value);if(ui.tab==='settings')draw();}};
window.addEventListener('pagehide',stop,{once:true});
for(const e of ['MESSAGE_SENT','MESSAGE_RECEIVED','MESSAGE_SWIPED','MESSAGE_EDITED','MESSAGE_DELETED',
  'GENERATION_STARTED','GENERATION_AFTER_COMMANDS','GENERATION_ENDED'])listen(tavern_events[e],sync);
listen(tavern_events.CHAT_CHANGED,()=>{reset();close();sync();});
if(typeof getButtonEvent==='function')listen(getButtonEvent('⚓ JUUS'),open);
sync();
loadStickers();
