const ISLAND = [
  ['指挥官大楼','在办公室核对日程／在顶层观景露台吹海风',500,473,'中枢','command'],
  ['白鹰海滨游乐园','试坐摩天轮／在阳光沙滩栈桥拍海景',185,193,'白鹰','pier'],
  ['皇家下午茶花园','在玫瑰亭里品大吉岭红茶／修剪蔷薇花廊',515,147,'皇家','garden'],
  ['重樱神社温泉','在樱花露天温泉泡汤／在神社朱红鸟居抽签',825,220,'重樱','sakura'],
  ['誓约礼堂','在悬崖白教堂排练钢琴／打理花门丝带',155,526,'礼堂','chapel'],
  ['船坞与战术室','检查舰装整备／在深水码头吹海风等人',840,526,'船坞','dock'],
  ['明石商店街与食堂','在猫耳商铺淘限定货／在海军食堂试吃新品',495,780,'商店街','market'],
  ['鸢尾花房','在玻璃花房浇灌薰衣草／挑选礼拜花束',160,900,'鸢尾','iris'],
  ['东煌美食街','在运河画舫等一笼点心／在临水茶楼对弈',500,1086,'东煌','canal'],
  ['铁血啤酒音乐厅','在哥特音乐厅调试琴弦／在河畔露台小酌',835,906,'铁血','concert']
];
const CITY_MAP = [
  ['指挥官的家','等外卖／在客厅选电影',265,575,'家','flat'],
  ['大型生鲜商超','在玻璃穹顶生鲜商场挑晚餐食材／在社区公园散步',175,280,'商超','grocery'],
  ['都市商业步行街','在现代百货试衣服／在喷泉广场等轻轨',795,266,'步行街','avenue'],
  ['私房产业据点','在滨水玻璃科技园处理跨维专利／在河畔咖啡露台小憩',175,986,'产业','campus'],
  ['海滨长廊','沿着海湾木栈道看白帆／在红白灯塔下吹晚风',680,1080,'长廊','shore']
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

// 每条世界线只检索自己开放的地点。优先匹配明确给出的大区，再找最长的房间名或别名。
function locatePlace(zones,place) {
  const area=zones.find(z=>place.includes(z.title)) ||
    zones.find(z=>z.aliases.some(word=>place.includes(word)));
  let found=area?{zone:area}:null, score=0;
  for(const zone of area?[area]:zones) {
    for(const spot of zone.spots) {
      for(const word of spot.words) {
        if(word.length>score && place.includes(word)) {
          found={zone,spot};score=word.length;
        }
      }
    }
  }
  return found;
}
const areaAliases={
  command:['指挥部','指挥官大楼'],pier:['白鹰游乐园'],garden:['皇家花园'],sakura:['重樱神社','重樱温泉'],
  chapel:['白教堂','誓约礼堂'],dock:['船坞'],market:['明石商店街'],iris:['鸢尾花园'],
  canal:['东煌美食街'],concert:['铁血音乐厅'],grocery:['生鲜商超'],avenue:['商业步行街'],
  campus:['科技园','产业据点'],shore:['海滨婚礼堂','海滨长廊']
};
function regions() {
  const list=modern()?CITY_MAP:ISLAND;
  const zones=list.map(([title,acts,x,y,short,id],i)=>{
    const aliases=areaAliases[id] || [];
    if(modern() && !i) {
      const tier=Math.floor((s.buildings[0]-1)/2);
      title=home(); [x,y]=homes[tier];
      id=['flat','loft','manor'][tier];
    }
    const spots=ATLAS[id].map(([title,x,y,activity,...keywords])=>({
      title,x,y,activity,words:[title,...keywords],residents:[]
    }));
    const zone={i,id,title,short,x,y,spots,residents:[],activity:acts.split('／')[(s.turn+i)%2],
      aliases:modern() && !i?['指挥官的家','家中','家里',title.slice(2)]:aliases};
    // 同一信标在刷新前始终落在同一地点，兼容仅保存 region 的旧信标。
    if(s.beacon?.region===i)zone.signal=spots[(names.indexOf(s.beacon.name)+s.calledAt)%spots.length];
    return zone;
  });
  const here=locatePlace(zones,s.place);
  const pool=contacts().filter(n=>!s.jobs.some(j=>j.team.includes(n)) && !s.beds.includes(n));
  const present=here?s.scene.filter(n=>pool.includes(n)):[];
  function station(zone,n,spot) {
    zone.residents.push(n);
    spot.residents.push(n);
  }
  if(here) {
    here.zone.here=true;
    if(here.spot)here.spot.here=true;
    present.forEach((n,i)=>station(here.zone,n,here.spot || here.zone.spots[i%here.zone.spots.length]));
  }
  const offset=s.turn*7%(pool.length || 1);
  for(let i=0;i<Math.min(pool.length,zones.length*3);i++) {
    const zone=zones[(i+s.turn)%zones.length];
    const n=pool[(i+offset)%pool.length];
    if(present.includes(n) || zone.residents.length>=3)continue;
    const index=(s.turn+zone.i+Math.floor(i/zones.length))%zone.spots.length;
    const spot=zone.spots[index];
    if(!spot.here && !spot.residents.length)station(zone,n,spot);
  }
  return zones;
}
const destination=(zone,spot)=>spot?zone.title+' · '+spot.title:zone.title;
const activityText=(people,action)=>people.join('、')+(action.startsWith('在')?'正':'正在')+action+'。';
function visit(i,n,site='') {
  const zone=regions()[i];
  const spot=zone.spots.find(p=>p.title===site);
  check(!site || spot,'这个地点已变更，请重新选择');
  const target=spot || zone;
  if(n) check(target.residents.includes(n),'她已经去了别处');
  s.scene=n?[n]:target.residents;
  s.place=destination(zone,spot);
  const sight=s.scene.length?activityText(s.scene,target.activity):'';
  anchor('前往'+s.place,`【前往｜${s.place}】我来到${s.place}。${sight}`,
    n?'她看到我会怎么招呼，想聊些什么':'这里正发生什么，接下来会遇到谁');
}
function welcome() {
  const b=s.beacon;
  check(modern() && b && !active(b.name),'暂无待接引信号');
  const zone=regions()[b.region],place=destination(zone,zone.signal);
  arrive(b.name);
  s.place=place;s.scene=[b.name];
  anchor('跨维重逢 · '+b.name,`【出门接引｜跨维重逢】我循着魔方波动赶到${place}，终于见到刚刚降临现实的${b.name}。`,
    '她怎样认出我，又会如何面对这座陌生城市');
}

const hourOfDay=()=>Number(s.time.match(/(\d{1,2})[:：]\d{2}/)?.[1] ?? (dark?21:9));
const clockText=()=>s.time.match(/\d{1,2}[:：]\d{2}/)?.[0] || s.time;
const fullView=()=>({x:0,y:0,k:1});
const viewport=()=>({x:chart.x,y:chart.y,k:chart.k});
const newMap=()=>({day:'自动',faces:true,tags:true,signal:true,area:'',site:'',...fullView()});
let chart=newMap();
const chartKey=()=> 'az_juus_chart_v2_'+s.line;
function loadChart(){
  chart={...newMap(),...stored(chartKey(),{})};
  if(![chart.x,chart.y,chart.k].every(Number.isFinite) || chart.k<1 || chart.k>4)Object.assign(chart,fullView());
}
function saveChart(){
  try{P.localStorage.setItem(chartKey(),JSON.stringify(chart));}
  catch(e){notice('浏览器未允许保存地图视图，当前会话仍可使用');}
}
const mapNight=()=>chart.day==='自动' ? hourOfDay()>=18 || hourOfDay()<6 : chart.day==='夜景';
const backgroundFile=()=> 'maps/'+(modern()?'city':'port')+'-'+(mapNight()?'night':'day')+'.webp';
function mapFiles() {
  if(!chart.area)return [backgroundFile()];
  const path='maps/detail/'+chart.area;
  return mapNight()?[path+'-night.webp',path+'-day.webp']:[path+'-day.webp',path+'-night.webp'];
}
function showArea(zone,spot,{focus='',sheet=false,from=viewport()}={}) {
  if(!chart.area)chart.overview=from;
  Object.assign(chart,fullView(),{area:zone.id,site:spot?.title || ''});
  ui.focus=focus;ui.sheet=sheet?'region':'';
  saveChart();
}
function overview(reset=false) {
  Object.assign(chart,reset?fullView():chart.overview || fullView(),{area:'',site:''});
  delete chart.overview;
  ui.focus=ui.sheet='';
  saveChart();
}
function showCurrent() {
  const here=locatePlace(regions(),s.place);
  if(here)showArea(here.zone,here.spot);
  else {overview(true);notice('当前地点在地图范围外');}
}
function showSignal() {
  const zone=regions()[s.beacon.region];
  showArea(zone,zone.signal);
}
function selectSpot(name) {
  const zone=regions().find(z=>z.id===chart.area);
  const spot=zone.spots.find(p=>p.title===name);
  check(spot,'地点已变更');
  chart.site=name;
  ui.focus='';ui.sheet='region';
  saveChart();
}
function focusResident(data) {
  const [i,n]=data.split(':'),zone=regions()[i];
  const spot=zone.spots.find(p=>p.residents.includes(n));
  check(spot,'她已经去了别处');
  showArea(zone,spot,{focus:n,sheet:true});
}
function visitSelection(name) {
  const zone=regions().find(z=>z.id===chart.area);
  check(zone && chart.site,'请先选择具体地点');
  perform('visit',zone.i,name,chart.site);
  ui.sheet='';
}
function regionInfo() {
  const zone=regions().find(z=>z.id===chart.area);
  const spot=zone.spots.find(p=>p.title===chart.site);
  const live=spot.residents.length;
  const signal=spot===zone.signal;
  const faces=spot.residents.map(n=>button(art(n)+n,'visit',n,n===ui.focus?'on':'')).join('');
  return `<small>${zone.title}${spot.here?'　/　当前所在':''}</small><h2>${spot.title}</h2>`+
    hint(live?activityText(spot.residents,spot.activity):'此处暂无驻留舰娘，可以'+spot.activity+'。')+
    (live?'<div class="residents">'+faces+'</div>'+hint('点头像去见她，或直接前往此处。'):'')+
    (signal?btn('⚡ 出门接引 · '+s.beacon.name,'welcome','','wide gold'):'')+
    btn('前往'+spot.title+' · 切入正文','visit','','wide primary');
}
function signalCard(zones) {
  const b=s.beacon,zone=b && zones[b.region];
  return !modern() || contacts().length===names.length?'':box('<h3>⚡ 跨维魔方信标</h3>'+
    (b?button(art(b.name)+`<span>${ships[b.name].faction} · ${b.name}<br>${destination(zone,zone.signal)} ›</span>`,'locate','','th')+
      btn('出门接引','welcome','','wide gold'):hint('暂无信号'))+
    hint('下次刷新 · '+Math.max(0,s.calledAt+beaconPeriod()-s.turn)+' 楼后')+
    row(button('定向呼唤 '+amounts({mind:30}),'pick','call'),btn('共鸣刷新 ×'+s.charge,'pulse','','',!s.charge)));
}
function mapPin(zone,p) {
  const {x,y,residents,here}=p,detail=p!==zone;
  const beacon=chart.signal && zone.signal && (!detail || p===zone.signal);
  const selected=detail && chart.site===p.title;
  const plaque=`<span class="zmp-plaque ${here?'here':''}" ${chart.tags?'':'hidden'}>${detail?p.title:p.short}</span>
    <span class="pinpoint"></span>${beacon?'<span class="pulse">⚡ 跨维波动</span>':''}`;
  const faces=residents.slice(0,3).map(n=>button(art(n),'resident',zone.i+':'+n)).join('');
  return `<foreignObject x="${x-145}" y="${y-139}" width="290" height="278" data-xy="${x},${y}" data-title="${p.title}">
    <div class="pin${here?' current':''}${selected?' selected':''}" xmlns="http://www.w3.org/1999/xhtml">
    ${button(plaque,detail?'spot':'region',detail?p.title:zone.i,'target')}
    ${chart.faces && faces?'<div class="faces">'+faces+'</div>':''}</div></foreignObject>`;
}
function mapPage() {
  const zones=regions(),zone=zones.find(z=>z.id===chart.area);
  if(chart.area && !zone)overview(true);
  if(zone && chart.site && !zone.spots.some(p=>p.title===chart.site)){chart.site='';ui.sheet='';saveChart();}
  const items=zone?zone.spots:zones, world=modern()?'都市生活圈':'太平洋港区';
  const pins=items.map(p=>mapPin(zone || p,p)).join('');
  const index=items.map((p,i)=>{
    const marker=chart.signal && (zone?zone.signal===p:p.signal)?'⚡ ':p.here?'● ':'';
    return button(`<small>${String(i+1).padStart(2,'0')}</small>${marker}${p.title}`,
      zone?'spot':'region',zone?p.title:i,zone && chart.site===p.title?'on':'');
  }).join('');
  const selected=zone?.spots.find(p=>p.title===chart.site);
  const header=zone?btn('‹ 总图','overview','','sm')+`<b>${zone.title}</b>`:`<b>${world}</b>`;
  const caption=zone?(selected?selected.title+' · '+selected.activity:'点选地点查看驻留与日常'):'点选大区或放大进入分区地图';
  return `<div class="line map-head">${header}${chips(['自动','白昼','夜景'],'light',chart.day)}</div>
    <div class="zmp-wrap${zone?' detailed':''}">
      <div class="canvas">${picture(mapFiles(),'basemap',false)}
      <svg viewBox="0 0 1000 1333" xmlns="http://www.w3.org/2000/svg" id="chart">${pins}</svg></div>
      ${button(icon('pin')+'定位','current','','locate-btn')}
    </div>
    <div class="map-tools">${Object.entries({faces:'头像',tags:'铭牌',signal:'信标'}).filter(([k])=>modern() || k!=='signal')
      .map(([k,v])=>btn(v,'layer',k,chart[k]?'on':'')).join('')}
    <div class="zmp-scale">${btn('＋','zoom','in')}${btn('−','zoom','out')}${btn('复位','zoom','reset')}</div></div>
    <section class="box map-guide"><div class="line"><h3>${zone?'区内地点':'区域索引'} · ${items.length}</h3>
    ${zone?btn('返回'+world,'overview','','sm'):''}</div>
    ${hint(caption)}<div class="map-index">${index}</div></section>`+signalCard(zones);
}
function mapTransform() {
  const canvas=$('.canvas');
  const {k}=chart;
  chart.x=clamp(chart.x,1-k,0);chart.y=clamp(chart.y,1-k,0);
  canvas.style.transform=`translate(${100*chart.x}%,${100*chart.y}%) scale(${k})`;
  canvas.style.setProperty('--pinScale',1/k);
}
function zoom(f,x=.5,y=.5) {
  const prev=chart.k;
  chart.k=clamp(prev*f,1,4);
  chart.x=x+(chart.x-x)*chart.k/prev;chart.y=y+(chart.y-y)*chart.k/prev;
  mapTransform();
}
// 缩放中心按原始地图坐标求最近地标。跨过分区阈值才切图，轻拖与捏合过程中不替换 DOM。
function expandNear(from,x=.5,y=.5) {
  if(chart.area || chart.k<1.8)return;
  const px=(x-chart.x)*1000/chart.k, py=(y-chart.y)*1333/chart.k;
  const dist=z=>Math.hypot(px-z.x,py-z.y);
  const nearest=regions().sort((a,b)=>dist(a)-dist(b))[0];
  showArea(nearest,null,{from});
  draw(true);
}
function mapZoom(value) {
  if(value==='reset') {overview(true);draw(true);return;}
  if(value==='out' && chart.area && chart.k===1){overview();draw(true);return;}
  const before=viewport();
  zoom(value==='in'?1.35:1/1.35);
  if(value==='in')expandNear(before);
  saveChart();
}
function bindMap() {
  const wrap=$('.zmp-wrap');
  mapTransform();
  const pts=new Map();
  let moved=0,wheelTimer,anchorPoint,initial,pinch=1;
  const point=(x,y,r)=>[(x-r.left)/r.width,(y-r.top)/r.height];
  const middle=()=>{
    const [a,b=a]=pts.values();
    return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])];
  };
  wrap.addEventListener('wheel',e=>{
    e.preventDefault();
    const r=wrap.getBoundingClientRect();
    const before=viewport();
    zoom(Math.exp(-e.deltaY*.0015),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
    clearTimeout(wheelTimer);
    if(e.deltaY<0 && !chart.area)wheelTimer=setTimeout(()=>{
      if(wrap===$('.zmp-wrap') && !pts.size && ui.tab==='map' && !ui.sheet)
        expandNear(before,...point(e.clientX,e.clientY,r));
    },85);
    if(chart.area && e.deltaY>=80 && before.k===1) {
      overview();draw(true);
    }
    saveChart();
  },{passive:false});
  wrap.addEventListener('pointerdown',e=>{
    clearTimeout(wheelTimer);
    if(!pts.size){moved=0;anchorPoint=null;initial=viewport();pinch=1;}
    pts.set(e.pointerId,[e.clientX,e.clientY]);
    e.target.setPointerCapture(e.pointerId);
    wrap.classList.add('dragging');
  });
  wrap.addEventListener('pointermove',e=>{
    if(!pts.has(e.pointerId)) return;
    const [x,y,d]=middle(),r=wrap.getBoundingClientRect();
    pts.set(e.pointerId,[e.clientX,e.clientY]);
    const [u,v,l]=middle();
    if(d && l){anchorPoint=point(u,v,r);pinch*=l/d;}
    moved+=Math.hypot(u-x,v-y)+Math.abs(d-l);
    chart.x+=(u-x)/r.width;chart.y+=(v-y)/r.height;
    zoom(d && l?l/d:1,(u-r.left)/r.width,(v-r.top)/r.height);
  });
  const end=e=>{
    if(pts.delete(e.pointerId) && !pts.size){
      wrap.classList.remove('dragging');
      if(moved>5) {
        if(anchorPoint && e.type==='pointerup') {
          if(chart.k>initial.k)expandNear(initial,...anchorPoint);
          else if(chart.area && initial.k===1 && pinch<.74){overview();draw(true);}
        }
        saveChart();
      }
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
  if(old.dataset.files===mapFiles().join('|'))return;
  old.classList.remove('basemap');
  old.classList.add('previous');
  old.insertAdjacentHTML('afterend',picture(mapFiles(),'basemap',false));
  const next=canvas.querySelector('.basemap');
  next.addEventListener('load',()=>setTimeout(()=>old.remove(),430),{once:true});
}
