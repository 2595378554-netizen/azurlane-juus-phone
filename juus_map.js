const ISLAND = [
  ['指挥官大楼','办公室核对日程／顶层露台吹风',177,129,'中枢'],
  ['船坞与战术室','整理航海图／在码头等人',302,207,'船坞'],
  ['明石商店街与食堂','排队买限量面包／在食堂试菜',185,235,'商店街'],
  ['誓约礼堂','排练钢琴曲／布置花门',82,178,'礼堂'],
  ['白鹰海滨游乐园','试坐过山车／在拍海景照',62,66,'白鹰'],
  ['皇家下午茶花园','等茶出炉／修剪蔷薇',177,39,'皇家'],
  ['重樱神社温泉','泡温泉／在神社抽签',290,70,'重樱'],
  ['铁血啤酒音乐厅','调试琴弦／在露台听歌',294,307,'铁血'],
  ['东煌美食街','等一笼点心／在茶馆打牌',177,335,'东煌'],
  ['鸢尾花房','浇花／挑选花束',62,280,'鸢尾']
];
const CITY_MAP = [
  ['家','等外卖／在客厅选电影',178,136,'家'],
  ['大型生鲜商超','挑选晚餐食材／逛烘焙柜台',65,53,'商超'],
  ['都市商业步行街','看橱窗／在试衣间排队',288,54,'步行街'],
  ['海滨长廊','散步听潮／借共享单车',275,228,'长廊'],
  ['私房产业据点','整理专利申请／在茶水间休息',76,221,'产业']
];
const colors = ['#71bdff','#b99dfa','#ff91ac','#fa7c74','#55e3c4','#b5dcfd',
                '#80d6a3','#f0ba79','#f39094','#f199d1','#f1d984','#98cad4'];
const tint = n => colors[Object.keys(factions).indexOf(ships[n].faction)];
const beaconPeriod = () => 7-s.buildings[0];
function refreshBeacon(target,charge=false) {
  const pool = names.filter(n => !active(n));
  check(modern(),'仅在现实可用');
  if (!pool.length) return;
  if (target) {
    check(pool.includes(target),'请选择未降临的舰娘');
    pay({mind:30});
  } else if (charge) {
    check(s.charge > 0,'需要本源共鸣充能');
    s.charge--;
  }
  s.calledAt = s.turn;
  s.beacon = {name:target || pick(pool), region:1+Math.floor(Math.random()*4)};
}
function regions() {
  const list = modern() ? CITY_MAP : ISLAND;
  const pool = contacts().filter(n => !s.jobs.some(j => j.team.includes(n)));
  const zones = list.map(([title,acts,x,y,short],i) => ({
    title:modern() && !i ? home() : title, short,x,y, residents:[],
    activity:acts.split('／')[(s.turn+i)%2]
  }));
  const offset = s.turn*7 % (pool.length || 1);
  for (let i=0; i<Math.min(pool.length,zones.length*3); i++) {
    zones[(i+s.turn)%zones.length].residents.push(pool[(i+offset)%pool.length]);
  }
  return zones;
}
function visit(i,n) {
  const zone = regions()[i];
  if (n) check(zone.residents.includes(n),'她已经去了别处');
  s.scene = n ? [n] : zone.residents;
  s.place = zone.title;
  const sight = s.scene.length ? s.scene.join('、') + '正在' + zone.activity + '。' : '';
  anchor('前往' + s.place, `【前往｜${s.place}】我来到${s.place}。${sight}`,
    n ? '她看到我会怎么招呼，想聊些什么' : '这里正发生什么，接下来会遇到谁');
}
function welcome() {
  const b = s.beacon;
  check(modern() && b && !active(b.name),'暂无待接引信号');
  const place = CITY_MAP[b.region][0];
  arrive(b.name);
  s.place = place; s.scene = [b.name];
  anchor('跨维重逢 · '+b.name, `【出门接引｜跨维重逢】我循着魔方波动赶到${place}，终于见到刚刚降临现实的${b.name}。`,
    '她怎样认出我，又会如何面对这座陌生城市');
}
function chart(zones, current) {
  const landscape = modern() ?
    '<path fill="#174b61" d="M0 0H360V175L275 186 210 257 115 280H0Z"/><path stroke="#72c4cd" stroke-width="4" fill="none" d="M0 27L124 120 245 79 360 138 M136 0L210 170 130 280 M0 180L180 136 283 230"/>' :
    '<path fill="#145265" stroke="#51bdc7" stroke-width="2" d="M26 39Q140 0 208 21T315 52L346 135 316 177 349 270 262 336 136 358 36 317 8 211 47 150Z"/><path fill="#0a3851" d="M342 151l-99 15 52 49 55 34Z"/>';
  const pins = zones.map(({x,y,short,residents},i) => {
    const b = s.beacon?.region === i, accent = b ? tint(s.beacon.name) : current===i ? '#ffdd8c' : '#74dae5';
    const caption = b ? '⚡ 波动' : residents.length ? clip(residents[0],5) + (residents.length>1?' +'+(residents.length-1):'') : '·';
    return `<g data-act="region" data-v="${i}" tabindex="0" role="button" aria-label="${zones[i].title}" transform="translate(${x} ${y})">
      <circle r="34" fill="${accent}" opacity=".14"/><rect x="-47" y="-23" width="94" height="46" rx="10" fill="#08223d" stroke="${accent}"/>
      <text text-anchor="middle" y="-4" fill="${accent}" font-size="14" font-weight="bold">${short}</text>
      <text text-anchor="middle" y="13" fill="#e0f4ff" font-size="11">${caption}</text></g>`;
  }).join('');
  return `<svg class="map" viewBox="0 0 360 ${modern()?280:378}" xmlns="http://www.w3.org/2000/svg">
    ${landscape}<path d="M${zones.map(z=>z.x+' '+z.y).join('L')}Z" stroke="#9fd5ce" stroke-dasharray="4 6" fill="none" opacity=".6"/>
    ${pins}</svg>`;
}
