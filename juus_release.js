// 手动检查与启动器共享相同的版本比较和内容校验。
const releaseLine=/^const JUUS_VERSION = "(\d+\.\d+\.\d+\+[a-f0-9]{12})";\n/m;
function compareRelease(a,b) {
  return a.split('+')[0].localeCompare(b.split('+')[0],'en',{numeric:true});
}
async function verifyRelease(code) {
  const version=code.match(releaseLine)?.[1];
  if(!version || !code.startsWith('/* AZ_JUUS_V2 */\n') || !code.includes('__AZ_JUUS') ||
    !code.trimEnd().endsWith('})();\n/* AZ_END */') || /\x3c\/script|\x3c!--|[\u2028\u2029]/i.test(code))throw Error('更新包不完整');
  if(globalThis.crypto?.subtle){
    const bytes=new TextEncoder().encode(code.replace(releaseLine,''));
    const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    const digest=Array.from(hash.slice(0,6),n=>n.toString(16).padStart(2,'0')).join('');
    if(!version.endsWith('+'+digest))throw Error('更新包校验失败');
  }
  return version;
}
