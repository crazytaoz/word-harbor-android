#!/usr/bin/env python3
"""Check the scoped CPU resume batches without importing or loading Qwen."""
import ast
from pathlib import Path

tree = ast.parse(Path("scripts/render-voice-qwen.py").read_text())
rows = [line.split("\t", 1)[0] for line in Path("scripts/voice-lines.tsv").read_text().splitlines()]
assert len(rows) == len(set(rows)), "duplicate voice key"
batches = {}
for node in ast.walk(tree):
    if not isinstance(node, ast.If) or not isinstance(node.test, ast.Compare):
        continue
    cond = node.test
    if ast.unparse(cond.left) != "args.lesson" or len(cond.ops) != 1:
        continue
    choices = ast.literal_eval(cond.comparators[0])
    if isinstance(choices, str):
        choices = (choices,)
    for expr in node.body:
        if not isinstance(expr, ast.Expr) or not isinstance(expr.value, ast.Call):
            continue
        if getattr(expr.value.func, "id", None) != "render_group":
            continue
        # Older render batches can supply a computed list rather than a literal.
        # Scoped batches below must still supply an exact, statically known list.
        try:
            clips = ast.literal_eval(expr.value.args[1])
        except ValueError:
            continue
        for choice in choices:
            batches.setdefault(choice, []).extend(clips)
expected = {
    "pi-guide": "pi-lantern-guide",
    "four": "four-si sige sibian sijie four-sentence four-guide four-win",
    "four-tail": "four-sentence four-guide four-win",
    "horse": "horse-ma qima mache xiaoma baima horse-sentence horse-guide horse-win",
    "horse-main": "horse-ma", "horse-words": "qima mache xiaoma baima",
    "horse-tail": "horse-sentence horse-guide horse-win",
    "foot": "foot-zu zuqiu manzu foot-sentence foot-guide foot-win",
    "foot-main": "foot-zu", "foot-words": "zuqiu manzu",
    "foot-tail": "foot-sentence foot-guide foot-win",
    "knife": "knife-dao caidao xiaodao knife-sentence knife-guide knife-win",
    "knife-main": "knife-dao", "knife-words": "caidao xiaodao",
    "knife-tail": "knife-sentence knife-guide knife-win",
    "knife-sentence": "knife-sentence",
    "five": "five-wu wuzhi wucai wuxing wuhuan five-sentence five-guide five-win",
    "five-main": "five-wu", "five-words": "wuzhi wucai wuxing wuhuan",
    "five-tail": "five-sentence five-guide five-win",
    "power": "power-li tanli liliang yongli power-sentence power-guide power-win",
    "power-main": "power-li", "power-words": "tanli liliang yongli",
    "power-tail": "power-sentence power-guide power-win",
    "girl": "girl-nv nvhai nvsheng xiannv nvwang girl-sentence girl-guide girl-win",
    "girl-main": "girl-nv", "girl-words": "nvhai nvsheng xiannv nvwang",
    "girl-tail": "girl-sentence girl-guide girl-win",
    "car": "car-che shangche zuoche chelun jingche car-sentence car-guide car-win",
    "car-main": "car-che", "car-words": "shangche zuoche chelun jingche",
    "car-tail": "car-sentence car-guide car-win",
    "tooth": "tooth-ya yagao shuaya yashua tooth-sentence tooth-guide tooth-win",
    "tooth-main": "tooth-ya", "tooth-words": "yagao shuaya yashua",
    "tooth-tail": "tooth-sentence tooth-guide tooth-win",
    "seven": "seven-qi qikuai qise qige diqi seven-sentence seven-guide seven-win",
    "seven-main": "seven-qi", "seven-words": "qikuai qise qige diqi",
    "seven-tail": "seven-sentence seven-guide seven-win",
    "mouth": "mouth-kou koushao kaikou menkou mouth-sentence mouth-guide mouth-win",
    "mouth-main": "mouth-kou", "mouth-words": "koushao kaikou menkou",
    "mouth-tail": "mouth-sentence mouth-guide mouth-win",
    "six": "six-liu liuyi liuge liukuai six-sentence six-guide six-win",
    "six-main": "six-liu", "six-words": "liuyi liuge liukuai",
    "six-tail": "six-sentence six-guide six-win",
    "wood": "wood-mu muchai muchuang mucai muma wood-sentence wood-guide wood-win",
    "wood-main": "wood-mu", "wood-words": "muchai muchuang mucai muma",
    "wood-tail": "wood-sentence wood-guide wood-win",
}
for course, clip_names in expected.items():
    clips = batches.get(course)
    assert clips == clip_names.split(), (course, clips)
    assert set(clips) <= set(rows), (course, "missing voice row")
print("PASS: each scoped narration batch selects exactly its own clips")
