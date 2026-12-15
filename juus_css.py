CSS = """
:host{all:initial;--sea:#71dfed;--gold:#fbd68d;--hint:#a7c2d9;--line:#b5def428;--deep:#07182b;--plate:#112b45;--ink:#eff8ff;
 font:14px/1.55 system-ui,"Microsoft YaHei",sans-serif;color:var(--ink);letter-spacing:.015em;text-align:left;color-scheme:dark}
*{box-sizing:border-box} [hidden]{display:none!important}
button,select,input,textarea{font:inherit;color:inherit;min-width:0;border:1px solid var(--line);border-radius:10px;background:#143653;padding:8px 10px}
button,summary,.map g,select{cursor:pointer}button{font-weight:600;transition:background .15s,border-color .15s;overflow-wrap:anywhere}
button:hover,.map g:hover rect{border-color:var(--sea);stroke:var(--sea)} button:active{transform:translateY(1px)}
:focus-visible{outline:2px solid var(--gold);outline-offset:1px}
button:disabled{opacity:.48;cursor:default}input,select,textarea{width:100%;background:#081c31}
input::placeholder,textarea::placeholder{color:#91aac1}select[multiple]{min-height:130px}option{padding:4px}
label{display:block;color:var(--hint);margin:7px 0}label input[type=checkbox]{width:auto;accent-color:var(--sea)}
#orb,#phone{position:fixed;z-index:2147483600;box-shadow:0 12px 48px #0009,0 0 0 2px #02111c,0 0 0 3px #ffffff40}
#orb{right:12px;top:36%;width:58px;height:58px;border:2px solid var(--gold);border-radius:50%;background:radial-gradient(ellipse at 32% 14%,#337b9e,#0c2d4e 58%,#051b35);
 color:var(--gold);padding:0;font-size:22px;line-height:1.2;touch-action:none;user-select:none}
#orb small{display:block;letter-spacing:2px;font-size:9px;color:#d9f9ff}
#phone{right:clamp(4px,2vw,30px);bottom:max(8px,env(safe-area-inset-bottom));width:min(419px,96vw);height:min(844px,96vh);height:min(844px,96dvh);
 display:flex;flex-direction:column;border:3px solid #36536e;border-radius:32px;background:var(--deep);overflow:hidden;isolation:isolate}
header{background:linear-gradient(100deg,#0d2b4d,#114463);border-bottom:1px solid #c29e62;padding:10px 14px}
.bar,.row,.line,.strip{display:flex;align-items:center;gap:7px}.bar,.line{justify-content:space-between}.row{flex-wrap:wrap}.row>*{flex:1 1 82px}
.bar strong{font:italic 800 21px Georgia;color:var(--gold);letter-spacing:2px;white-space:nowrap}em{font:500 11px system-ui}
#sky{font-size:12px;overflow-wrap:anywhere;text-align:right;margin-left:auto}.bar button{background:none;padding:0 9px;border:0;font-size:23px}
#funds,nav,.grid{display:grid;gap:7px;grid-template-columns:repeat(2,minmax(0,1fr))}
#funds{grid-template-columns:repeat(4,minmax(0,1fr));font-size:11px;color:#c7deef;padding-top:5px}
#funds b{display:block;color:white;font-variant-numeric:tabular-nums;font-size:14px;overflow-wrap:anywhere}
main{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#446582 transparent;padding:14px;background:radial-gradient(ellipse at 100% 0,#123552,transparent 60%);overflow-wrap:anywhere}
nav{grid-template-columns:repeat(5,1fr);gap:0;border-top:1px solid var(--line);background:#0c223b;padding-bottom:4px}
nav button{padding:8px 0 6px;border:none;border-top:2px solid transparent;border-radius:0;background:none;color:var(--hint);font-size:12px}
nav b{display:block;font-size:19px}nav .on{border-top-color:var(--gold);background:linear-gradient(#2c4862,transparent);color:var(--gold)}
h2,h3,p{margin:0 0 8px}h2{font-size:21px;letter-spacing:.05em}h3{font-size:15px}small,.hint,summary{font-size:12px;color:var(--hint)}
summary{padding:9px 0}b,summary:hover{color:var(--gold)}.hint{margin:6px 0 10px}.kicker{color:var(--sea);font:700 10px/1.8 system-ui;letter-spacing:.17em}
.box,details{padding:12px;border-radius:16px;border:1px solid var(--line);margin:10px 0;background:linear-gradient(138deg,#153651bb,#0c243cdd)}
.box>*+*{margin-top:8px}.box .box{background:#0b2139}.strip{overflow:auto;scrollbar-width:thin;margin:6px 0 12px;padding:3px 1px;align-items:stretch}
.strip button{flex:none;font-size:13px;white-space:nowrap}.on,.primary{background:#12465a;border-color:#46c8d6;color:var(--sea)}
.gold{background:linear-gradient(110deg,#ffe5aa,#eabc6f);color:#182a3c}.wide{width:100%}.danger{color:#ffb1ae}
.list{display:grid;gap:6px}.person{display:flex;gap:9px;align-items:center;text-align:left;width:100%;padding:8px;background:#102a43}
.person>span:nth-child(2){flex:1}.person small{font-weight:400;display:block}.person i{color:var(--hint);font-style:normal}
.art{--t:#79bfd9;position:relative;display:grid;place-items:center;overflow:hidden;isolation:isolate;background:
 repeating-radial-gradient(circle at 70% 25%,transparent 0 26px,#cfe3ff20 27px 28px,transparent 29px 36px),
 linear-gradient(145deg,var(--t),#173953 55%,#06162b);color:white;border:1px solid var(--t);border-radius:13px}
.art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 18%;background:linear-gradient(160deg,#173451,#091e32)}
.avatar{width:44px;height:48px;flex:none;font-size:20px}.ring{border:2px solid var(--gold);box-shadow:0 0 9px #ffd15a55}
.portrait{aspect-ratio:3/4;width:min(100%,258px);margin:10px auto 12px;border-radius:22px;text-align:center}
.portrait .stamp{position:absolute;left:12px;top:12px;background:#041a32de;color:var(--gold);padding:4px 9px;border-radius:16px;font-size:11px}
.crest{display:grid;place-items:center;gap:16px;max-width:90%;font:700 25px/1.4 Georgia,"Microsoft YaHei",serif;text-shadow:0 2px 8px #041d39}
.crest i{font-size:42px;border:2px solid #fff8;border-radius:50%;width:98px;line-height:94px;transform:rotate(-15deg)}
.crest small{color:var(--t);letter-spacing:.2em}.map{width:100%;background:radial-gradient(ellipse,#155574,#071a34);border:1px solid var(--line);border-radius:18px}
.bubble{background:#183d5d;padding:9px 12px;border-radius:4px 15px 15px;max-width:90%;margin:8px 0;white-space:pre-wrap}
.mine{margin-left:auto;border-radius:15px 4px 15px 15px;background:#165064}.comments{border-left:2px solid #4689a9;padding-left:10px;font-size:13px}
aside{position:absolute;bottom:80px;left:12px;right:12px;z-index:2;background:#ffdf9d;color:#102640;border-radius:14px;padding:10px;text-align:center;box-shadow:0 5px 18px #0008}
@media(max-width:390px){main{padding:10px}.box{padding:10px}button,select{padding:8px 6px}#phone{right:2vw}.bar em{display:none}}
"""
