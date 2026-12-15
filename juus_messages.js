function threads(group) {
  const filtered=filterNames(ui.q,ui.fac);
  const pool=group?groups().filter(g=>g.members.length):filtered.filter(active).map(n=>thread(n));
  const rows=pool.map(t=>{
    const id=t.id || t.title, last=s.chats[id]?.at(-1);
    const av=group?'<span class="mosaic">'+t.members.slice(0,4).map(n=>art(n)).join('')+'</span>':art(id);
    const line=group?' · '+t.members.length+' 人':s.people[id].oath?' 💍':'';
    const preview=last?(group?last.author+'：':'')+messagePreview(last):group?t.members.join('、'):ships[id].faction+' · '+ships[id].hull;
    return {time:last?.turn ?? -1,html:button(av+`<span class="subject"><b>${esc(t.title)}${line}</b><small>${esc(clip(preview,45))}</small></span><time>${esc(last?.time || '')}</time>`,'thread',id,'th')};
  }).sort((a,b)=>b.time-a.time);
  const waiting=filtered.filter(n=>!active(n));
  return (group?btn('＋ 创建群聊','pick','group','wide primary'):search('search',ui.q)+chips(factionList,'fac',ui.fac))+
    rows.map(r=>r.html).join('')+(!group && waiting.length?
      `<details><summary>📡 跨维信号未接通 · ${waiting.length}</summary>${waiting.join('、')}</details>`:'');
}
function threadPage() {
  const t=thread(ui.thread), messages=s.chats[ui.thread] || [];
  const items=messages.map((m,i)=>{
    const me=m.author==='我', side=me?'me':'her';
    return `<div class="smrow ${side}">${me?'<span class="commander">'+icon('dock')+'</span>':art(m.author)}
      <div class="msg-col"><small>${esc(m.author)} · ${esc(m.time)}</small>
      ${chatSticker(m,i)}${m.text?`<div class="bb ${side}">${esc(m.text)}</div>`:''}
      <div class="edits">${btn('编辑','edit',i)}${me?'':btn('重生成','regen',i)}${btn('删除','delete',i)}</div></div></div>`;
  }).join('');
  return `<div class="bubbles">${items || hint('还没有消息，打个招呼吧。')}${ui.pending===ui.thread?hint('对方正在输入…'):''}</div>
    ${t.private?'':stickerDraft()}
    <div class="sendrow">${t.private?'':btn('@','pick','mention')}${input('msg','输入消息',ui.drafts[ui.thread])}
    ${t.private?'':button(icon('smile')+'<span>表情</span>','stickers','','smile-button')}${btn('发送','send','','primary',!!ui.pending)}</div>`;
}
function changeMessage(id,index,text,regen) {
  const list=s.chats[id], m=list[index];
  check(m,'消息已更新');
  if(text!==null)check(text.trim() || m.sticker || regen?.sticker,'消息不能为空');
  const item=s.notes.find(note=>note.text===messagePreview(m) && note.label.includes(m.author));
  if(item) s.notes.splice(s.notes.indexOf(item),1);
  if(text===null) list.splice(index,1);
  else {
    m.text=text.trim();
    if(regen){
      if(regen.sticker)m.sticker=regen.sticker;
      else delete m.sticker;
    }
    if(s.turn-(m.turn ?? 0)<4) note(thread(id).title+'·'+m.author,messagePreview(m));
  }
}
async function regenerate(id,index) {
  const list=s.chats[id], m=list[index], group=thread(id);
  check(configured(),'请先配置副 API');
  check(m && group.members.includes(m.author),'只可重生成舰娘消息');
  const previous=list.slice(Math.max(0,index-8),index);
  const rows=await generate(group.private?'私聊':'群聊 · '+group.title,[m.author],stickerHistory(previous),
    group.private?undefined:replyStickers(previous));
  if(rows.length && list[index]===m)changeMessage(id,index,rows[0].text,rows[0]);
}
function timeline() {
  return box(input('draft','分享此刻…',ui.post)+row(btn('发布动态','post','','primary'),btn('刷新动态','moments')))+
    s.posts.map(p=>box(`<div class="line">${p.author==='我'?icon('social'):art(p.author)}<b>${p.author}</b><small>${esc(p.time)}</small></div>
    <p>${esc(p.text)}</p>`+p.comments.map(c=>`<div class="comments">${esc(c.author)} · ${esc(c.text)}</div>`).join('')+
      input('reply'+p.id,'写评论')+row(btn(p.liked?'♥ 已点赞':'♡ 点赞','like',p.id),btn('评论','comment',p.id)))).join('');
}
function apiForm() {
  const cfg=ui.config || connection;
  return box('<h3>独立副 API</h3>'+hint('使用 OpenAI 兼容地址。保存后密钥明文保存在此浏览器的本地存储中，聊天存档与角色卡均不包含密钥。')+
    '<label>服务地址</label>'+input('url','https://example.org/v1',cfg.url)+
    '<label>API Key</label>'+input('key','密钥',cfg.key,'password')+
    '<label>模型</label>'+input('model','模型 ID',cfg.model)+
    (modelList.length?chips(modelList,'model',cfg.model):'')+
    row(btn('拉取模型','models'),btn('测试连接','test'))+
    `<label class="line">自动活跃 <input id="auto" type="checkbox" ${cfg.auto?'checked':''}></label>`+
    '<label>间隔楼数</label>'+input('every','楼层间隔',cfg.every,'number')+
    row(btn('清除设置','forget'),btn('保存设置','settings','','primary')));
}
function socialPage() {
  if(ui.thread)return threadPage();
  return segments(['私聊','群聊','啾啾动态','API 设置'],'sub',ui.sub)+
    [()=>threads(false),()=>threads(true),timeline,apiForm][ui.sub]();
}
function sheetBody() {
  const titles={funds:'资源图标',picker:pickModes[ui.mode],region:'地标详情',shop:'明石商会',guide:'世界线与说明',edit:'编辑消息',delete:'删除消息',release:'调离确认'};
  Object.assign(titles,{stickers:'群聊表情',viewSticker:'查看表情',removeSticker:'移除本机表情'});
  let body;
  switch(ui.sheet) {
    case 'stickers':body=stickerPanel();break;
    case 'viewSticker':body=showSticker();break;
    case 'removeSticker':body=hint('仅从本机移除，已有消息会保留表情名。')+btn('确认移除','forgetSticker','','wide danger');break;
    case 'funds':body=fundSettings();break;
    case 'picker':body=picker();break;
    case 'region':body=regionInfo();break;
    case 'shop':body=shopDrawer();break;
    case 'guide':body=lineGuide()+hint('每次正文回复推进一轮。可在通讯设置中配置副 API，或使用本地动态。手动决战结束后回到出击页确认战果。');break;
    case 'edit':body=`<textarea id="edit" rows="5">${esc(s.chats[ui.thread][ui.index].text)}</textarea>`+btn('保存修改','applyEdit','','primary wide');break;
    case 'delete':body=hint('要删除这条消息吗？')+btn('确认删除','removeMsg','','wide danger');break;
    case 'release':{
      const j=s.jobs.find(j=>j.team.includes(ui.release));
      body=hint(j?(j.end>s.turn?'调离将取消整队委托，本次不发奖励。':'委托已到期，将领取整队奖励。'):'将她从原岗位调离。')+
        btn('确认调离 · '+ui.release,'free','','wide primary');break;
    }
    default:return '';
  }
  return `<div class="drawer ${ui.sheet==='shop'?'shop-drawer':''}" role="dialog" aria-modal="true"><div class="line drawer-head"><b>${titles[ui.sheet]}</b>${btn('×','dismiss','','round')}</div>${body}</div>`;
}
