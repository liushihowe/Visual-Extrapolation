"""从 RL 后 (ckpt-20) 生成图中选 after 分数最高的 48 张, 拼成 hero 背景拼贴图.

输出 assets/images/hero-bg.jpg (2048x1536, 8 列 x 6 行).
"""

import json
from pathlib import Path

from PIL import Image

GEN_DIR = Path("/media/4t_1/shhliu/icassp2027/exp_4_downstream/rl_trainer/Flow-Factory/dataset/hpdv3_prompt/gen")
PAGE_DIR = Path(__file__).resolve().parent.parent
COLS, ROWS, CELL = 8, 6, 256


def main():
    scored = [json.loads(line) for line in (GEN_DIR / "ckpt-20" / "samples_scored.jsonl").open(encoding="utf-8")]
    top = sorted(scored, key=lambda record: record["rewards"]["t2i_score"], reverse=True)[: COLS * ROWS]

    canvas = Image.new("RGB", (COLS * CELL, ROWS * CELL))
    for index, record in enumerate(top):
        source = GEN_DIR / "ckpt-20" / record["image"]
        cell = Image.open(source).convert("RGB").resize((CELL, CELL), Image.LANCZOS)
        canvas.paste(cell, ((index % COLS) * CELL, (index // COLS) * CELL))

    out = PAGE_DIR / "assets" / "images" / "hero-bg.jpg"
    canvas.save(out, "JPEG", quality=88)
    print(f"{len(top)} images -> {out} ({canvas.size[0]}x{canvas.size[1]})")


if __name__ == "__main__":
    main()
