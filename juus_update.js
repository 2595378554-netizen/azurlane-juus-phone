// 更新只操作在线壳的脚本缓存，整个流程独立于副 API 与当前聊天。
const bundleCacheKey='az_juus_bundle_v2';
const updateState={busy:false,candidate:null,message:''};
function updatePanel() {
  const {busy,candidate,message}=updateState;
  const [number,build]=JUUS_VERSION.split('+');
  const info=local?'本地预览使用本地脚本。请在酒馆中检查和安装更新。':
    message || '启动时自动检查。也可以手动下载新版，刷新酒馆页面后生效。';
  return box(`<div id="juus-update"><div class="release-badge">${icon('update')}<div>
    <small>当前版本</small><strong>JUUS ${esc(number)}</strong><small>构建 ${esc(build)}</small></div></div>`+
    '<div role="status">'+hint(info)+'</div>'+
    row(btn(busy?'检查中…':'检查更新','checkUpdate','','',busy || local),
        btn('手动更新','installUpdate','','primary',!candidate || local))+'</div>')+
    hint('更新只替换 JUUS 终端程序，聊天记录、角色卡和副 API 设置保持不变。');
}
async function fetchRelease(base) {
  const url=base+'dist/azur_juus.bundle.js?t='+Date.now();
  const res=await fetch(url,{cache:'no-store',credentials:'omit',redirect:'error',
    referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)});
  check(res.ok,'HTTP '+res.status);
  const code=await res.text(), version=await verifyRelease(code);
  return {code,version};
}
async function checkUpdate() {
  if(local || stopped || updateState.busy)return;
  Object.assign(updateState,{busy:true,candidate:null,message:'正在检查在线版本…'});
  draw();
  try {
    let release,mirror=false;
    try { release=await fetchRelease(routes.at(-1)); }
    catch(err) {
      // 部分镜像可能仍缓存旧包，只在可核验指纹时接受镜像中最高的版本。
      if(!globalThis.crypto?.subtle)throw err;
      const results=await Promise.allSettled(routes.slice(0,-1).map(fetchRelease));
      const valid=results.filter(r=>r.status==='fulfilled').map(r=>r.value);
      if(!valid.length)throw err;
      release=valid.sort((a,b)=>compareRelease(b.version,a.version))[0];
      mirror=true;
    }
    if(stopped)return;
    const {version}=release, delta=compareRelease(version,JUUS_VERSION);
    if(version===JUUS_VERSION)updateState.message=mirror?'镜像版本与当前版本一致。':'已是最新版本。';
    else if(delta<0 || (mirror && delta===0))updateState.message='在线版本较旧或镜像尚未同步，已保留当前版本。';
    else {
      updateState.candidate=release;
      updateState.message='发现新版本 '+version+'，点击「手动更新」保存到浏览器。';
    }
  } catch {
    updateState.message='检查失败，无法获取有效更新包。请稍后重试。';
  } finally {
    updateState.busy=false;
  }
}
async function installUpdate() {
  const release=updateState.candidate;
  if(local || stopped || !release)return;
  try {
    const cached=P.localStorage.getItem(bundleCacheKey)?.match(releaseLine)?.[1];
    if(cached && compareRelease(cached,release.version)>0){
      updateState.message='已有更高版本 '+cached+'，请刷新酒馆页面。';
    } else {
      P.localStorage.setItem(bundleCacheKey,release.code);
      updateState.message='已缓存 '+release.version+'。请刷新酒馆页面使更新生效。';
    }
    updateState.candidate=null;
  } catch {
    updateState.message='更新未保存，请检查浏览器存储权限和剩余空间后重试。';
  }
}
