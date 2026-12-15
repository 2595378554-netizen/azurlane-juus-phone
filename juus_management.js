const ready = () => s.jobs.some(j=>j.end<=s.turn);
function buildingPage() {
  const outputText = ['全局产出 ×'+(1+(s.buildings[0]-1)*.25)+(modern()?' · '+bedCount()+' 床 · 每 '+beaconPeriod()+' 楼刷新信标':''),
    '每楼物资 +'+output().gold,'每楼石油 +'+output().oil+' · 上限 '+oilCap(),'每楼心智 +'+output().mind+' · 四级起有机会产出红尖尖'];
  return facilities().map((title,i)=>{
    const lv = s.buildings[i];
    return box(`<div class="kicker">FACILITY ／ 0${i+1}</div><h3>${title}　Lv.${lv}</h3>`+hint(outputText[i])+
      btn(lv===5?'已满级':'升级 · 🪙'+(800*lv)+' 💠'+(10*lv),'upgrade',i,'wide primary',lv===5));
  }).join('');
}
function dormPage() {
  const pool = names.filter(idle);
  return box(`<h3>后宅 · ${s.beds.length} / ${bedCount()} 床</h3>`+
    hint('每楼心情 +10、经验 +20。点击床位离开，重新投喂会替换当前料理。')+
    s.beds.map(n=>btn(n+' · Lv.'+s.people[n].lv+' · 心情 '+s.people[n].mood+' ×','rest',n,'wide')).join('')+
    select('tenant',pool)+btn('安排入住','bed','','wide',!pool.length || s.beds.length===bedCount()))+
    box('<h3>后宅餐桌</h3>'+hint(s.buff?s.buff.title+' ×'+s.buff.rate+' · 剩余 '+s.buff.left+' 楼':'暂无加成')+
      FOOD.map(([title,cost,time,rate],i)=>btn(`${title}　⛽${cost} · ${time} 楼 ×${rate}`,'feed',i,'wide')).join(''));
}
function jobPage() {
  return hint('每槽 2～4 人 · 按住 Ctrl 或在手机上多选')+s.jobs.map((j,i)=>box('<b>'+j.team.join('、')+'</b>'+
    btn(j.end<=s.turn?'🔴 领取委托奖励':'剩余 '+(j.end-s.turn)+' 楼','collect',i,'wide',j.end>s.turn))).join('')+
    (s.jobs.length<3?box(`<h3>空余委托槽 · ${3-s.jobs.length}</h3>`+select('crew',names.filter(idle),null,true)+
      row(...[3,5,8].map(n=>btn(n+' 楼派遣','job',n)))):'');
}
function shopPage() {
  return box('明石精品商会'+hint('持有 💍'+s.bag.ring+' · 👗'+s.bag.ticket)+
    Object.entries(GOODS).map(([id,[what,cost]])=>(id==='gift'?select('giftFac',Object.keys(factions)):'')+
      btn(what+' ／ '+moneyText(cost),'buy',id,'wide',id==='ticket' && s.line===PEACE)).join('')+
      hint(Object.entries(s.bag.gifts).map(([k,v])=>k+' ×'+v).join(' · ') || '暂无阵营礼物'));
}
function farmPage() {
  return segments(['设施','后宅','委托'+(ready()?' 🔴':''),'明石商会'],'farm',ui.farm)+
    [buildingPage,dormPage,jobPage,shopPage][ui.farm]();
}
function fleetPage() {
  const {power,need,boss,cost} = stats();
  const slots = s.fleet.map((list,i)=>{
    const pool = names.filter(n => idle(n) && rowOf(n)===i);
    return box(`<h3>${i?'前排先锋':'后排主力'}　${list.length} / 3</h3>`+
      list.map(n=>btn(`${n} · ${ships[n].hull}　Lv.${s.people[n].lv}　心情${s.people[n].mood} ×`,'leave',n,'wide')).join('')+
      (list.length===3?'':select('line'+i,pool)+btn('加入编队','join',i,'wide',!pool.length)));
  }).join('');
  return box('<div class="kicker">'+mission()+'</div><h3>'+(boss?'旗舰 BOSS':'道中节点')+' · ⛽ '+cost+'</h3>'+
    `<p>战力 ${power} ／ 威胁 ${need}</p>`+hint(s.report)+
    (s.duel ? row(btn('决战胜利','won','','gold'),btn('撤退','lost')) :
      btn(boss?'高练度扫荡':'出击','sortie','','wide primary',boss && power<need)+
      (boss?btn('⚔️ 切入正文亲手指挥决战','duel','','gold wide'):'')))+
    (s.duel?'':row(btn('一键最优编成','best'),btn('清空编队','clear'))+slots);
}
