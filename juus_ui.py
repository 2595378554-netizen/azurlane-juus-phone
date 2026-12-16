"""手机使用独立 iframe；外壳只接管自己的悬浮球和遮罩。"""
SHELL = """
<div class="screen">
  <div class="notch">
    <b id="clock"></b><span class="signal" aria-hidden="true">▂▄▆</span>
    <span class="island"></span>
    <button data-act="theme" id="theme" title="切换主题"></button>
    <button data-act="close" id="close" title="收起终端" aria-label="收起终端">⌄</button>
  </div>
  <main id="view"></main>
  <nav id="nav" aria-label="终端导航"></nav>
  <div id="sheet" hidden></div>
  <aside role="status" hidden></aside>
</div>"""

HOST_CSS = """
#az-juus-root{position:fixed;inset:0;display:grid;place-items:center;z-index:2147483600;
 background:#0418329c;backdrop-filter:blur(7px);font-size:14px}
#az-juus-root[hidden],#az-orb[hidden]{display:none!important}
#az-phone-box{box-sizing:border-box;width:min(420px,96vw);height:min(860px,94vh);height:min(860px,94dvh);
 border-radius:36px;background:linear-gradient(135deg,#39536d,#0a172b 23%,#12223b 70%,#45627b);padding:10px;
 box-shadow:0 28px 78px #021228aa,0 0 0 1.5px #accbe4,inset 0 0 0 3px #122235}
#az-phone-frame{display:block;width:100%;height:100%;border:none;border-radius:26px;background:#f3f8ff}
#az-orb{position:fixed;z-index:2147483599;right:16px;top:44%;width:54px;height:54px;display:grid;place-items:center;
 border-radius:50%;padding:0;cursor:grab;touch-action:none;user-select:none;color:white;border:2px solid #fff;
 background:linear-gradient(145deg,#68dbff,#1c76dd 64%,#0c43ab);box-shadow:0 6px 24px #0074dd60,inset 0 0 0 3px #fff3}
#az-orb.dragging{cursor:grabbing}
#az-orb.snap{transition:left .22s cubic-bezier(.22,1,.36,1),top .22s cubic-bezier(.22,1,.36,1)}
@media(prefers-reduced-motion:reduce){#az-orb.snap{transition:none}}
#az-orb svg{width:31px;height:31px;--tone:#ffd685}
#az-orb.alert:after{content:'';position:absolute;right:0;top:0;border-radius:50%;background:#fa5067;width:10px;height:10px;border:2px solid white}
#az-juus-root.preview{background:transparent;backdrop-filter:none;pointer-events:none}
#az-juus-root.preview #az-phone-box{pointer-events:auto;height:min(860px,calc(100dvh - 92px));margin-top:64px}
@media(max-width:520px),(max-height:600px),(pointer:coarse){
 #az-juus-root #az-phone-box{width:100%;height:100%;max-height:100dvh;padding:0;border-radius:0}
 #az-juus-root #az-phone-frame{border-radius:0}
 #az-juus-root.preview #az-phone-box{height:calc(100dvh - 78px);margin-top:78px}
}
"""
