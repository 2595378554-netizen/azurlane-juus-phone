"""从私有档案提取手机实际使用的字段，不打包完整世界书或人物条目。"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DOCS = ROOT.parent / "docs"
REPO = "2595378554-netizen/azurlane-juus-phone"


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def tag_index():
    path = DOCS / "danbooru_skin_tags_675.json"
    if not path.exists():
        return {}
    rows = read(path)
    if isinstance(rows, dict) and "ships" in rows:
        rows = [skin for group in rows["ships"].values() for skin in group]
    if isinstance(rows, dict):
        rows = rows.get("skins", rows.get("items", rows.get("records", rows)))
    if isinstance(rows, dict):
        rows = rows.values()
    result = {}
    for row in rows:
        key = (row["ship"], int(row["skin_index"]))
        if key in result:
            raise ValueError(f"生图标签槽位重复 {key}")
        result[key] = row
    return result


def make_tags(name, title, look, row):
    if row.get("full_prompt"):
        return row["full_prompt"]
    parts = []
    for field in ("character_tag", "appearance_tags", "outfit_tags"):
        val = row.get(field, "")
        parts.extend(val if isinstance(val, list) else [val])
    if not row.get("character_tag"):
        parts[:0] = ["1girl", "solo", "azur_lane", name]
    if not row.get("outfit_tags"):
        for word, tag in (("婚纱", "wedding_dress"), ("旗袍", "china_dress"), ("兔女郎", "bunny_girl"),
                          ("礼服", "evening_gown"), ("泳装", "swimsuit"), ("女仆", "maid"),
                          ("浴衣", "yukata"), ("和服", "kimono"), ("连衣裙", "dress"),
                          ("制服", "uniform"), ("外套", "coat"), ("长靴", "boots")):
            if word in title + look:
                parts.append(tag)
        parts.append(title)
    return ", ".join(filter(None, parts))


def speech(c):
    personality = c.split("\n性格:\n")[1].split("\n关系:")[0]
    phrases = [s.strip() for s in re.split(r"[。\n]", personality) if s.strip()]
    direct = [s for s in phrases if re.search(r"称呼|称指挥官|叫指挥官|称「|叫「|叫对方|叫人只用|多称主人|自称|人称叫自己", s)]
    samples = " ".join(re.findall(r"^    (?:友好|喜欢|爱): (.+)", c, re.M))
    address = "。".join(direct[:2])
    if not address:
        mention = re.search(r"指挥官大人|指挥官阁下|亲爱的|主人|哥哥|仆从|Honey|指挥官", samples)
        address = mention[0] if mention else "指挥官"
    voice = next((s for s in phrases if "口吻" in s), "")
    if not voice or voice in direct:
        voice = next((s for s in phrases if s not in direct and re.search(r"语调|语气|说话|敬语|口癖|语速", s)), "")
    if not voice:
        voice = samples.split('" "')[0].strip('"') or phrases[0]
    return address[:80], voice[:58]


def load_data():
    roster = read(DOCS / "roster_159.json")
    entries = read(ROOT.parent / "worldbook/碧蓝大世界-v2.json")["entries"]
    profiles = {e["comment"]: e for e in entries if e["content"].startswith("<persona ")}
    tags = tag_index()
    count = len(tags)
    ships = {}
    for item in roster["shipgirls"]:
        name = item["name"]
        entry = profiles[name]
        c = entry["content"]
        if entry["id"] != item["id"] or name not in roster["factions"][item["faction"]]:
            raise ValueError(f"档案主键不一致 {name}")
        address, tone = speech(c)
        clothes = re.findall(r"^ +- (.+?)\n +外观: *(.+)$", c, re.M)
        if [t for t, _ in clothes] != item["skins"] or len(set(item["skins"])) != len(clothes):
            raise ValueError(f"服装次序或标题不一致 {name}")
        skins = []
        for i, (title, look) in enumerate(clothes):
            stem = name + (f"__s{i}" if i else "")
            row = tags.pop((name, i), {})
            if row.get("file_stem", stem) != stem:
                raise ValueError(f"标签文件名不匹配 {stem}")
            oath = (bool(re.search("誓约|婚纱|婚服", title)) or bool(row.get("is_oath"))
                    or (name == "君主" and title == "素罗华威（礼服）" and "婚纱" in look))
            # 保留第一组衣料、色彩和轮廓细节，优先在标点处收句。
            desc = look[:94]
            if len(look) > len(desc):
                end = max(desc.rfind(ch) for ch in "。；，")
                desc = desc[:end] if end > 32 else desc + "…"
            skins.append(dict(title=title, stem=stem, index=i, oath=oath, look=desc,
                              tags=make_tags(name, title, look, row)))
        match = next((k[1:-2] for k in item["keys"] if k.startswith("/") and k.endswith("/u")), None)
        ships[name] = dict(name=name, faction=item["faction"], hull=item["hull"],
                           match=match, voice=tone, address=address, skins=skins)
    if tags or len(ships) != 159 or len(roster["factions"]) != 12 or sum(len(s["skins"]) for s in ships.values()) != 675:
        raise ValueError(f"舰娘、阵营或造型数量错误，未匹配标签 {list(tags)[:3]}")
    expected = {"avatars": set(ships),
                "portraits": {skin["stem"] for ship in ships.values() for skin in ship["skins"]}}
    art = {folder: sorted(f.stem for f in (ROOT / folder).glob("*.webp") if f.stem in allowed)
           for folder, allowed in expected.items()}
    # 仅记录实际提供的图标路径，缺图时沿用矢量图标，避免空请求。
    art["funds"] = {}
    for key, stem in (("gold", "gold"), ("oil", "oil"), ("mind", "cube"), ("gems", "gems")):
        for ext in ("webp", "png"):
            path = f"icons/{stem}.{ext}"
            if (ROOT / path).is_file():
                art["funds"][key] = path
                break
    print(f"159 艘 / 12 阵营 / 675 套造型 · 外部 Tag {count} 套 · 基础回退 {675-count} 套")
    return dict(ships=ships, factions=roster["factions"], art=art, repo=REPO)
