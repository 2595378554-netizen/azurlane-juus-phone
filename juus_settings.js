// 副 API 草稿、模型列表和搜索词仅在设置页暂存。只有保存时才更新浏览器配置。
function formSettings() {
  return {url:val('url'),key:val('key'),model:val('model'),auto:$('#auto').checked,every:val('every')};
}
function persist(cfg) {
  P.localStorage.setItem(configKey,JSON.stringify(cfg));
  Object.assign(connection,cfg);
  ui.config=ui.apiPending=null;
}
function apiForm() {
  const cfg=ui.config || connection, count=ui.modelList?.length || 0;
  return box(`<div class="api-form">
    <h3>副 API</h3>
    ${hint('私聊、群聊和动态使用 OpenAI 兼容接口。密钥仅以明文保存在此浏览器。')}
    <label for="url">服务地址</label>${input('url','https://example.org/v1',cfg.url)}
    <label for="key">API Key</label>${input('key','密钥',cfg.key,'password')}
    <div class="line"><label for="model">模型 ID</label>
      <button type="button" id="pick-model" class="sm" data-act="pickModel" ${count?'':'hidden'}>选择模型 · ${count}</button>
    </div>
    ${input('model','手动输入或从列表选择',cfg.model)}
    ${row(btn('拉取模型','models'),btn('测试连接','test'))}
  </div>`)+box(`<div class="activity-form">
    <h3>啾啾动态</h3>
    <label class="line">自动活跃<input id="auto" type="checkbox" ${cfg.auto?'checked':''}></label>
    <label class="line">更新间隔（正文楼数）${input('every','间隔楼数',cfg.every,'number')}</label>
  </div>`)+row(btn('清除设置','forget'),btn('保存设置','settings','','primary'));
}
function modelResults() {
  const list=ui.modelList, current=ui.config.model, query=ui.modelQuery.trim().toLowerCase();
  const matches=list.filter(id=>id.toLowerCase().includes(query));
  const selected=matches.indexOf(current);
  if(selected>0)matches.unshift(matches.splice(selected,1)[0]);
  const items=matches.map(id=>{
    const on=id===current;
    return `<button type="button" data-act="model" data-v="${esc(id)}" class="model-option${on?' on':''}" aria-pressed="${on}">
      <span>${esc(id)}</span>${on?'<b aria-hidden="true">✓</b>':''}</button>`;
  }).join('');
  return `<div class="line"><small>${matches.length} / ${list.length} 个模型</small><small>点选后返回设置</small></div>
    <div class="model-scroll">
      <div class="model-list" id="model-list" data-scroll="models">${items || hint('没有匹配的模型。可返回设置手动填写模型 ID。')}</div>
      <input type="range" id="model-rail" min="0" value="0" aria-label="滚动模型列表" aria-controls="model-list" hidden>
    </div>`;
}
// 桌面与触屏系统都可能隐藏原生滚动条，垂直滑条与列表双向同步。
function syncModelRail() {
  const list=$('#model-list'), rail=$('#model-rail');
  const range=list.scrollHeight-list.clientHeight;
  rail.hidden=range<=0;
  if(range>0){
    rail.max=range;
    rail.value=list.scrollTop;
    rail.style.setProperty('--thumb',Math.max(32,list.clientHeight**2/list.scrollHeight)+'px');
  }
}
function modelPicker() {
  return `<div class="model-picker">
    <label class="search">${icon('search')}${input('modelQuery','搜索模型 ID',ui.modelQuery,'search')}</label>
    <div id="model-results">${modelResults()}</div>
  </div>`;
}
function settingsInput(el) {
  if(el.id==='model-rail'){
    $('#model-list').scrollTop=el.valueAsNumber;
    return;
  }
  if(el.id==='modelQuery'){
    ui.modelQuery=el.value;
    $('#model-results').innerHTML=modelResults();
    syncModelRail();
    return;
  }
  if(!['url','key','model','every','auto'].includes(el.id))return;
  ui.config=formSettings();
  if(el.id==='url' || el.id==='key'){
    ui.modelList=[];
    ui.apiPending=null;
    $('#pick-model').hidden=true;
  }
}
function pickModel() {
  ui.config ??= {...connection};
  ui.apiPending=null;
  ui.modelQuery='';
  ui.sheet='models';
}
async function checkApi(models) {
  const cfg=ui.config=formSettings();
  const job=ui.apiPending=models?request(true,null,cfg):testApi(cfg);
  // 切页、更换服务、清除配置或启动新的请求后，旧响应不能覆盖当前操作。
  const active=()=>!stopped && ui.tab==='settings' && ui.panel==='api' && ui.apiPending===job &&
    (models || ui.config.model===cfg.model);
  try {
    const result=await job;
    if(!active())return;
    if(!models)return '连接成功';
    ui.modelList=unique(result.filter(id=>typeof id==='string').map(id=>id.trim()).filter(Boolean));
    if(!ui.modelList.length)return '服务未返回可用模型，请手动填写模型 ID';
    pickModel();
  } catch(err) {
    if(active())throw err;
  } finally {
    if(ui.apiPending===job)ui.apiPending=null;
  }
}
const apiActions={
  models(){return checkApi(true);},
  pickModel,
  model(id){ui.config.model=id;ui.sheet='';},
  test(){return checkApi(false);},
  settings(){
    const cfg=formSettings();
    cfg.every=Number(cfg.every);
    check(Number.isSafeInteger(cfg.every) && cfg.every>0,'间隔楼数必须是正整数');
    persist(cfg);
    return '设置已保存';
  },
  forget(){
    persist({url:'',key:'',model:'',auto:true,every:5});
    ui.modelList=[];
    return '已清除本地配置';
  }
};
