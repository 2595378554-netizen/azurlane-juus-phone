const ISLAND = [
  ['指挥官大楼','在办公室核对日程／在顶层观景露台吹海风',500,473,'中枢'],
  ['白鹰海滨游乐园','试坐摩天轮／在阳光沙滩栈桥拍海景',185,193,'白鹰'],
  ['皇家下午茶花园','在玫瑰亭里品大吉岭红茶／修剪蔷薇花廊',515,147,'皇家'],
  ['重樱神社温泉','在樱花露天温泉泡汤／在神社朱红鸟居抽签',825,220,'重樱'],
  ['誓约礼堂','在悬崖白教堂排练钢琴／打理花门丝带',155,526,'礼堂'],
  ['船坞与战术室','检查舰装整备／在深水码头吹海风等人',840,526,'船坞'],
  ['明石商店街与食堂','在猫耳商铺淘限定货／在海军食堂试吃新品',495,780,'商店街'],
  ['鸢尾花房','在玻璃花房浇灌薰衣草／挑选礼拜花束',160,900,'鸢尾'],
  ['东煌美食街','在运河画舫等一笼点心／在临水茶楼对弈',500,1086,'东煌'],
  ['铁血啤酒音乐厅','在哥特音乐厅调试琴弦／在河畔露台小酌',835,906,'铁血']
];
const CITY_MAP = [
  ['指挥官的家','等外卖／在客厅选电影',265,575,'家'],
  ['大型生鲜商超','在玻璃穹顶生鲜商场挑晚餐食材／在社区公园散步',175,280,'商超'],
  ['都市商业步行街','在现代百货试衣服／在喷泉广场等轻轨',795,266,'步行街'],
  ['私房产业据点','在滨水玻璃科技园处理跨维专利／在河畔咖啡露台小憩',175,986,'产业'],
  ['海滨长廊','沿着海湾木栈道看白帆／在红白灯塔下吹晚风',680,1080,'长廊']
];
const homes=[[265,575],[680,545],[785,685]];
const colors=['#71bdff','#b99dfa','#ff91ac','#fa7c74','#55e3c4','#b5dcfd','#80d6a3','#f0ba79','#f39094','#f199d1','#f1d984','#98cad4'];
const tint=n=>colors[Object.keys(factions).indexOf(ships[n].faction)];
const beaconPeriod=()=>7-s.buildings[0];
function refreshBeacon(target,charge=false) {
  const pool=names.filter(n=>!active(n));
  check(modern(),'仅在现实可用');
  if (!pool.length) return;
  if(target) {check(pool.includes(target),'请选择未降临的舰娘');pay({mind:30});}
  else if(charge) {check(s.charge>0,'需要本源共鸣充能');s.charge--;}
  s.calledAt=s.turn;
  s.beacon={name:target || pick(pool),region:1+Math.floor(random()*4)};
}
function regions() {
  const list=modern()?CITY_MAP:ISLAND;
  const pool=contacts().filter(n=>!s.jobs.some(j=>j.team.includes(n)) && !s.beds.includes(n));
  const zones=list.map(([title,acts,x,y,short],i)=>{
    if(modern() && !i) {
      title=home();
      [x,y]=homes[Math.floor((s.buildings[0]-1)/2)];
    }
    return {title,short,x,y,residents:[],activity:acts.split('／')[(s.turn+i)%2]};
  });
  const offset=s.turn*7%(pool.length || 1);
  for(let i=0;i<Math.min(pool.length,zones.length*3);i++)
    zones[(i+s.turn)%zones.length].residents.push(pool[(i+offset)%pool.length]);
  return zones;
}
function visit(i,n) {
  const zone=regions()[i];
  if(n) check(zone.residents.includes(n),'她已经去了别处');
  s.scene=n?[n]:zone.residents;
  s.place=zone.title;
  const sight=s.scene.length?s.scene.join('、')+'正在'+zone.activity+'。':'';
  anchor('前往'+s.place,`【前往｜${s.place}】我来到${s.place}。${sight}`,
    n?'她看到我会怎么招呼，想聊些什么':'这里正发生什么，接下来会遇到谁');
}
function welcome() {
  const b=s.beacon;
  check(modern() && b && !active(b.name),'暂无待接引信号');
  const place=CITY_MAP[b.region][0];
  arrive(b.name);
  s.place=place;s.scene=[b.name];
  anchor('跨维重逢 · '+b.name,`【出门接引｜跨维重逢】我循着魔方波动赶到${place}，终于见到刚刚降临现实的${b.name}。`,
    '她怎样认出我，又会如何面对这座陌生城市');
}

const hourOfDay=()=>Number(s.time.match(/(\d{1,2})[:：]\d{2}/)?.[1] ?? (dark?21:9));
const clockText=()=>s.time.match(/\d{1,2}[:：]\d{2}/)?.[0] || s.time;
const newMap=()=>({day:'自动',faces:true,tags:true,signal:true,x:0,y:0,k:1});
let chart=newMap();
const chartKey=()=> 'az_juus_chart_v2_'+s.line;
function loadChart(){
  chart={...newMap(),...stored(chartKey(),{})};
}
function saveChart(){
  try{P.localStorage.setItem(chartKey(),JSON.stringify(chart));}
  catch(e){notice('浏览器未允许保存地图视图，当前会话仍可使用');}
}
const backgroundFile=()=>{
  const night=chart.day==='自动' ? hourOfDay()>=18 || hourOfDay()<6 : chart.day==='夜景';
  return 'maps/'+(modern()?'city':'port')+'-'+(night?'night':'day')+'.webp';
};
function regionInfo() {
  const z=regions()[ui.region];
  const activities=(modern()?CITY_MAP:ISLAND)[ui.region][1];
  return `<h3>${z.title}</h3>`+hint(z.residents.length?'正在'+z.activity:activities+' · 暂无人驻留')+
    '<div class="residents">'+z.residents.map(n=>button(art(n)+n,'visit',n,n===ui.focus?'on':'')).join('')+'</div>'+
    btn('前往此处切入正文','visit','','wide primary');
}
function signalCard() {
  const b=s.beacon;
  return !modern() || contacts().length===names.length?'':box('<h3>⚡ 跨维魔方信标</h3>'+
    (b?button(art(b.name)+`<span>${ships[b.name].faction} · ${b.name}<br>${CITY_MAP[b.region][0]} ›</span>`,'region',b.region,'th')+
      btn('出门接引','welcome','','wide gold'):hint('暂无信号'))+
    hint('下次刷新 · '+Math.max(0,s.calledAt+beaconPeriod()-s.turn)+' 楼后')+
    row(btn('定向呼唤 💠30','pick','call'),btn('共鸣刷新 ×'+s.charge,'pulse','','',!s.charge)));
}
function mapPage() {
  const pins=regions().map(({short,x,y,residents,title},i)=>{
    const beacon=s.beacon?.region===i && chart.signal;
    return `<foreignObject x="${x-145}" y="${y-139}" width="290" height="278" data-xy="${x},${y}">
      <div class="pin" xmlns="http://www.w3.org/1999/xhtml">
      ${button(`<span class="zmp-plaque ${ui.region===i?'here':''}" ${chart.tags?'':'hidden'}>${short}</span>
       <span class="pinpoint"></span>${beacon?'<span class="pulse">⚡ 跨维波动</span>':''}`,'region',i,'target')}
      ${chart.faces?'<div class="faces">'+residents.map(n=>button(art(n), 'resident',i+':'+n)).join('')+'</div>':''}
      </div></foreignObject>`;
  }).join('');
  return `<div class="line map-head"><b>${modern()?'都市生活圈':'太平洋港区'}</b>${chips(['自动','白昼','夜景'],'light',chart.day)}</div>
    <div class="zmp-wrap"><div class="canvas">${picture([backgroundFile()],'basemap',false)}
    <svg viewBox="0 0 1000 1333" xmlns="http://www.w3.org/2000/svg" id="chart">${pins}</svg></div></div>
    <div class="map-tools">${Object.entries({faces:'头像',tags:'铭牌',signal:'信标'}).filter(([k])=>modern() || k!=='signal')
      .map(([k,v])=>btn(v,'layer',k,chart[k]?'on':'')).join('')}
    <div class="zmp-scale">${btn('＋','zoom','in')}${btn('−','zoom','out')}${btn('复位','zoom','reset')}</div></div>`+signalCard()+box(regionInfo());
}
function mapTransform() {
  const canvas=$('.canvas');
  const {k}=chart;
  chart.x=clamp(chart.x,1-k,0);chart.y=clamp(chart.y,1-k,0);
  canvas.style.transform=`translate(${100*chart.x}%,${100*chart.y}%) scale(${k})`;
  canvas.style.setProperty('--pinScale',Math.max(.42,1/k));
}
function zoom(f,x=.5,y=.5) {
  const prev=chart.k;
  chart.k=clamp(prev*f,1,4);
  chart.x=x+(chart.x-x)*chart.k/prev;chart.y=y+(chart.y-y)*chart.k/prev;
  mapTransform();
}
function bindMap() {
  const wrap=$('.zmp-wrap');
  mapTransform();
  const pts=new Map();
  let moved=0;
  const middle=()=>{
    const [a,b=a]=pts.values();
    return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])];
  };
  wrap.addEventListener('wheel',e=>{
    e.preventDefault();
    const r=wrap.getBoundingClientRect();
    zoom(Math.exp(-e.deltaY*.0015),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
    saveChart();
  },{passive:false});
  wrap.addEventListener('pointerdown',e=>{
    if(!pts.size) moved=0;
    pts.set(e.pointerId,[e.clientX,e.clientY]);
    e.target.setPointerCapture(e.pointerId);
    wrap.classList.add('dragging');
  });
  wrap.addEventListener('pointermove',e=>{
    if(!pts.has(e.pointerId)) return;
    const [x,y,d]=middle(),r=wrap.getBoundingClientRect();
    pts.set(e.pointerId,[e.clientX,e.clientY]);
    const [u,v,l]=middle();
    moved+=Math.hypot(u-x,v-y)+Math.abs(d-l);
    chart.x+=(u-x)/r.width;chart.y+=(v-y)/r.height;
    zoom(d && l?l/d:1,(u-r.left)/r.width,(v-r.top)/r.height);
  });
  const end=e=>{
    if(pts.delete(e.pointerId) && !pts.size){
      wrap.classList.remove('dragging');
      if(moved>5)saveChart();
    }
  };
  for(const event of ['pointercancel','pointerup','lostpointercapture'])wrap.addEventListener(event,end);
  wrap.addEventListener('click',e=>{if(moved>5 && e.detail)e.stopPropagation();},true);
}

function changeLight(mode) {
  chart.day=mode;
  saveChart();
  const canvas=$('.canvas');
  const old=$('.basemap');
  if(!old || !old.dataset.files || !old.complete) {draw();return;}
  root.querySelectorAll('[data-act="light"]').forEach(el=>el.classList.toggle('on',el.dataset.v===mode));
  if(old.dataset.files===backgroundFile())return;
  old.classList.remove('basemap');
  old.classList.add('previous');
  old.insertAdjacentHTML('afterend',picture([backgroundFile()],'basemap',false));
  const next=canvas.querySelector('.basemap');
  next.addEventListener('load',()=>setTimeout(()=>old.remove(),430),{once:true});
}
