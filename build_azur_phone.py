"""从此脚本所在目录构建在线版 JUUS 终端产物（绝不联网或自动推送）。"""
import hashlib
import json
import re
from azur_data import ROOT, REPO, load_data
from juus_css import CSS
from juus_ui import SHELL, HOST_CSS
from juus_regex import regex_pack, worldbook, script_id

DIST = ROOT / "dist"
VERSION = "2.2.1"
SCRIPT_PREFIX = "酒馆助手脚本-碧蓝大世界·JUUS终端-"


def literal(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")


def write(path, data):
    if not isinstance(data, str):
        data = json.dumps(data, ensure_ascii=False, indent=2)
    path.write_text(data, encoding="utf-8", newline="\n")


def script(label, code, info):
    return dict(type="script", enabled=True, name="碧蓝大世界·JUUS终端-" + label,
                id=script_id("phone"), content=code, info=info, data={},
                button=dict(enabled=True, buttons=[dict(name="⚓ JUUS", visible=True)]),
                export_with=dict(data=True, button=True))


def main():
    for folder in ("dist", "regex", "avatars", "portraits", "icons"):
        (ROOT / folder).mkdir(exist_ok=True)
    data = load_data()
    data["stickers"] = json.loads((ROOT / "sticker_packs.json").read_text(encoding="utf-8"))
    doc = ('<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">'
           '<meta name="viewport" content="width=device-width, initial-scale=1">'
           '<style>' + CSS + '</style></head><body>' + SHELL + '</body></html>')
    js = ["/* AZ_JUUS_V2 */", "(function () {", "'use strict';",
          "const DATA = " + literal(data) + ";", "const HOST_CSS = " + literal(HOST_CSS) + ";",
          "const SHELL = " + literal(doc) + ";"]
    for module in ("core", "farm_fleet", "atlas", "map", "social", "view", "management",
                   "stickers", "settings", "release", "update", "messages", "timeline", "host"):
        js.append((ROOT / f"juus_{module}.js").read_text(encoding="utf-8"))
    js.extend(["})();", "/* AZ_END */", ""])
    bundle = "\n".join(js).replace("\u2028", r"\u2028").replace("\u2029", r"\u2029")
    # 指纹覆盖去除版本行后的完整 UTF-8 脚本，不随构建时间变化。
    fingerprint = hashlib.sha256(bundle.encode()).hexdigest()[:12]
    version = f"{VERSION}+{fingerprint}"
    bundle = bundle.replace("'use strict';\n", f"'use strict';\nconst JUUS_VERSION = {literal(version)};\n", 1)
    loader = (ROOT / "juus_loader.js").read_text(encoding="utf-8").replace("__REPO__", REPO)
    loader = loader.replace("/* __RELEASE__ */", (ROOT / "juus_release.js").read_text(encoding="utf-8"))
    if re.search(r"</script|<!--|[\u2028\u2029]", bundle + loader, re.I):
        raise ValueError("存在不可嵌入 HTML 的脚本片段")
    write(DIST / "azur_juus.bundle.js", bundle)
    write(DIST / (SCRIPT_PREFIX + "在线版.json"), script("在线版", loader, f"{REPO}@main · 本地秒开，后台五路更新，下次启动生效。"))
    write(DIST / "世界书条目-碧蓝大世界·JUUS系统.json", worldbook())
    write(ROOT / "preview.html", (ROOT / "preview.template.html").read_text(encoding="utf-8"))
    for item in regex_pack():
        write(ROOT / "regex" / (item["scriptName"] + ".json"), item)
    print(f"JUUS {version} 在线产物 · bundle {len(bundle.encode()):,} bytes · loader {len(loader.encode()):,} bytes · {DIST}")


if __name__ == "__main__":
    main()
