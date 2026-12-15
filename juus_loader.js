/* 碧蓝大世界 · JUUS 在线启动器 */
(async function () {
  const repo = '__REPO__', file = 'dist/azur_juus.bundle.js', key = 'az_juus_bundle_v2';
  const paths = ['cdn', 'fastly', 'gcore', 'testingcf'].map(host =>
    `https://${host}.jsdelivr.net/gh/${repo}@main/${file}`);
  const raw = `https://raw.githubusercontent.com/${repo}/main/${file}`;
  const valid = code => typeof code === 'string' && code.startsWith('/* AZ_JUUS_V2 */') &&
    code.includes('__AZ_JUUS') && code.trimEnd().endsWith('/* AZ_END */');
  function start(code) {
    const script = document.createElement('script');
    script.textContent = code;
    document.head.appendChild(script);
    script.remove();
  }
  let cached;
  try { cached = window.parent.localStorage.getItem(key); } catch (e) { console.warn('JUUS 缓存不可用', e); }
  const warm = valid(cached);
  if (warm) start(cached);
  async function pull(url) {
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), 8000);
    try {
      const res = await fetch(url + '?t=' + Date.now(), {cache:'no-store', signal:ctrl.signal});
      const code = res.ok && await res.text();
      if (!valid(code)) throw Error('JUUS 文件不完整');
      return code;
    } finally { clearTimeout(id); }
  }
  try {
    const latest = warm ? await pull(raw).catch(() => Promise.any(paths.map(pull)))
                        : await Promise.any([...paths, raw].map(pull));
    if (latest !== cached) {
      try { window.parent.localStorage.setItem(key, latest); } catch (e) { console.warn('JUUS 缓存写入失败', e); }
    }
    if (!warm) start(latest);
  } catch (e) {
    if (!warm) (window.parent.toastr || console).error('JUUS 加载失败，请检查网络或导入离线版。');
  }
})();
