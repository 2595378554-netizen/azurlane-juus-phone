// 正文只留指纹。回放时从同一初始种子重新计算，绝不再次发送剧情、发起网络请求或写入 API 配置。
const chat={type:'chat'};
const vars=()=>getVariables(chat);
const clone=value=>JSON.parse(JSON.stringify(value));
let historyLog,trial=false,stopped=false;
function hash(text) {
  let x=2166136261,y=5381;
  for(let i=0;i<text.length;i++) {
    const c=typeof text==='string'?text.charCodeAt(i):text[i];
    x=Math.imul(x^c,16777619);y=Math.imul(y,33)^c;
  }
  return (x>>>0).toString(36)+'.'+(y>>>0).toString(36);
}
function seeded(seed,fn) {
  let x=seed|0;
  random=()=>((x=(Math.imul(x,1664525)+1013904223)|0)>>>0)/4294967296;
  try {return fn();} finally {random=Math.random;}
}
const commands={
  rest,dispatch,upgrade,serve,collect,buy,wear,unlock,gift,awaken,swear,visit,holiday,release,formation,best,sortie,confirmDuel,
  harvest(){
    check(ready(),'暂无到期委托');
    const receipts=[];
    for(let i=s.jobs.length-1;i>=0;i--)if(s.jobs[i].end<=s.turn)receipts.push(collect(i));
    return receipts.join(' ／ ');
  },
  welcome(name){check(s.beacon?.name===name,'信标已变化');welcome();},
  refreshBeacon
};
function play(cmd) {
  check(Object.hasOwn(commands,cmd.name),'无效操作');
  return seeded(cmd.seed,()=>commands[cmd.name](...cmd.args));
}
function perform(name,...args) {
  const cmd={name,args:clone(args),seed:Math.floor(Math.random()*4294967296),turn:s.turn};
  const info=play(cmd);
  historyLog.actions.push(cmd);
  return info;
}
function save() {
  if(trial || stopped)return;
  replaceVariables({...vars(),az_juus:clone(s),az_log:clone(historyLog),az_worldline:s.line,az_status_text:status()},chat);
}
function initLine(line,scene,origin) {
  s=initial(line,scene);
  s.origin=origin;
  if(modern())seeded(historyLog.seed,()=>refreshBeacon());
}
function reset() {
  s=historyLog=undefined;
  recentBody=pendingPrompt='';
  ui=initUI();chart=newMap();
}
const firstCast={[PORT]:['贝尔法斯特','企业'],[PEACE]:['新泽西','镇海'],[CITY]:['信浓']};
function previewLine(line) {
  reset();trial=true;
  historyLog={seed:27,marks:[],actions:[]};
  initLine(line,firstCast[line].slice(),'preview');
  loadChart();
}
function advance(text) {
  seeded(historyLog.seed+s.turn,()=>{
    tick();
    if(modern() && !contacts().length) {
      s.scene=mentioned(text.split('<状态更新>')[0]).slice(0,1);
      s.scene.forEach(arrive);
    }
    parseDelta(text);
  });
}
function rebuild(replies,scene) {
  const prev=s;
  initLine(prev.line,scene,prev.origin);
  const start=historyLog.legacy?.turn || 0;
  if(start && replies.length>=start)s=clone(historyLog.legacy);
  else delete historyLog.legacy;
  const actions=historyLog.actions;
  historyLog.actions=[];
  let index=0,missed=0;
  for(;;) {
    while(index<actions.length && (actions[index].turn<=s.turn || s.turn===replies.length)) {
      const cmd=actions[index++];
      try {
        play(cmd);
        historyLog.actions.push({...cmd,turn:s.turn});
      } catch(e) {
        // 例如撤回委托到期楼后，已失去领取资格。
        missed++; console.warn('JUUS 回滚时撤销操作',cmd.name,e.message);
      }
      pendingPrompt='';
    }
    if(s.turn===replies.length)break;
    advance(replies[s.turn].message);
  }
  // 聊天、手动发布的动态独立于正文结算，未降临者不进入恢复后的社交圈。
  s.seq=Math.max(prev.seq,s.seq);
  s.custom=prev.custom;
  s.chats=Object.fromEntries(Object.entries(prev.chats).filter(([id])=>!known(id) || active(id))
    .map(([id,list])=>[id,list.filter(m=>m.author==='我' || active(m.author))]));
  const current=s.posts;
  const kept=prev.posts.filter(p=>!p.event && (p.author==='我' || active(p.author)) &&
    (!p.autoTurn || (p.autoTurn<=s.turn && p.autoMark===historyLog.marks[p.autoTurn-1])));
  for(const p of current) {
    const old=prev.posts.find(x=>x.event && x.text===p.text);
    if(old){p.liked=old.liked;p.comments=old.comments;}
    p.id=++s.seq;
  }
  s.posts=[...current,...kept].slice(0,50);
  s.notes=[...s.notes,...prev.notes.filter(m=>!m.event && m.turn<=s.turn &&
    (!m.autoTurn || m.autoMark===historyLog.marks[m.autoTurn-1]) &&
    (!modern() || !names.some(n=>!active(n) && m.label.includes(n))))].slice(-6);
  s.unread=Math.min(prev.unread,s.posts.length);
  ui.sheet='';ui.pending='';
  if(ui.thread && !active(ui.thread) && !groups().some(g=>g.id===ui.thread && g.members.length))ui.thread='';
  if(missed)notice('正文已回滚，撤销了 '+missed+' 项不再满足条件的操作');
}
function sync() {
  if(stopped)return;
  const last=getLastMessageId(),v=vars();
  const logs=last>=0?getChatMessages('0-'+last):[];
  const start=logs.findIndex(m=>route.test(m.message));
  const opening=logs[start]?.message || '';
  const unbound=start<0 && logs[0]?.message==='{azur_start}';
  const line=route.exec(opening)?.[1] || v.az_worldline || v.az_juus?.line;
  if(unbound || ![PORT,PEACE,CITY].includes(line)) {
    if(!trial || !s)previewLine(PORT);
    if(v.az_status_text)replaceVariables({...v,az_status_text:''},chat);
    draw();return;
  }
  const scene=opening?mentioned(opening):v.az_juus?.scene || [];
  const key=opening?line+'#'+scene.join(','):v.az_juus?.origin || line+'#';
  const loading=!s || trial || s.origin!==key;
  const replies=logs.slice(start+1).filter(m=>m.role==='assistant' && m.message.trim() && m.message!=='{azur_start}');
  const marks=replies.map(m=>hash(m.message));
  if(loading) {
    reset();trial=false;
    const saved=v.az_juus?.origin===key && v.az_juus.line===line;
    historyLog=saved && v.az_log ? clone(v.az_log) : {seed:Math.floor(Math.random()*4294967296),marks:[],actions:[]};
    if(saved) {
      s=clone(v.az_juus);
      delete s.auto;delete s.every;s.unread??=0;
      if(!v.az_log && s.turn) {
        historyLog.legacy=clone(s);
        historyLog.marks=marks.slice(0,s.turn);
      }
    } else initLine(line,scene,key);
    loadChart();
  }
  recentBody=logs.slice(-8).map(m=>m.message.replace(/<状态更新>[\s\S]*?<\/状态更新>/g,'')).join('\n');
  const changed=s.turn>marks.length || historyLog.marks.some((m,i)=>m!==marks[i]);
  const from=s.turn,oldPlace=s.place;
  historyLog.marks=marks;
  if(changed)rebuild(replies,scene);
  else for(let i=from;i<replies.length;i++)advance(replies[i].message);
  if(ui.tab==='map' && oldPlace!==s.place && !ui.sheet)showCurrent();
  if(loading || changed || from!==s.turn || v.az_status_text!==status())save();
  if(loading || changed || from!==s.turn)draw();
  if(!changed && connection.auto && Math.floor(from/connection.every)<Math.floor(s.turn/connection.every)) {
    const current=s,turn=s.turn;
    moments(turn,marks[turn-1]).then(()=>{
      if(s===current && !stopped){save();draw();}
    }).catch(e=>{if(s===current)notice(e.message);});
  }
}
