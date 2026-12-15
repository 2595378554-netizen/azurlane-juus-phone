// 配置与聊天存档分离，始终只读写宿主站点的本地存储。
const configKey='az_juus_settings_v2';
function stored(key,fallback) {
  try { return JSON.parse(P.localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
const connection = {url:'',key:'',model:'',auto:true,every:5,...stored(configKey,{})};
const configured = () => !!(connection.url && connection.model);
function groups() {
  const topic = [
    ['皇家女仆团内务群',['贝尔法斯特','天狼星','黛朵','谢菲尔德','柴郡']],
    ['重樱神社茶话会',['信浓','长门','武藏','赤城','加贺','翔鹤','瑞鹤']],
    ['东煌美食麻将群',factions.东煌],
    ['指挥官日程争夺群',['新泽西','大凤','赤城','爱宕','贝尔法斯特','企业','镇海']]
  ];
  const defaults = [...Object.entries(factions).map(([k,v]) => [k+'交流群',v]), ...topic]
    .map(([title,members],i) => ({id:'g'+i,title,members:members.filter(active)}));
  if (modern()) defaults.unshift({id:'home',title:'现实同居大家庭',members:contacts()});
  return [...defaults,...s.custom.map(g=>({...g,members:g.members.filter(active)}))];
}
function createGroup(title,members) {
  title = title.trim();
  check(title && title.length<=24 && members.length && members.every(active),'请输入群名并选择已接通的成员');
  const id = 'c'+(++s.seq);
  s.custom.push({id,title,members:unique(members)});
  return id;
}
function thread(id) {
  if (active(id)) return {title:id,members:[id],private:true};
  const group = groups().find(g => g.id === id);
  check(group && group.members.length,'还没有接通信号的成员');
  return group;
}
function note(label,text) {
  const clean = text.replace(/[{}<>]/g,'').replace(/\s+/g,' ').trim();
  if (!clean || recentBody.includes(clean)) return;
  s.notes = s.notes.filter(x => x.text !== clean).slice(-5);
  s.notes.push({label:clip(label,20),text:clean,turn:s.turn});
}
function post(author,text,meta={}) {
  check(author === '我' || active(author),'跨维信号未接通');
  check(text.trim(),'动态不能为空');
  const item = {author, text:text.trim(), id:++s.seq, liked:false, comments:[], time:s.time,...meta};
  s.posts.unshift(item);
  if(author!=='我' && (ui.tab!=='social' || ui.sub!==2 || phone.hidden)) s.unread++;
  s.posts.length = Math.min(s.posts.length,50);
  note(author+'发帖',item.text);
  if(s.notes.at(-1)?.text===item.text)Object.assign(s.notes.at(-1),meta);
  return item;
}
function celebrate(who,event) {
  const others = contacts().filter(n => n!==who);
  const author = pick(others) || who;
  if (!author) return;
  const vows = event.includes('誓约'), arrival = event.includes('城市');
  const item = post(author,event + '！' + (vows?'花都备好了，谁和我一起送过去？':arrival?'我去买点心，口味有什么要避开的吗？':'要不要一起去剪彩？'),{event:true});
  const sister = pick(others.filter(n => n!==author));
  if (sister) item.comments.push({author:sister,text:vows?'祝福先送到，明天的晚餐时间可要留给我。':arrival?'我来收拾房间。':'算我一个！'});
}
async function request(models,messages,cfg=connection) {
  const base = cfg.url.trim().replace(/\/+$/,'').replace(/\/(chat\/completions|models)$/i,'');
  check(/^https?:\/\/[^/]+/.test(base),'请输入副 API 地址，例如 https://example.org/v1');
  if (!models) check(cfg.model,'请先填写模型');
  const headers = {'Content-Type':'application/json'};
  if (cfg.key) headers.Authorization = 'Bearer '+cfg.key;
  const options = {headers,signal:AbortSignal.timeout(45000)};
  if (!models) Object.assign(options,{method:'POST',body:JSON.stringify({model:cfg.model,messages,stream:false})});
  const res = await fetch(base+(models?'/models':'/chat/completions'),options);
  check(res.ok,'副 API 请求失败 · HTTP '+res.status);
  const data = await res.json();
  if (models) {
    check(Array.isArray(data?.data),'模型列表格式不正确，请检查服务地址或手动输入模型 ID');
    return data.data.map(m => m?.id);
  }
  const reply = data.choices?.[0]?.message?.content?.trim();
  check(reply,'副 API 返回了空消息');
  return reply;
}
const testApi = cfg => request(false,[{role:'user',content:'连接测试，请回复 OK'}],cfg);
async function generate(kind, candidates, input,stickers) {
  const selected = candidates.filter(active);
  check(selected.length,'当前没有可发言的成员');
  const cast = selected.map(n => {
    const m = ships[n], g = member(n);
    return `${n}／${m.faction}／${m.hull}／${affection(g)}／${g.oath?'已誓约':'未誓约'}。称呼与相处：${m.address}。语气参考，勿照抄：${m.voice}`;
  });
  const sys = `你正在写${s.line}的 JUUS ${kind}，${s.time}，${s.weather}。${modern()?'现代城市日常，只有已到达现实的成员在本地活动。':contextFacts[s.line][0]}
仅允许以下成员以自己的口吻写一两句短消息，不代指挥官发言。只返回 JSON 数组 [{"name":"标准舰名","text":"内容"}]，每人至多一条。
${stickers?'群聊中偶尔可加一个 sticker 字段，也可只发表情，值仅限这些名称：'+JSON.stringify([...stickers.keys()]):''}
${cast.join('\n')}`;
  const current = s;
  const raw = await request(false,[{role:'system',content:sys},{role:'user',content:input}]);
  if (s!==current || stopped) return [];
  let rows;
  try { rows = JSON.parse(raw.replace(/^```(?:json)?\s*|\s*```$/gi,'')); }
  catch { rows = selected.length===1 ? [{name:selected[0],text:raw}] : []; }
  if (!Array.isArray(rows)) rows = [rows];
  const valid=[];
  for(const row of rows) {
    if(!selected.includes(row?.name) || !active(row.name) || valid.some(m=>m.name===row.name))continue;
    const text=typeof row.text==='string'?row.text.trim():'';
    const item=stickers?.get(row.sticker);
    if(text || item)valid.push({name:row.name,text,sticker:item && stickerRef(item)});
  }
  check(valid.length,'没有收到符合当前成员名单的回复');
  return valid;
}
function speakers(pool, count) {
  const start = Math.floor(random()*pool.length);
  return [...pool.slice(start),...pool.slice(0,start)].slice(0,count);
}
async function message(id,text,sticker) {
  const group = thread(id), history = s.chats[id] ??= [];
  const mentions = group.members.filter(n => text.includes('@'+n));
  const candidates = mentions.length ? mentions : speakers(group.members,3);
  check(text.trim() || (!group.private && sticker),'请输入消息');
  function append(author,body,image) {
    const entry={author,text:body,time:s.time,turn:s.turn};
    if(image)entry.sticker=stickerRef(image);
    history.push(entry);
    if(author!=='我' && (ui.thread!==id || phone.hidden)) s.unread++;
    if (history.length>60) history.shift();
    note((group.private?'私聊 '+group.title:group.title)+'·'+author,messagePreview(entry));
  }
  append('我',text.trim(),sticker);
  save();
  if (!configured()) return '已发送，前往首页「设置」配置副 API 后可收到回复';
  const recent=history.slice(-8);
  const responses = await generate(group.private?'私聊':'群聊 · '+group.title,candidates,
    stickerHistory(recent),group.private?undefined:replyStickers(recent));
  responses.forEach(m => append(m.name,m.text,m.sticker));
}
async function moments(autoTurn,autoMark) {
  const meta=autoTurn?{autoTurn,autoMark}:{};
  const pool = contacts();
  if (!pool.length) return;
  const people = speakers(pool,2);
  if (!configured()) {
    const author = people[0], region = regions().find(z => z.residents.includes(author));
    const text = region ? `正在${region.title}${region.activity}。有谁也在附近吗？` :
      pick(modern()?['楼下便利店换了新品，回家要带一份吗？','末班车还有十分钟，我在站口等你。']:
        ['食堂的咖喱快卖完了，需要我帮你留份吗？','海风刚好，今晚去码头散步吧。']);
    post(author,text,meta);
    return;
  }
  const rows = await generate('动态',people,'写今天身边的小事。近期动态仅供避免重复：'+s.posts.slice(0,3).map(x=>clip(x.text,60)).join('；'));
  rows.forEach(m => post(m.name,m.text,meta));
}
async function discuss(id,text) {
  const item = s.posts.find(p => p.id===id);
  check(text.trim(),'请输入评论');
  item.comments.push({author:'我',text});
  note('我评论'+item.author,text);
  save();
  if (!configured()) return;
  const pool = item.author==='我' ? speakers(contacts(),1) : [item.author];
  const rows = await generate('动态评论',pool,item.text+'\n我评论：'+text);
  for (const m of rows) { item.comments.push({author:m.name,text:m.text}); note(m.name+'回复',m.text); }
}
function like(id) {
  const item = s.posts.find(p => p.id===id);
  item.liked = !item.liked;
}
