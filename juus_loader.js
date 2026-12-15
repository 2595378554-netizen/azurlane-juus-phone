/* 碧蓝大世界 · JUUS 在线启动器 */
(async function () {
  /* __RELEASE__ */
  const repo = '__REPO__', file = 'dist/azur_juus.bundle.js', key = 'az_juus_bundle_v2';
  const paths = ['cdn', 'fastly', 'testingcf', 'gcore'].map(host =>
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
  const current = warm && cached.match(releaseLine)?.[1];
  if (warm) start(cached);
  async function pull(url) {
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), 8000);
    try {
      const res = await fetch(url + '?t=' + Date.now(), {cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal});
      const code = res.ok && await res.text();
      if (!valid(code)) throw Error('JUUS 文件不完整');
      if (code === cached) return code;
      // 2.2 之前的主分支没有版本行，仅在首次迁移时允许使用原站旧包。
      if (!current && url===raw && !code.includes('const JUUS_VERSION')) return code;
      const next = await verifyRelease(code);
      if (current) {
        const delta = compareRelease(next,current);
        if (delta<0 || (delta===0 && url!==raw)) throw Error('JUUS 镜像仍是旧版');
      }
      return code;
    } finally { clearTimeout(id); }
  }
  try {
    const latest = warm ? await pull(raw).catch(() => Promise.any(paths.map(pull)))
                        : await Promise.any([...paths, raw].map(pull));
    if (latest !== cached) {
      try {
        const storage = window.parent.localStorage;
        if (storage.getItem(key)===cached) storage.setItem(key, latest);
      } catch (e) { console.warn('JUUS 缓存写入失败', e); }
    }
    if (!warm) start(latest);
  } catch (e) {
    if (!warm) (window.parent.toastr || console).error('JUUS 加载失败，请检查网络后重试。');
  }
})();
