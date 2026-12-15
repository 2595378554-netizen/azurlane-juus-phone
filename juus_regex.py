"""独立导入包与卡片使用同一套正则、D0 条目。"""
from uuid import NAMESPACE_URL, uuid5


def script_id(label):
    return str(uuid5(NAMESPACE_URL, "azurlane-juus-phone/v2/" + label))


def regex_pack():
    base = dict(findRegex=r"/<状态更新>\s*([^<>]*?)\s*<\/状态更新>/g", trimStrings=[],
                placement=[2], disabled=False, substituteRegex=0, maxDepth=None)
    receipt = ('<details open style="margin:10px 0;border:1px solid #ba9c60;border-radius:12px;'
               'background:#0c233c;color:#deefff;padding:10px 14px">'
               '<summary style="color:#ffda8e;font-weight:bold;cursor:pointer">⚓ JUUS · 本回合结算</summary>'
               '<div style="white-space:pre-wrap;font-size:.9em;line-height:1.7">$1</div></details>')
    return [
        dict(base, id=script_id("receipt"), scriptName="5. JUUS · 本回合结算",
             replaceString=receipt, markdownOnly=True, promptOnly=False, runOnEdit=True, minDepth=None),
        dict(base, id=script_id("prune"), scriptName="6. JUUS · 旧状态裁剪",
             replaceString="", markdownOnly=False, promptOnly=True, runOnEdit=False, minDepth=4)
    ]


PROTOCOL = """<JUUS>
当前衣着以同场记录为准。手机里的发言只在相应会话可见，远程联系人不因此到场。现实线仅已降临者在本地活动，新来者须在本幕实际抵达。接续玩家最新行动。
每次正文末尾附一段 <状态更新>，逐行写本幕确有的变化，空项省略。用标准舰名，多人用顿号。
<状态更新>
时间：日期 HH:MM
地点：当前位置
天气：当前天气
同场：镜头内舰名（人员变化时列全，独处写无）
舰名：好感+1
本源共鸣：舰名
誓约：舰名
降临：舰名
</状态更新>
好感按互动微调（每人每回合 −3 至 +3），本源共鸣仅记本幕实际发生的亲密共鸣，誓约仅记双方正式宣誓，降临仅记现实初次到达。战斗、经验与开销由终端计算。
</JUUS>"""


def worldbook():
    entries = {}
    for i, (label, body) in enumerate([("当前状态", "{{getvar::az_status_text}}"), ("增量结算", PROTOCOL)]):
        entries[str(i)] = dict(uid=i, displayIndex=i, comment="[系统] JUUS · " + label,
                               disable=False, constant=True, selective=False, key=[], keysecondary=[],
                               position=4, role=0, depth=0, order=900+i, content=body,
                               excludeRecursion=True, preventRecursion=True, probability=100, useProbability=True)
    return {"entries": entries}
