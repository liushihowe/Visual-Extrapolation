"""gen/{base,ckpt-20} 全部 1024x1024 PNG -> pairs/{id}-base|after.webp (640x640 q82).

断点续跑: 目标 webp 已存在则跳过.
"""

from multiprocessing import Pool
from pathlib import Path

from PIL import Image

GEN_DIR = Path("/media/4t_1/shhliu/icassp2027/exp_4_downstream/rl_trainer/Flow-Factory/dataset/hpdv3_prompt/gen")
OUT_DIR = Path("/media/4t_1/shhliu/icassp2027/论文/项目主页/Visual-Extrapolation/assets/images/pairs")
THUMB_SIZE = 640


def convert(task):
    source, target = task
    if target.exists():
        return "skip"
    image = Image.open(source).convert("RGB").resize((THUMB_SIZE, THUMB_SIZE), Image.LANCZOS)
    image.save(target, "WEBP", quality=82, method=6)
    return "done"


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    tasks = []
    for tag, suffix in (("base", "base"), ("ckpt-20", "after")):
        for png in sorted((GEN_DIR / tag / "images" / "hpdv3_prompt").glob("*.png")):
            tasks.append((png, OUT_DIR / f"{png.stem}-{suffix}.webp"))
    print(f"{len(tasks)} images to convert", flush=True)
    with Pool(16) as pool:
        statuses = pool.map(convert, tasks, chunksize=16)
    print(f"done: {statuses.count('done')}, skipped: {statuses.count('skip')}", flush=True)


if __name__ == "__main__":
    main()
