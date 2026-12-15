const ready=()=>s.jobs.some(j=>j.end<=s.turn);
const costText=cost=>Object.entries(cost).map(([k,v])=>MONEY[k]+v).join(' · ');
function buildingPage() {
  const effects=['产出 ×'+(1+(s.buildings[0]-1)*.25)+(modern()?' · '+bedCount()+' 床 · 每 '+beaconPeriod()+' 楼刷新信标':''),
    '每楼物资 +'+output().gold,'每楼石油 +'+output().oil+' · 储备上限 '+oilCap(),'每楼心智 +'+output().mind+' · 四级起有机会产出红尖尖'];
  return facilities().map((name,i)=>{
    const lv=s.buildings[i];
    const addr=modern() && !i?hint(['Lv.3 迁至江景复式大平层','Lv.5 迁至私家海滨庄园','已入住私家海滨庄园'][Math.floor((lv-1)/2)]+' · 地图同步迁址'):'';
    return box(`<div class="facility">${icon(['home','gold','oil','mind'][i])}<div><h3>${name} · Lv.${lv}</h3>${hint(effects[i])}</div></div>`+
      gauge('建设进度',lv,5)+addr+btn(lv===5?'已满级':'升级 · 🪙'+800*lv+' 💠'+10*lv,'upgrade',i,'wide primary',lv===5));
  }).join('');
}
function slots(list,total,role) {
  return '<div class="slots">'+Array.from({length:total},(_,i)=>{
    const n=list[i], locked=role==='bed' && i>=bedCount();
    return n?button(art(n)+`<b>${n}</b><small>Lv.${s.people[n].lv} · ♥ ${s.people[n].mood}</small><i>×</i>`,role==='bed'?'rest':'leave',n,'slot',role!=='bed' && s.duel):
      button(locked?'🔒<small>居所 Lv.'+i+'</small>':'＋<small>添加舰娘</small>','pick',role,'slot empty',locked || role!=='bed' && s.duel);
  }).join('')+'</div>';
}
function dormPage() {
  return box(`<h3>后宅宿舍 · ${s.beds.length} / ${bedCount()}</h3>`+slots(s.beds,6,'bed')+
    hint('每楼心情 +10，经验 +20。点击已入住的舰娘可调离。'))+
    box('<h3>后宅餐桌</h3>'+hint(s.buff?s.buff.title+' ×'+s.buff.rate+' · 剩余 '+s.buff.left+' 楼，投喂将替换当前加成':'入住后可投喂美食')+
      '<div class="foods">'+FOOD.map(([name,cost,time,rate],i)=>button(`<i>${['🍛','🫖','🍡','🍱'][i]}</i><b>${name}</b><small>⛽${cost} · ${time} 楼 ×${rate}</small>`,'feed',i,'',!s.beds.length)).join('')+'</div>')+
    box('<div class="line" id="jobs"><h3>远征委托</h3>'+btn('一键收菜','harvest','','sm',!ready())+'</div>'+
    Array.from({length:3},(_,i)=>{
      const j=s.jobs[i];
      return j?`<div class="job"><div class="line">${j.team.map(n=>art(n)).join('')}${btn(j.end<=s.turn?'领取奖励':'剩 '+(j.end-s.turn)+' 楼','collect',i,'sm',j.end>s.turn)}</div>${gauge(j.duration+' 楼委托',Math.min(j.duration,s.turn-j.end+j.duration),j.duration)}</div>`:
        btn('＋ 派遣小队 · 空槽 0'+(i+1),'pick','job','empty wide');
    }).join(''));
}
const shopItems={
  gift:['阵营礼物','gift','N','对应阵营的舰娘好感 +8。'],
  mind:['心智单元包','mind','R','获得 50 心智单元，可用于心智突破或呼唤。'],
  ticket:['换装解锁券','ticket','SR','解锁一套普通衣装，誓约造型除外。'],
  ring:['誓约之戒','ring','SSR','与好感满 100 的舰娘缔结誓约。'],
  cruise:['海上双人游','fleet','SR','邀请一位舰娘乘游艇出海，心情恢复至 100。',{gold:1200}],
  tea:['花园下午茶','heart','N','两人享用花园茶点，受邀者心情 +30。',{gold:260}],
  album:['结婚纪念相册','gift','SSR','一起翻看港区旧相册，留下一条纪念动态。',{gems:20}],
  music:['星光音乐会','moon','R','邀请她去音乐厅听一场弦乐演奏，心情 +50。',{gold:600}]
};
const shelves=()=>s.line===PEACE?['tea','music','cruise','album']:['gift','mind','ticket','ring'];
const price=id=>shopItems[id][4] || GOODS[id][1];
function holiday(id,n) {
  const g=member(n);
  check(s.line===PEACE && shelves().includes(id),'仅限纪念货架');
  pay(price(id));
  g.mood=Math.min(100,g.mood+({cruise:100,tea:30,music:50,album:0})[id]);
  const title=shopItems[id][0];
  if(id==='album') post(n,'和指挥官翻着五年来的相册，还想再拍一张今天的合照。',{event:true});
  s.scene=[n];s.place=({tea:'皇家下午茶花园',music:'铁血啤酒音乐厅',cruise:'港外游艇',album:'顶层起居室'})[id];
  anchor(title+' · '+n,`【${title}｜${s.place}】我和${n}约好今天一起过。`,'她为这段独处时光准备了什么');
}
function stage(id) {
  const [,glyph,tier]=shopItems[id];
  return `<div class="shop-stage tier-${tier}"><small>${tier}</small>${icon(glyph)}</div>`;
}
function shopPage() {
  const holiday=s.line===PEACE;
  return `<div class="shop-hero">${art('明石',0,'mini')}<div><small>AKASHI ／ BOUTIQUE</small>
    <h2>${holiday?'度假纪念商店':'明石精品商会'}</h2><p>${holiday?'五周年 · 双人度假与纪念礼盒':'戒指 ×'+s.bag.ring+'　换装券 ×'+s.bag.ticket}</p></div></div>
    <div class="shop-grid">${shelves().map(id=>button(stage(id)+`<b>${shopItems[id][0]}</b><span>${costText(price(id))} ›</span>`,'product',id,'shop-card')).join('')}</div>`+
    (holiday?'':box('<h3>我的礼物</h3>'+Object.entries(s.bag.gifts).filter(([,v])=>v).map(([f,v])=>btn(f+' ×'+v+' · 送礼','present',f)).join('')+hint('购买阵营礼物后可在这里挑选收礼人。')));
}
function shopDrawer() {
  const id=ui.item;
  return stage(id)+'<h2>'+shopItems[id][0]+'</h2>'+hint(shopItems[id][3])+
    (id==='gift'?chips(Object.keys(factions),'giftFac',ui.giftFac):'')+
    btn((s.line===PEACE?'选择同行舰娘':'确认购买')+' · '+costText(price(id)),s.line===PEACE?'pick':'buy',s.line===PEACE?'holiday':id,'wide gold');
}
function fleetPage() {
  const {power,need,boss,cost}=stats();
  return box(`<small>${mission()}</small><h3>${boss?'旗舰 BOSS':'道中节点'} · ⛽ ${cost}</h3>`+
    gauge('章节进度',s.node-1,3)+`<b>战力 ${power} ／ 威胁 ${need}</b>`+hint(s.report)+
    (s.duel?row(btn('决战胜利','won','','gold'),btn('撤退','lost')):
      btn(boss?'高练度扫荡':'出击','sortie','','wide primary',boss && power<need)+
      (boss?btn('⚔️ 切入正文亲手指挥决战','duel','','gold wide'):'')))+
    (s.duel?'':row(btn('一键最优编成','best'),btn('清空编队','clear')))+
    s.fleet.map((list,i)=>box(`<h3>${i?'前排先锋':'后排主力'}　${list.length} / 3</h3>`+slots(list,3,'line'+i))).join('');
}
function portPage() {
  return segments(['设施','后宅 & 委托','明石商会','舰队出击'],'farm',ui.farm)+
    [buildingPage,dormPage,shopPage,fleetPage][ui.farm]();
}

const pickModes={bed:'安排入住',job:'派遣小队',line0:'编入主力',line1:'编入先锋',call:'定向呼唤',group:'创建群聊',mention:'@ 成员',holiday:'邀请同行',gift:'挑选收礼人'};
function busy(n) {
  if(s.beds.includes(n))return '🏠 后宅中';
  if(s.jobs.some(j=>j.team.includes(n)))return '🧭 委托中';
  return s.fleet.flat().includes(n)?'⚔️ 编队中':'';
}
function pickable(n,mode) {
  if(mode==='call')return !active(n);
  if(!active(n))return false;
  if(mode==='mention')return thread(ui.thread).members.includes(n);
  if(mode==='gift')return ships[n].faction===ui.giftFac && s.people[n].fav<100;
  return !mode.startsWith('line') || rowOf(n)===+mode.at(-1);
}
function picker() {
  const mode=ui.mode, list=filterNames(ui.query,ui.filter).filter(n=>pickable(n,mode));
  const strict=['bed','line0','line1','job'].includes(mode);
  const cards=list.map(n=>{
    const job=busy(n),blocked=strict && job,chosen=ui.chosen.includes(n);
    return button(art(n)+`<b>${n}</b><small>${ships[n].hull} · Lv.${s.people[n].lv}</small>`+
      (job?`<span class="busy">${job}${blocked?' · 调离':''}</span>`:'')+(chosen?'<i>✓</i>':''),
      blocked?'release':'choose',n,'card'+(chosen?' sel':''));
  }).join('');
  return `<div class="picker">${mode==='group'?input('group','群名称',ui.group):''}${search('query',ui.query)}
    ${mode==='gift'?'':chips(factionList,'filter',ui.filter)}
    <div class="pickgrid" data-scroll="people">${cards || hint('没有符合条件的舰娘')}</div>
    ${mode==='job'?segments(['3 楼','5 楼','8 楼'],'duration',ui.duration):''}
    ${btn(pickModes[mode]+' · 已选 '+ui.chosen.length+(mode==='job'?' / 2～4 人':''),'confirm','','wide primary',ui.chosen.length<(mode==='job'?2:1))}</div>`;
}
function pickSheet(mode) {
  ui.sheet='picker';ui.mode=mode;ui.query=ui.group='';ui.chosen=[];ui.filter='全部阵营';ui.duration=0;
}
function choose(n) {
  check(pickable(n,ui.mode),'当前无法选择这位舰娘');
  if(ui.chosen.includes(n)) ui.chosen=ui.chosen.filter(v=>v!==n);
  else if(ui.mode==='group' || ui.mode==='job') {
    check(ui.mode!=='job' || ui.chosen.length<4,'每队最多 4 人');
    ui.chosen.push(n);
  } else ui.chosen=[n];
}
function release(n) {
  if(s.beds.includes(n))rest(n);
  else if(s.fleet.flat().includes(n))formation(...s.fleet.map(r=>r.filter(x=>x!==n)));
  else {
    const index=s.jobs.findIndex(j=>j.team.includes(n));
    check(index!==-1,'委托已结束');
    if(s.jobs[index].end<=s.turn)collect(index);
    else s.jobs.splice(index,1);
  }
}
