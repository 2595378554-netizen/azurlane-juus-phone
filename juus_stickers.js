// 群聊只保存表情标识与短名称。官方原图使用独立资源标签，本机图片留在 IndexedDB。
const reactions=[
  ['roger','收到','🫡'],['love','比心','🫶'],['cheer','加油','💪'],['laugh','笑死','🤣'],
  ['shy','害羞','😳'],['wow','好耶','🥳'],['what','疑惑','🤔'],['cry','委屈','🥺'],
  ['sleep','晚安','😴'],['food','开饭','🍛'],['angry','生气','😤'],['shock','震惊','😱'],
  ['ok','没问题','👌'],['tea','喝茶','☕'],['watch','围观','🍿'],['hug','抱抱','🤗']
].map(([id,name,emoji])=>({id,name,emoji}));
const officialPacks=Object.fromEntries(DATA.stickers.packs.map(({key,title,names,animated})=>
  [title,names.map((name,i)=>{
    const num=String(i+1).padStart(2,'0');
    return {id:key+'-'+num,name,pack:title,moving:animated.includes(i+1),path:`stickers/${key}/${num}.webp`};
  })]));
const official=Object.values(officialPacks).flat();
const stickerLibrary=new Map([...official,...reactions].map(item=>[item.id,item]));
const featured=['我来了','点赞','比心','灵魂出窍','早安','认真摸鱼','加班','快夸我','抱抱','脸红','哇哈哈','晚安',
  '开饭啦','大哭','欢迎回来','满头问号'].map(name=>official.find(item=>item.name===name));
const stickerRef=({id,name})=>({id,name});
const messagePreview=m=>[m.text,m.sticker?'[表情·'+m.sticker.name+']':''].filter(Boolean).join(' ');
const stickerHistory=log=>log.map(m=>m.author+'：'+messagePreview(m)).join('\n');
function replyStickers(history){
  const choices=new Map(reactions.map(item=>[item.name,item]));
  // 只给出精选、最近一句命中的词和少量轮换表情。
  const text=history.at(-1)?.text || '';
  const start=(s.turn*7+text.length*13)%official.length;
  const matched=official.filter(item=>text.includes(item.name)).slice(0,4);
  for(const item of [...official.slice(start,start+6),...featured,...matched])choices.set(item.name,item);
  // 本地图库只有指挥官实际发出的表情可以被接话，绝不枚举其他文件给副 API。
  for(const m of history)if(m.author==='我' && m.sticker && stickerLibrary.has(m.sticker.id))
    choices.set(m.sticker.name,stickerLibrary.get(m.sticker.id));
  return choices;
}
let stickerDB;
function stickerStore(mode,work){
  if(!stickerDB)stickerDB=new Promise((resolve,reject)=>{
    const req=P.indexedDB.open('az_juus_stickers',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('items',{keyPath:'id'});
    req.onerror=()=>reject(req.error);
    req.onsuccess=()=>resolve(req.result);
  });
  return stickerDB.then(db=>new Promise((resolve,reject)=>{
    const tx=db.transaction('items',mode);
    const req=work(tx.objectStore('items'));
    tx.oncomplete=()=>resolve(req?.result);
    tx.onabort=()=>reject(tx.error);
  }));
}
function registerSticker({id,name,blob}){
  if(!stickerLibrary.has(id))stickerLibrary.set(id,{id,name,url:P.URL.createObjectURL(blob)});
}
function releaseStickers(){
  for(const item of stickerLibrary.values())if(item.url)P.URL.revokeObjectURL(item.url);
  stickerDB?.then(db=>db.close(),()=>{});
}
async function loadStickers(){
  try{
    if(!P.indexedDB)return;
    const items=await stickerStore('readonly',store=>store.getAll());
    if(stopped || !items.length)return;
    items.forEach(registerSticker);
    if(ui.thread)draw();
  }catch {notice('无法读取本机表情库，仍可使用常用表情');}
}
async function importStickers(files){
  check(P.indexedDB,'当前浏览器无法保存本机表情');
  const items=new Map();
  for(const file of files){
    if(!['image/png','image/gif','image/webp','image/jpeg'].includes(file.type) || file.size>8*1024*1024)continue;
    const url=P.URL.createObjectURL(file),img=new P.Image();
    img.src=url;
    try{await img.decode();}catch{continue;}finally{P.URL.revokeObjectURL(url);}
    const name=clip(file.name.replace(/\.[^.]+$/,'').replace(/[^\p{L}\p{N} _-]/gu,'').trim() || '自选表情',14);
    const id='local-'+hash(new Uint8Array(await file.arrayBuffer()));
    if(!stickerLibrary.has(id))items.set(id,{id,name,blob:file.slice(0,file.size,file.type)});
  }
  if(!items.size)return '没有新增表情，请检查是否重复、格式不支持或超过 8 MB';
  await stickerStore('readwrite',store=>items.forEach(item=>store.put(item)));
  if(stopped)return;
  items.forEach(registerSticker);
  if(ui.sheet==='stickers'){ui.pack='本机';ui.stickerQuery='';}
  return '已导入 '+items.size+' 张表情'+(items.size===files.length?'':'，跳过 '+(files.length-items.size)+' 张');
}
async function removeSticker(){
  const id=ui.removeSticker, item=stickerLibrary.get(id);
  check(item?.url,'表情已移除');
  await stickerStore('readwrite',store=>store.delete(id));
  P.URL.revokeObjectURL(item.url);
  stickerLibrary.delete(id);
  for(const [key,value] of Object.entries(ui.sticks))if(value===id)delete ui.sticks[key];
  ui.sheet='stickers';
}
function stickerArt(ref){
  const item=stickerLibrary.get(ref.id);
  const label=esc(ref.name);
  if(item?.path)return `<span class="sticker-art" title="${label}">${picture([item.path])}<small>[表情·${label}]</small></span>`;
  const content=!item?'':item.url?`<img src="${esc(item.url)}" alt="${label}" loading="lazy">`:
    `<span class="reaction"><span>${item.emoji}</span><b>${label}</b></span>`;
  return `<span class="sticker-art" title="${label}">${content || '<small>[表情·'+label+']</small>'}</span>`;
}
function stickerPanel(){
  const tabs=['精选','最近','常用','本机',...Object.keys(officialPacks)];
  return `<label class="search">${icon('search')}${input('stickerQuery','搜索 '+official.length+' 张官方表情和本机表情',ui.stickerQuery,'search')}</label>`+
    `<div class="sticker-tabs">${tabs.map(name=>btn(name,'pack',name,name===ui.pack?'on':'')).join('')}</div>`+
    `<div id="sticker-results">${stickerResults()}</div>`;
}
function stickerResults(){
  const last=unique((s.chats[ui.thread] || []).slice().reverse().filter(m=>m.author==='我' && m.sticker)
    .map(m=>m.sticker.id)).map(id=>stickerLibrary.get(id)).filter(Boolean).slice(0,12);
  const sets={'精选':featured,'常用':reactions,'最近':last,'本机':[...stickerLibrary.values()].filter(m=>m.url),...officialPacks};
  const query=ui.stickerQuery.trim().toLowerCase(), pack=query?'搜索':ui.pack, manage=pack==='本机' && ui.manage;
  const items=query?[...official,...sets.本机].filter(m=>((m.pack || '本机')+m.name).toLowerCase().includes(query)):sets[pack];
  return (pack==='本机' && items.length?btn(manage?'完成':'管理','manageStickers','','sm'):'')+
    (items.length?`<div class="sticker-grid" data-scroll="stick-${pack}">${items.map(item=>
      button(stickerArt(item)+(item.emoji?'':'<small>'+esc(item.name)+'</small>')+
        (item.moving?'<em>动</em>':'')+(manage?'<i>×</i>':''),
        manage?'removeSticker':'chooseSticker',item.id,'sticker-tile')).join('')}</div>`:
      hint(query?'没有找到表情，换个关键词试试。':pack==='最近'?'在这个群里发过的表情会显示在这里。':'可以一次选择多张表情，保留 GIF 和 WebP 动画。'))+
    (pack==='本机'?hint('每张最多 8 MB，支持 GIF、WebP、PNG、JPG。图片仅存此浏览器，发送时用文件名作表情名。')+
      '<input hidden type="file" multiple accept="image/gif,image/webp,image/png,image/jpeg" id="sticker-files">'+
      btn(importingStickers?'正在导入…':'＋ 批量导入表情','importStickers','','wide primary',importingStickers):'');
}
let importingStickers=false;
function chooseSticker(id){
  check(!thread(ui.thread).private && stickerLibrary.has(id),'请选择可用的群聊表情');
  ui.sticks[ui.thread]=id;
  ui.sheet='';
}
function chatSticker(m,i){
  return m.sticker?button(stickerArt(m.sticker),'viewSticker',i,'sticker-msg'):'';
}
function stickerDraft(){
  const item=stickerLibrary.get(ui.sticks[ui.thread]);
  return item?`<div class="sticker-draft">${button(stickerArt(item),'stickers')}<div><b>${esc(item.name)}</b><small>可附文字或直接发送</small></div>${btn('×','clearSticker','','round')}</div>`:'';
}
function showSticker(){
  const ref=s.chats[ui.thread]?.[ui.index]?.sticker;
  if(!ref)return hint('这条消息已更新');
  return `<div class="sticker-full">${stickerArt(ref)}</div>`+
    (stickerLibrary.has(ref.id)?btn('选用这张表情','chooseSticker',ref.id,'wide primary'):hint('此浏览器没有原图，重新导入同一文件即可显示。'));
}
