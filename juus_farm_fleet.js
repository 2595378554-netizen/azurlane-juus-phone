const MONEY = {gold:'物资',oil:'石油',mind:'心智魔方',gems:'红尖尖'};
const FOOD = [['海军咖喱',30,3,2],['皇家茶点',45,4,2.5],['重樱羊羹',60,5,3],['东煌满汉全席',100,8,4]];
const GOODS = {ring:['💍 誓约之戒',{gems:100}],ticket:['👗 换装解锁券',{gems:25}],
  mind:['心智魔方 ×50',{gold:900}],gift:['🎁 阵营礼物',{gold:260}]};
const home = () => ['温馨单身公寓','温馨单身公寓','江景复式大平层','江景复式大平层','私家海滨庄园'][s.buildings[0]-1];
const facilities = () => modern() ? [home(),'跨维专利公司','家庭料理厨房','心智科研院'] :
  ['指挥中枢','商业中心','储油与后勤中心','心智科研院'];
const bedCount = () => modern() ? s.buildings[0]+1 : 6;
const oilCap = () => 600 + 400*s.buildings[2];
function output() {
  const [base,market,oil,lab] = s.buildings, rate = 1 + (base-1)*.25;
  return {gold:Math.round(140*market*rate),oil:Math.round(24*oil*rate),mind:Math.round(4*lab*rate)};
}
function gain(reward) {
  for (const [k,v] of Object.entries(reward)) s.funds[k] += v;
  s.funds.oil = Math.min(oilCap(),s.funds.oil);
}
function upgrade(i) {
  const lv = s.buildings[i], oldHome = home();
  check(lv < 5,'已满级');
  pay({gold:lv*800,mind:lv*10});
  s.buildings[i]++;
  if (modern() && home()!==oldHome && (s.place===oldHome || s.place.startsWith(oldHome+' · '))) {
    s.place=home();
    if(s.event.startsWith('前往'+oldHome))s.event='';
  }
  if (lv >= 3) celebrate('', facilities()[i] + ' Lv.' + (lv+1) + ' 落成');
}
function buy(id, faction) {
  if (id === 'gift') check(Object.hasOwn(factions,faction),'请选择阵营');
  pay(GOODS[id][1]);
  if (id === 'mind') gain({mind:50});
  else if (id === 'gift') s.bag.gifts[faction] = (s.bag.gifts[faction] || 0)+1;
  else s.bag[id]++;
}
function serve(i) {
  check(s.beds.length, '请先安排入住');
  const [title,cost,left,rate] = FOOD[i];
  pay({oil:cost});
  s.buff = {title,left,rate};
}
const idle = n => active(n) && !s.jobs.some(j => j.team.includes(n)) &&
  !s.beds.includes(n) && !s.fleet.flat().includes(n);
function rest(n) {
  if (s.beds.includes(n)) { s.beds.splice(s.beds.indexOf(n),1); return; }
  check(idle(n) && s.beds.length < bedCount(),'需要空床与闲置舰娘');
  s.beds.push(n);
}
function dispatch(team,duration) {
  check(s.jobs.length < 3 && [3,5,8].includes(duration),'委托栏已满或时长有误');
  check(team.length >= 2 && team.length <= 4 && unique(team).length === team.length && team.every(idle),
    '需派遣 2～4 位不同的闲置舰娘');
  s.jobs.push({team,duration,end:s.turn+duration});
}
function collect(i) {
  const job = s.jobs[i];
  check(job && job.end <= s.turn,'委托尚未到期');
  const bonus = random() < .5, f = ships[pick(job.team)].faction;
  gain({gold:200*job.duration,mind:6*job.duration,gems:bonus ? 10 : 0});
  if (!bonus) s.bag.gifts[f] = (s.bag.gifts[f] || 0)+1;
  job.team.forEach(n => xp(n,25*job.duration));
  s.jobs.splice(i,1);
  return `物资 +${200*job.duration} · 心智魔方 +${6*job.duration} · ${bonus?'红尖尖 +10':f+'礼物 +1'}`;
}
function tick() {
  s.turn++;
  s.event = '';
  gain(output());
  if (s.buildings[3] >= 4 && s.turn%3 === 0 && random() < .45) gain({gems:5});
  for (const n of s.beds) {
    const g = member(n);
    g.mood = Math.min(100,g.mood+10);
    xp(n,20*(s.buff?.rate ?? 1));
  }
  if (s.buff && !--s.buff.left) s.buff = null;
  if (modern() && s.turn - s.calledAt >= beaconPeriod()) refreshBeacon();
}
const TYPES = [['战列','战列舰','战巡','航战','航母','轻航','维修','潜母','风帆M','风帆主力'],
               ['驱逐','轻巡','重巡','超巡','运输','风帆V','风帆S','风帆先锋']];
const rowOf = n => TYPES.findIndex(row => row.includes(ships[n].hull));
function formation(back,front) {
  check(!s.duel, '请先确认决战战果');
  const all = [...back,...front], prev = s.fleet.flat();
  check(unique(all).length === all.length, '不能重复编入同一位舰娘');
  [back,front].forEach((line,i) => {
    check(line.length <= 3 && line.every(n => active(n) && rowOf(n) === i && (idle(n) || prev.includes(n))),
      '编队槽位不符或成员正在忙碌');
  });
  s.fleet = [back,front];
}
function best() {
  const pool = contacts().filter(n => idle(n) || s.fleet.flat().includes(n))
    .sort((a,b) => s.people[b].lv - s.people[a].lv || s.people[b].mood - s.people[a].mood);
  formation(...[0,1].map(i => pool.filter(n => rowOf(n) === i).slice(0,3)));
}
const SEAS = ['近岸航路','珊瑚海峡','远洋群岛','夜航灯塔','风暴边缘','深蓝回廊'];
const mission = () => `${modern()?'隐秘跨维裂隙':s.line===PEACE?'联合演习':'海域'} ${s.chapter}-${s.node} · ${SEAS[s.chapter-1]}`;
function stats() {
  const team = s.fleet.flat(), boss = s.node === 3;
  const levels = team.reduce((v,n) => v + s.people[n].lv,0);
  const spirit = team.reduce((v,n) => v + s.people[n].mood,0) / (team.length || 1);
  const mix = unique(team.map(n => ships[n].hull)).length;
  const power = Math.round(levels * (1 + .04*mix) * (.65 + spirit*.0035));
  const need = 145 + (s.chapter-1)*86 + (boss ? 220 : (s.node-1)*45);
  return {team,boss,power,need,cost:boss ? 45 : 20};
}
function sortie(story=false) {
  check(!s.duel, '请先确认决战战果');
  const {team,boss,power,need,cost} = stats();
  check(s.fleet.every(row => row.length), '主力、先锋各需至少一人');
  check(!story || boss, '抵达关底后才能切入正文');
  check(!boss || story || power >= need, '练度不足以扫荡，请调整编队或亲手指挥');
  pay({oil:cost});
  const where = mission();
  if (story) {
    s.place = where; s.scene = team;
    s.duel = {team,where};
    anchor(where+' · 旗舰决战', `【${where}｜旗舰决战】主力：${s.fleet[0].join('、')}｜先锋：${s.fleet[1].join('、')}。舰队战力 ${power}，对方威胁 ${need}。${modern()?'在远离人群的裂隙内隐秘行动。':''}我接过指挥权。`,
      '此刻海况有什么变化，旗舰会如何回应我的第一道指令');
    s.report = '已切入正文，决战结束后请确认战果。';
    return;
  }
  finish(team,where,power >= need);
}
function finish(team,where,won) {
  const boss = s.node === 3, exp = won ? boss ? 150 : 70 : 20;
  team.forEach(n => { xp(n,exp); s.people[n].mood = Math.max(0,s.people[n].mood-10); });
  s.report = where + (won?' · 胜利':' · 撤退') + '｜全员经验 +' + exp;
  if (!won) return;
  const drops = {gold:180*s.chapter,mind:boss ? 26 : 10,gems:random()<.2 ? 8 : 0};
  gain(drops);
  s.report += `｜物资 +${drops.gold} · 心智魔方 +${drops.mind} · 红尖尖 +${drops.gems}`;
  if (!boss) s.node++;
  else {
    if (s.chapter < SEAS.length) s.chapter++;
    else s.report += '｜全海域通关，可重巡终章';
    s.node = 1;
  }
}
function confirmDuel(won) {
  check(s.duel,'无待结算的决战');
  finish(s.duel.team,s.duel.where,won);
  s.duel = null;
  s.event = '';
}
