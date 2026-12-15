"""挂在酒馆父页面上的 Shadow DOM，样式不影响原聊天界面。"""
SHELL = """
<button id="orb" title="打开 JUUS · 上下拖动" aria-label="打开 JUUS">⚓<small>JUUS</small></button>
<section id="phone" role="dialog" aria-label="JUUS 港区总控终端" hidden>
  <header>
    <div class="bar"><strong>JUUS <em>／ 02</em></strong><span id="sky"></span>
      <button data-act="close" aria-label="收起">×</button></div>
    <div id="funds"></div>
  </header>
  <main></main>
  <aside role="status" hidden></aside>
  <nav aria-label="终端导航"></nav>
</section>"""
