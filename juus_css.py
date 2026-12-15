CSS = """
:root{
  --bg:#f3f8ff;--card:#ffffff;--ink:#122d54;--hint:#597496;--line:#dce8f7;
  --blue:#1f6fe5;--blue2:#0a53c9;--gold:#c98a2e;--wash:#e8f2ff;--sky:#c5e9ff;
  --glow:#92d9ff;--green:#008877;--pink:#e15785;--veil:#ffffffde;--shadow:0 5px 16px #245a9a0b;
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
  color-scheme:light;-webkit-font-smoothing:antialiased;
}
html.dk{
  --bg:#0b1829;--card:#12263f;--ink:#edf6ff;--hint:#a0b8d3;--line:#274562;--blue:#67d6f0;
  --blue2:#8ddfff;--gold:#ffd685;--wash:#193853;--sky:#245277;--glow:#4ea1ca;
  --green:#59d4b2;--pink:#ffa2be;--veil:#10243dec;--shadow:0 8px 22px #030a161c;color-scheme:dark;
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
[hidden]{display:none!important}
html,body,.screen{height:100%;margin:0;overflow:hidden}
body{background:var(--bg);color:var(--ink);font-size:14px;line-height:1.5;overflow-wrap:anywhere}
.screen{display:flex;flex-direction:column;isolation:isolate}
html.dk .screen{background:radial-gradient(ellipse at 88% 10%,#1c40605e,transparent 44%),linear-gradient(135deg,#12274333,#020d1c20)}
button,input,textarea{font:inherit;min-width:0;color:inherit}
button{padding:9px 11px;border:1px solid var(--line);border-radius:12px;background:var(--card);
  font-weight:600;cursor:pointer;transition:background-color .16s,border-color .16s,transform .15s}
button:hover{border-color:var(--blue)}
button:active:not(:disabled){transform:scale(.97)}
button:disabled{opacity:.48;cursor:default}
button:focus-visible,input:focus-visible,textarea:focus-visible,summary:focus-visible{outline:2px solid var(--blue);outline-offset:1px}
input,textarea{border:1px solid var(--line);border-radius:12px;padding:10px 12px;width:100%;background:var(--bg)}
input::placeholder,textarea::placeholder{color:var(--hint)}
input[type=checkbox]{width:22px;height:22px;accent-color:var(--blue)}
h1,h2,h3,p{margin:0}h1{font-size:18px;line-height:1.35;letter-spacing:.02em;min-width:0}
h1 small{display:block;font-size:10px;letter-spacing:.1em;font-weight:600;margin-top:2px}
h2{font-size:21px}h3{font-size:15px}
b,strong{font-weight:700}small,time,label,.hint{font-size:12px;color:var(--hint)}
label{display:block}.hint{line-height:1.7;margin:7px 0}
small,button,time{font-variant-numeric:tabular-nums}
.ico{width:22px;height:22px;vertical-align:middle;flex-shrink:0}
.round{border:none;display:grid;place-items:center;background:var(--wash);color:var(--blue);border-radius:50%;font-size:22px;width:32px;height:32px;padding:0;flex:none}
.sm{font-size:12px;color:var(--blue2);padding:6px 10px;border-radius:20px;background:var(--wash)}
.sm .ico{width:15px;margin-right:4px}
.line,.row,.notch,.bar,.chips,.segments,.funds,.funds>span,.resident,.when,.place,.badge,.th,.snippet,.sendrow,.facility,.shop-hero,.residents,.edits,.gauge,.job,.map-head{display:flex;align-items:center;gap:8px}
.line,.bar,.notch,.map-head{justify-content:space-between}
.row{margin:9px 0;flex-wrap:wrap}.row>*{flex:1 1 80px}
.wide{width:100%;margin:5px 0}
.primary,.gold{border-color:transparent;box-shadow:0 4px 12px #145dc420}
.primary{color:white;background:linear-gradient(115deg,#318cff,#155bcd)}
.dk .primary{color:#09253e;background:linear-gradient(115deg,#8fe7f6,#4cb8ec)}
.gold{background:linear-gradient(105deg,#ffe5a8,#efb554);color:#58360b}
.danger{color:var(--pink)}
.on{border-color:var(--blue);color:var(--blue2);background:var(--wash)}
.notch{position:relative;height:40px;flex:none;background:var(--card);padding:0 14px 0 19px;font-size:12px}
.notch .signal{font-size:10px;color:var(--blue);margin-right:auto}
.island{position:absolute;width:72px;height:17px;left:50%;transform:translateX(-50%);background:#091627;border-radius:16px;box-shadow:inset 0 0 0 1px #152c49}
.island:after{content:'';position:absolute;width:7px;height:7px;right:6px;top:5px;background:#223e59;border-radius:50%}
.notch button{width:30px;height:30px;font-size:21px;color:var(--hint);border:0;background:transparent;padding:0}
.notch .ico{width:19px;height:19px;color:var(--gold)}
#view{flex:1;min-height:0;display:flex;flex-direction:column;overflow:auto;overscroll-behavior:contain;scrollbar-width:none;scroll-padding-top:70px}
.bar{flex:none;position:sticky;top:0;z-index:12;background:var(--veil);backdrop-filter:blur(18px);padding:9px 14px 11px;border-bottom:1px solid var(--line)}
.bar .round+h1{margin-right:auto;max-width:42%;font-size:15px}
.bar .funds{flex:none;display:grid;grid-template-columns:repeat(2,1fr);gap:2px 6px;font-size:11px}
.funds{background:none;padding:0;border:0}
.funds.large{width:100%}
.bar .funds>span{gap:3px}
.fund-icon{display:inline-grid;place-items:center;width:1.35em;height:1.35em;vertical-align:middle;flex:none}
.fund-icon>.ico,.fund-icon>img{grid-area:1/1;width:100%;height:100%;min-width:0;min-height:0;object-fit:contain}
.fund-icon:has(>img.loaded,>img.custom-fund)>.ico{visibility:hidden}
.fund-icon>img{filter:drop-shadow(0 1px 1px #03143438)}
.dk .fund-oil>img{filter:drop-shadow(0 0 1px #e4f8ff) drop-shadow(0 0 2px #88cbff55)}
.bar .fund-icon{width:17px;height:17px}
.fund-amount{display:inline-flex;align-items:center;gap:3px;vertical-align:middle;white-space:nowrap}
.primary .fund-amount .ico,.gold .fund-amount .ico{color:inherit}
.icon-row{padding:10px 0;border-bottom:1px solid var(--line)}
.icon-pick{display:flex;align-items:center;gap:9px;flex:1;padding:0;background:none;border:0}
.icon-pick .fund-icon{width:44px;height:44px;padding:4px;background:var(--wash);border-radius:12px}
.icon-row .sm{font-size:11px;padding:6px 8px}
.body{flex:1 0 auto;padding:12px 13px 22px;min-width:0}
.enter{animation:appear .2s ease-out}
@keyframes appear{from{opacity:.6;transform:translateY(4px)}}
#nav{flex:none;background:var(--card);display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-top:1px solid var(--line);padding:5px 5px calc(6px + env(safe-area-inset-bottom));box-shadow:0 -4px 20px #183e7207}
#nav button{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px;color:var(--hint);border:0;padding:5px;background:transparent;--tone:var(--hint)}
#nav .active{background:var(--wash);color:var(--blue2);--tone:var(--gold)}
#nav .ico{width:23px;height:23px}#nav i{position:absolute;width:9px;height:9px;border:1px solid white;border-radius:50%;background:#ff5377;top:2px;left:65%}
.box,.home-todo,details,.hero,.shop-hero{border:1px solid var(--line);background:var(--card);border-radius:18px;padding:13px;margin:0 0 11px;box-shadow:var(--shadow)}
.box>*+*{margin-top:9px}.box .line h3{margin:0}
details{padding:0 13px}details[open]{padding-bottom:12px}summary{list-style:none;cursor:pointer;padding:12px 0;font-weight:700}
summary small{font-weight:500;margin-left:5px}summary:after{content:'⌄';float:right;color:var(--hint)}
details[open] summary:after{transform:rotate(180deg)}
.hero{position:relative;isolation:isolate;overflow:hidden;background:#075da4;color:white;border:0;box-shadow:0 6px 18px #1565ba25}
.scenery,.scenery:after{position:absolute;inset:0;z-index:-1}
.scenery img{width:100%;height:100%;object-fit:cover;object-position:center 36%}
.scenery:after{content:'';z-index:0;background:linear-gradient(106deg,#052454e8,#06487b73 55%,#19538610),linear-gradient(0deg,#00498698,transparent 60%)}
.dk .scenery:after{background:linear-gradient(105deg,#001736ed,#08254b63 75%),linear-gradient(0deg,#041832,transparent)}
.hero .round,.badge,.place{background:#0a2c5261;color:white;backdrop-filter:blur(9px);border:1px solid #ffffff4a}
.badge,.place{font-size:12px;padding:5px 9px;border-radius:20px;gap:4px;width:fit-content}
.badge .ico,.place .ico{width:16px;height:16px;color:#ffe3a2}
.hero .round{margin:0}.hero .round .ico{width:18px}
.hero strong{font-size:42px;letter-spacing:-.04em;line-height:1.1;display:inline-block;margin:3px 8px 10px 0}
.hero .when{font-size:12px;margin-top:12px;color:#f2f8ff;font-weight:600}
.hero .place{display:inline-flex;vertical-align:super;max-width:62%;text-align:left}
.large{padding:10px 3px;border-radius:13px;background:var(--veil);backdrop-filter:blur(15px);gap:0;color:var(--ink)}
.large>span{flex:1;flex-wrap:wrap;justify-content:center;gap:3px;border-left:1px solid var(--line)}
.large>span:first-child{border:0}.large b{width:100%;text-align:center;font-size:17px;line-height:1.25}
.large .fund-icon{width:24px;height:24px}.large small{font-size:11px}
@media(max-width:365px){.large>span{flex-direction:column}.large .fund-icon{width:25px;height:25px}}
.i-gold,.i-ring{color:var(--gold)}.i-oil{color:var(--green)}.i-mind{color:var(--blue)}.i-gems{color:var(--pink)}
.home-todo{padding:10px 13px}.home-todo>.line b:before{content:'';display:inline-block;width:4px;height:13px;margin-right:6px;vertical-align:-1px;border-radius:6px;background:var(--gold)}
.home-todo>button{font-size:12px;padding:6px 10px;margin:6px 5px 0 0;background:var(--wash);color:var(--blue2)}
.qa{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:14px 0}
.qa button{font-size:12px;display:grid;justify-items:center;gap:5px;border:none;padding:2px 0;background:none;--accent:#2376ee}
.qa i{display:grid;place-items:center;border-radius:15px;background:color-mix(in srgb,var(--accent) 13%,var(--card));width:43px;height:43px;box-shadow:inset 0 1px 1px #fff3}
.qa .ico{width:25px;height:25px;color:var(--accent);--tone:color-mix(in srgb,var(--accent) 60%,var(--ink))}
.qa button:nth-child(2){--accent:#bf79dd}.qa button:nth-child(3){--accent:#06a692}.qa button:nth-child(4){--accent:#e09a29}
.qa button:nth-child(5){--accent:#fa7662}.qa button:nth-child(6){--accent:#528dc8}.qa button:nth-child(7){--accent:#7d7be8}.qa button:nth-child(8){--accent:#23a9d9}
.dk .qa .ico{filter:brightness(1.27)}
.skim,.chips{display:flex;gap:7px;overflow-x:auto;scrollbar-width:none;overscroll-behavior-x:contain}
.skim button{width:30%;position:relative;overflow:hidden;padding:0;flex:none}
.skim b{position:absolute;bottom:0;left:0;width:100%;padding:16px 3px 6px;font-size:12px;background:linear-gradient(transparent,#001835d9);color:white}
.segments{margin-bottom:12px;gap:2px;background:var(--wash);border-radius:14px;padding:4px}
.segments button{flex:1;color:var(--hint);background:none;font-size:12px;border:0;padding:8px 1px;white-space:nowrap}
.segments .on{background:var(--card);color:var(--blue2);box-shadow:0 2px 6px #17559416;border-radius:11px}
/* 设置与模型选择 */
.settings-nav{padding:4px;margin-bottom:13px}
.settings-nav button{display:flex;align-items:center;justify-content:center;gap:5px;font-weight:700}
.settings-nav button:first-child{flex:1.4}
.settings-nav .ico{width:16px;height:16px}
.settings-page h3{display:flex;align-items:center;gap:8px;font-size:16px}
.settings-page h3:before{content:"";background:var(--blue);width:4px;height:15px;border-radius:5px}
.settings-page .box{padding:15px}
.settings-page .row{margin:11px 0 0}
.settings-page .row button{font-size:13px}
.api-form .hint{margin:6px 0 10px}
.api-form label,.activity-form label{font-size:13px;color:var(--ink);font-weight:600}
.api-form>input{margin-top:5px;font-size:14px;padding:9px 11px}
.api-form>input+label,.api-form>.line{margin-top:10px}
.api-form .sm{font-size:11px;padding:3px 8px}
.api-form .row button{color:var(--blue2);background:var(--wash);border-color:transparent}
.activity-form label{margin-top:10px}
.activity-form #auto{appearance:none;width:41px;height:24px;background:var(--hint);border:0;cursor:pointer;
 margin:0;padding:3px;border-radius:30px;display:flex;align-items:center}
.activity-form #auto:checked{background:var(--blue);justify-content:flex-end}
.activity-form #auto:after{content:'';width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 4px #10244342}
.activity-form #every{max-width:80px;text-align:center;padding:6px 3px;font-size:14px}
.settings-page [data-act=forget]{color:var(--pink);flex:.65}
.model-picker .search input{background:var(--bg)}
#model-results>.line{margin:10px 1px 7px}
.model-scroll{display:flex;gap:4px;height:clamp(115px,calc(80dvh - 150px),440px)}
.model-list{flex:1;min-width:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;touch-action:pan-y}
.model-list::-webkit-scrollbar{display:none}
#model-rail{appearance:none;writing-mode:vertical-lr;flex:none;width:18px;height:100%;padding:0;border:0;
 margin:0;cursor:ns-resize;touch-action:none;background:linear-gradient(var(--wash),var(--wash)) center/6px 100% no-repeat}
#model-rail::-webkit-slider-thumb{appearance:none;background:var(--blue);width:7px;height:var(--thumb);border-radius:8px}
#model-rail::-moz-range-thumb{border:0;background:var(--blue);width:7px;height:var(--thumb);border-radius:8px}
.model-option{width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;
 min-height:45px;margin:0 0 6px;font-size:13px;overflow-wrap:anywhere;font-weight:500}
.model-option.on{font-weight:700}
.model-option b,.theme-card i{display:grid;place-items:center;background:var(--blue);color:var(--card);
 height:19px;width:19px;font:700 12px sans-serif;border-radius:50%;flex:none}
.theme-card{padding:5px;overflow:hidden}
.theme-card .line{padding:8px 4px 3px}
.theme-card:not(.on) i{background:var(--bg);border:1px solid var(--line)}
.theme-sky{display:block;position:relative;height:94px;border-radius:9px;overflow:hidden;background:linear-gradient(#6abdf7,#ecfbff)}
.theme-sky:before,.theme-sky:after{content:"";position:absolute;inset:56% -15% -10%;
 background:linear-gradient(175deg,#4dc8ef,#206fe0);border-radius:45% 58% 0 0;transform:rotate(-7deg)}
.theme-sky:after{inset:69% -15% -20%;transform:rotate(9deg);background:linear-gradient(180deg,#329cf7,#1651bf)}
.theme-sky .ico{position:absolute;right:18%;top:16%;width:29px;height:29px;color:#fff4ab;filter:drop-shadow(0 0 8px #fff)}
.theme-card.dark .theme-sky{background:radial-gradient(1px 1px at 16px 12px,#ffffffc9,transparent) 0 0/47px 29px,
 radial-gradient(1px 1px at 25px 23px,#ffffffdb,transparent) 0 0/31px 43px,linear-gradient(#0b1829,#20558e)}
.theme-card.dark .theme-sky:before{background:linear-gradient(175deg,#3099c8,#142d62)}
.theme-card.dark .theme-sky:after{background:linear-gradient(180deg,#1b4a77,#0b1829)}
.appearance-icons{padding:11px;background:var(--bg);color:var(--blue2);font-size:13px}
.appearance-icons>span{display:flex;gap:8px;font-size:21px}
.release-badge{display:flex;align-items:center;gap:18px;padding:15px 8px}
.release-badge>.ico{padding:13px;width:66px;height:66px;border-radius:20px;background:linear-gradient(135deg,#1586ed,#1749b4);
 color:#fff;--tone:#ffe595;box-shadow:0 6px 15px #1056ae2e}
.release-badge strong{display:block;font-size:21px;letter-spacing:.02em}
.release-badge small{font-variant-numeric:tabular-nums}
#juus-update [role=status]{border-radius:12px;background:var(--bg);margin:14px 0 0;padding:11px}
#juus-update .hint{margin:0;color:var(--ink);font-size:13px}
@media(max-height:685px){
 .settings-page .box{padding:11px}.api-form .hint{margin:4px 0 6px;line-height:1.5}
 .api-form>input+label,.api-form>.line,.api-form .row{margin-top:7px}
 .api-form>input{padding:7px 9px;margin-top:3px}
}
@media(max-width:350px){.settings-nav button{font-size:11px;gap:3px}.settings-nav .ico{width:14px}.settings-page .box{padding:12px}}
.chips{padding:3px 0;margin:4px 0}
.chips button{padding:6px 11px;border-radius:24px;font-size:12px;white-space:nowrap;flex:none}
.chips .on{background:var(--blue);color:var(--card)}
.search{position:relative;margin-bottom:6px}
.search .ico{position:absolute;left:12px;top:10px;width:18px;height:18px}
.search input{padding-left:38px;background:var(--card);font-size:14px}
.caption{margin:10px 2px}
.art{display:grid;place-items:center;position:relative;overflow:hidden;isolation:isolate;background:radial-gradient(circle at 20% 0%,var(--t),transparent 70%),linear-gradient(140deg,#164778,#061831);color:#fff}
.art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 16%;background:linear-gradient(148deg,var(--t),#143453);z-index:2}
.art img.loaded{animation:fade-in .27s}
@keyframes fade-in{from{opacity:0}to{opacity:1}}
.crest{display:grid;gap:8px;justify-items:center;text-align:center;text-shadow:0 1px 6px #0005}
.crest .ico{width:36px;height:36px}.crest small{color:var(--t)}
.avatar{width:46px;height:46px;flex:none;border-radius:50%;font-size:18px;border:2px solid var(--card);box-shadow:0 0 0 1px var(--line)}
.avatar.ring{border-color:#ffe4ac;box-shadow:0 0 0 1px #d8a34c}
.wall,.shop-grid,.foods{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.poster,.art:not(.avatar){aspect-ratio:3/4;width:100%}
.poster{position:relative;display:block;padding:0;border:none;overflow:hidden;box-shadow:0 5px 15px #0929501a;border-radius:16px;text-align:left}
.poster.big{border-radius:20px}
.poster .ring:after{content:'';position:absolute;inset:0;border:2px solid #f5cf85;border-radius:16px;z-index:3}
.level,.flag,.nameplate{position:absolute;z-index:4;color:white}
.level,.flag{top:8px;font-size:10px;font-weight:700;border-radius:20px;padding:3px 7px;background:#0319309e;backdrop-filter:blur(12px)}
.flag{left:7px}.flag:before{content:'';display:inline-block;width:7px;height:7px;background:var(--t);border-radius:50%;margin-right:4px}
.level{right:7px}.nameplate{bottom:0;width:100%;left:0;padding:24px 11px 10px;background:linear-gradient(0deg,#031732e8,#03173298 56%,transparent);font-size:11px;line-height:1.45;text-shadow:0 1px 6px #0007}
.nameplate b{display:block;font-size:15px}.big .nameplate b{font-size:19px}
.form-sw{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0}
.form-sw button{display:flex;align-items:center;gap:7px;text-align:left;padding:5px;font-size:11px}
.form-sw .thumb{width:39px!important;flex:none;border-radius:8px}
.gauge{flex:1;height:7px;background:var(--wash);border-radius:8px;overflow:hidden}
.gauge i{height:100%;background:linear-gradient(90deg,var(--blue),var(--glow));border-radius:8px}
.love i{background:linear-gradient(90deg,#ff7599,#ffb19b)}
.spirit i{background:linear-gradient(90deg,#18ac94,#a5e2b5)}

/* 通讯 */
.th,.snippet{width:100%;text-align:left;margin:7px 0;gap:10px;padding:11px;border-radius:15px;font-size:14px}
.th time{align-self:flex-start;font-size:11px;white-space:nowrap}
.subject{min-width:0;flex:1}.subject small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:400}
.mosaic{display:grid;grid-template-columns:1fr 1fr;gap:2px;width:48px;height:48px;padding:2px;flex:none;border-radius:12px;overflow:hidden;background:var(--wash)}
.mosaic .avatar{height:21px;width:21px;border:0;border-radius:6px;font-size:10px}
.mosaic .avatar:only-child{width:44px;height:44px;grid-column:span 2}
.snippet{padding:6px;border:0;font-weight:400;font-size:12px}
.snippet p{margin-top:2px}
.sms-body{display:flex;flex-direction:column;flex:1;min-height:0;padding:0}
.bubbles{flex:1;overflow:auto;padding:12px}
.smrow{display:flex;align-items:flex-start;gap:8px;margin-bottom:15px}
.smrow.me{flex-direction:row-reverse}
.msg-col{max-width:76%;display:flex;flex-direction:column;gap:4px}
.smrow.me .msg-col{align-items:flex-end}
.smrow .avatar,.commander{width:37px;height:37px}
.commander{border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#65c8f3,#0864ce);color:white;--tone:#fff1b2}
.bb{padding:10px 13px;border-radius:15px;white-space:pre-wrap;max-width:100%;width:fit-content;line-height:1.65}
.bb.her{border:1px solid var(--line);background:var(--card);border-top-left-radius:3px}
.bb.me{background:linear-gradient(120deg,#3286f3,#145bc6);color:#fff;border-top-right-radius:3px}
.dk .bb.me{background:#165483}
.edits{gap:3px}.edits button{padding:3px 5px;border:0;background:none;font-size:11px;color:var(--hint)}
.sendrow{flex:none;padding:10px 12px;background:var(--card);border-top:1px solid var(--line)}
.sendrow input{flex:1}.sendrow button{flex:none}
.sendrow .smile-button{border:none;background:none;color:var(--blue2);padding:6px 1px}
.smile-button .ico{width:27px;height:27px}
.smile-button span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.sticker-tabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px 4px;margin:10px 0}
.sticker-tabs button{font-size:12px;white-space:nowrap;padding:7px 0;border-radius:10px}
.sticker-tabs .on{background:var(--blue);color:var(--card);border-color:transparent}
#sticker-results{display:flex;flex-direction:column;height:clamp(110px,calc(86dvh - 225px),478px)}
#sticker-results>.sm{align-self:flex-end}
.sticker-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;min-height:0;
 overflow-y:auto;overscroll-behavior:contain;padding:4px 0 10px}
.sticker-tile,.sticker-msg,.sticker-draft>button:first-child{padding:0;border:none;background:none}
.sticker-tile{position:relative;background:var(--bg);padding:4px 2px 6px}
.sticker-tile:hover{background:var(--wash)}
.sticker-tile em{position:absolute;right:3px;top:3px;color:var(--blue2);background:var(--wash);border-radius:5px;font:10px/16px sans-serif;width:16px}
.sticker-tile small{display:block;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sticker-tile i{position:absolute;right:0;top:0;font-style:normal;width:22px;height:22px;border-radius:50%;background:var(--pink);color:white}
.sticker-art{width:100%;aspect-ratio:1;display:grid;grid-template:100% / 100%;place-items:center;container-type:inline-size;line-height:1.15}
.sticker-art>*{grid-area:1/1}
.sticker-art small{white-space:normal;color:var(--hint);overflow-wrap:anywhere}
.sticker-art>img.loaded+small{display:none}
.sticker-tile .sticker-art small{display:none}
.sticker-art img{width:100%;height:100%;min-width:0;min-height:0;object-fit:contain}
.sticker-msg{width:min(126px,35vw)}
.sticker-full{width:min(60vw,260px);margin:10px auto 18px}
.reaction{display:flex;align-items:center;flex-direction:column;width:100%;text-align:center;transform:rotate(-4deg)}
.reaction>span{font-size:62cqw;line-height:1.12;filter:drop-shadow(0 2px 1px #21355724)}
.reaction b{margin-top:-5cqw;font-size:17cqw;color:white;letter-spacing:.03em;font-weight:900;
 -webkit-text-stroke:4cqw #12365e;paint-order:stroke fill;filter:drop-shadow(0 2px 0 #3b76ba)}
.sticker-draft{display:flex;align-items:center;gap:12px;background:var(--card);padding:7px 14px;border-top:1px solid var(--line)}
.sticker-draft>button:first-child{width:55px}
.sticker-draft small{display:block}
.sticker-draft .round{margin-left:auto}
@media(max-width:360px){.sendrow{gap:5px;padding:8px}.sendrow button{padding:8px}}
.comments{padding:7px 9px;border-radius:10px;background:var(--wash);font-size:13px}
/* 港区 */
.facility>.ico,.facility>.fund-icon{width:46px;height:46px;padding:10px;background:var(--wash);border-radius:15px}
.facility .hint{margin:2px 0}
.slots,.pickgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.slot,.card,.foods button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:9px 3px;font-size:12px}
.slot{min-height:102px}
.slot i,.card i{font-style:normal;position:absolute;right:4px;top:3px;color:var(--hint)}
.empty{border-style:dashed;color:var(--blue2);background:var(--bg)}
.slot.empty{font-size:23px}
.slot small,.card small{font-size:10px}
.foods i{font-size:26px;font-style:normal}
.job{display:block;padding:7px 0;border-bottom:1px solid var(--line)}
.job .avatar{width:36px;height:36px}.job .sm{margin-left:auto}
.job>.line+.line{margin-top:6px}
.shop-hero{gap:15px;position:relative;overflow:hidden;background:linear-gradient(128deg,#135ace,#087f9e);color:#fff}
.shop-hero small{color:#ffdc9b;letter-spacing:.14em;font-size:10px;font-weight:800}
.shop-hero p{margin-top:7px;font-size:12px}
.shop-hero .mini{max-width:78px;border-radius:16px;border:1px solid #fff8;transform:rotate(-5deg)}
.shop-grid{margin-bottom:12px}
.shop-card{padding:0 0 11px;border-radius:17px;overflow:hidden;box-shadow:var(--shadow)}
.shop-card>b,.shop-card>span{display:block;margin-top:7px}
.shop-card>span{font-size:13px;color:var(--blue2)}
.tier-N{--tier:#34bea7}.tier-R{--tier:#409dff}.tier-SR{--tier:#ba77ff}.tier-SSR{--tier:#edab43}
.shop-stage{position:relative;display:grid;place-items:center;height:132px;isolation:isolate;overflow:hidden;
  background:radial-gradient(ellipse at 50% 92%,color-mix(in srgb,var(--tier) 57%,transparent),transparent 71%),
    repeating-conic-gradient(from 8deg at 50% 135%,#ffffff14 0 10deg,transparent 10deg 22deg),
    linear-gradient(155deg,color-mix(in srgb,var(--tier) 22%,var(--card)),var(--card))}
.shop-stage small{position:absolute;top:8px;left:9px;font-size:11px;padding:2px 7px;border-radius:10px;background:#041f42ac;color:white}
.shop-stage .ico{color:color-mix(in srgb,var(--tier) 79%,var(--ink));width:60px;height:60px;--tone:var(--ink);filter:drop-shadow(0 3px 3px #fff9)}
.shop-stage .fund-icon{width:66px;height:66px}
.shop-stage:before,.shop-stage:after{content:'';position:absolute}
.shop-stage:before{bottom:12%;width:60%;height:10%;background:#fffc;border:1px solid var(--tier);border-radius:50%;box-shadow:0 4px 0 var(--tier),0 0 21px 6px white;z-index:-1}
.shop-stage:after{width:100%;height:100%;background:linear-gradient(112deg,transparent 35%,#ffffff52,transparent 65%);animation:shine 5s infinite}
@keyframes shine{0%,45%{transform:translateX(-110%)}85%,100%{transform:translateX(110%)}}
/* 地图 */
.map-head .chips{margin:0}.map-head button{padding:5px 8px}
.map-head{gap:5px}.map-head b{flex:1;font-size:13px;line-height:1.3}
.map-head .chips,.map-head .sm{flex:none}.map-head .chips{gap:3px}
.map-head .chips button{padding:5px 6px}
.zmp-wrap{position:relative;margin:6px auto 0;width:min(100%,max(280px,calc(75dvh - 204px)));
 overflow:hidden;aspect-ratio:1000/1333;border-radius:19px;box-shadow:var(--shadow);
 background:radial-gradient(ellipse,#3f9aae,#104677);user-select:none;touch-action:none;cursor:grab;isolation:isolate}
.canvas,.basemap,.previous,#chart{position:absolute;inset:0;width:100%;height:100%}
.canvas{transform-origin:0 0;transition:transform .18s ease-out}
.dragging .canvas{transition:none}.dragging{cursor:grabbing}
.basemap{object-fit:fill}.basemap.loaded{animation:fade-in .38s}
#chart foreignObject{pointer-events:none;overflow:visible}
.pin{position:relative;width:100%;height:100%;transform:scale(var(--pinScale,1));transform-origin:center}
.pin button{pointer-events:auto;background:none;padding:0;border:0}
.pin .target{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.pin .target:active{transform:none!important}
.target:before{content:'';position:absolute;top:33%;left:33%;width:34%;height:34%;pointer-events:auto}
.zmp-plaque,.faces,.pinpoint,.pulse{position:absolute;left:50%;transform:translateX(-50%);pointer-events:auto}
.zmp-plaque{top:56%;background:#f7fcffdf;backdrop-filter:blur(10px);color:#14345c;font-size:31px;letter-spacing:.02em;
 border:2px solid #fff;padding:4px 17px;border-radius:40px;box-shadow:0 5px 16px #002e5f5e;white-space:nowrap}
.dk .zmp-plaque{background:#0b1b36d9;color:#fff;border-color:#d5eaffcc}
.zmp-plaque.here{color:#ffe1a1;background:#084a96e0;border-color:#ffde94}
.pin.current .pinpoint{background:#ffbf46;box-shadow:0 0 0 10px #f6cc6d88,0 4px 14px #012c58}
.pin.selected .zmp-plaque{color:#162d4c;background:#ffe5a6;border-color:#fff7d8}
.pin.selected .pinpoint{outline:6px solid #ffcc62;outline-offset:5px}
.pin.selected .zmp-plaque,.pin.current .zmp-plaque{font-weight:800}
.detailed .zmp-plaque{font-size:33px;padding:6px 16px;letter-spacing:0}
@media(max-width:380px){.pin .zmp-plaque{font-size:37px}}
.detailed .pin .faces .avatar{width:82px;height:82px}
.locate-btn{position:absolute;bottom:8px;left:8px;display:flex;align-items:center;gap:3px;padding:5px 9px;
 border-radius:20px;color:white;background:#082951d9;backdrop-filter:blur(8px);border:1px solid #ffffff96;font-size:11px}
.locate-btn .ico{width:15px;height:15px;color:#ffe3a4}
.map-index{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.map-index button{display:flex;align-items:center;text-align:left;gap:6px;padding:9px 6px;background:var(--bg);font-size:12px}
.map-index small{font-size:10px;border-right:1px solid var(--line);padding-right:5px;color:var(--blue);letter-spacing:.06em}
.map-index button.on{background:var(--wash);color:var(--blue2);border-color:var(--blue)}
.map-guide .hint{margin:4px 0 9px}
.detailed .canvas{animation:map-focus .28s ease-out}
@keyframes map-focus{from{opacity:.4;scale:.93}to{opacity:1;scale:1}}
@media(prefers-reduced-motion:reduce){.detailed .canvas,.basemap.loaded{animation:none}}
.pinpoint{top:50%;transform:translate(-50%,-50%);background:#0877d9;width:26px;height:26px;border:5px solid #fff;border-radius:50%;box-shadow:0 3px 15px #031e46}
.faces{bottom:58%;display:flex;justify-content:center}
.faces button{margin:0 -5px}.faces .avatar{width:75px;height:75px;border:4px solid #fff;box-shadow:0 4px 13px #03152e77}
.faces .art img{object-position:50% 20%}
.pulse{top:77%;font-size:25px;white-space:nowrap;color:#211806;background:#ffdc81;padding:2px 10px;border-radius:32px;animation:pulse 1.7s infinite}
@keyframes pulse{0%{box-shadow:0 0 0 2px #ffdd71}100%{box-shadow:0 0 0 34px #ffdd7100}}
.map-tools,.zmp-scale{display:flex;gap:5px}
.map-tools{margin:9px 0 12px}.zmp-scale{margin-left:auto}
.map-tools button{font-size:12px;padding:8px clamp(5px,2.2vw,10px);border-radius:11px}
.zmp-scale button{min-width:32px;color:var(--blue2)}
.residents{flex-wrap:wrap}.residents button{display:grid;justify-items:center;gap:4px;font-size:12px;flex:1 1 75px}
/* 底部抽屉 */
#sheet{position:fixed;inset:0;display:flex;flex-direction:column;justify-content:flex-end;z-index:40;background:#04163278;backdrop-filter:blur(4px)}
.drawer{max-height:87%;min-height:0;overflow:auto;border-radius:25px 25px 0 0;background:var(--card);padding:0 15px calc(15px + env(safe-area-inset-bottom));
 animation:rise .23s ease-out;box-shadow:0 -18px 58px #00163830}
@keyframes rise{from{transform:translateY(35px);opacity:.6}}
.drawer-head{position:sticky;top:0;padding:14px 0 12px;background:var(--card);z-index:3}
.drawer-head b{font-size:17px}
.drawer:has(.picker){display:flex;flex-direction:column}
.picker{display:flex;flex-direction:column;min-height:0}
.picker>*{flex:none}.picker .search{margin:7px 0}
.pickgrid{overflow:auto;flex:1 1 auto;min-height:110px;padding:3px 0 9px;overscroll-behavior:contain}
.card{background:var(--bg);border:2px solid transparent;min-height:108px}
.card.sel{border-color:var(--blue);background:var(--wash)}
.card.sel i{width:19px;height:19px;border-radius:50%;background:var(--blue);color:var(--card);line-height:19px}
.busy{color:var(--gold);font-size:10px}
.shop-drawer .shop-stage{border-radius:15px;margin-bottom:12px;height:165px}
aside{position:fixed;bottom:85px;z-index:50;left:50%;transform:translateX(-50%);border-radius:16px;background:#051f3aea;color:#fff;
 padding:10px 15px;font-size:13px;text-align:center;max-width:90%;width:max-content;pointer-events:none}
.screen:has(.sms-body) aside{bottom:135px}
@media(max-width:355px){
  .body{padding:9px}.sms-body{padding:0}.bar{padding:7px 10px}.large b{font-size:15px}.large small{font-size:10px}
  .flag,.level{font-size:9px;padding:3px 5px}.segments button{font-size:11px}.map-head{font-size:12px}
  .form-sw{grid-template-columns:1fr}.hero strong{font-size:34px}.row{gap:5px}.map-head button{padding:4px 6px}
}
@media(prefers-reduced-motion:reduce){*,:before,:after{transition:none!important;animation:none!important}}
"""
