"""生成主页 data.js.

两种模式:
  正式: python3 build/data.py            读 gen/{base,ckpt-20}/samples_scored.jsonl (打分完成后)
  预览: python3 build/data.py --stub     无打分结果时, 用确定性伪随机占位分数 (页面顶部显示提示横幅)

同时把 summary 落一份 JSON 到 assets/data/reward_summary.json.
"""

import hashlib
import json
import math
import random
import statistics
import sys
from pathlib import Path

GEN_DIR = Path("/media/4t_1/shhliu/icassp2027/exp_4_downstream/rl_trainer/Flow-Factory/dataset/hpdv3_prompt/gen")
PAGE_DIR = Path(__file__).resolve().parent.parent


def load_pairs():
    """按 id 对齐 base 与 ckpt-20 的记录, 保持 samples.jsonl 原始顺序."""
    base_records = [json.loads(line) for line in (GEN_DIR / "base" / "samples.jsonl").open(encoding="utf-8")]
    after_records = [json.loads(line) for line in (GEN_DIR / "ckpt-20" / "samples.jsonl").open(encoding="utf-8")]
    by_id = {record["id"]: record for record in after_records}
    pairs = []
    for record in base_records:
        after = by_id[record["id"]]
        pairs.append({"id": record["id"], "prompt": record["prompt"]})
    return pairs


def stub_scores(pair):
    """确定性占位分数: 只为预览布局, 页面顶部有横幅声明."""
    seed = int(hashlib.md5(pair["id"].encode()).hexdigest()[:8], 16)
    rng = random.Random(seed)
    base = max(1.6, min(6.4, rng.gauss(4.15, 0.85)))
    delta = max(-2.0, min(3.0, rng.gauss(0.55, 0.65)))
    return base, base + delta


def read_scored(tag):
    path = GEN_DIR / tag / "samples_scored.jsonl"
    if not path.exists():
        return None
    scored = {}
    for line in path.open(encoding="utf-8"):
        record = json.loads(line)
        scored[record["id"]] = record["rewards"]["t2i_score"]
    return scored


def main():
    stub = "--stub" in sys.argv
    pairs = load_pairs()

    if stub:
        for pair in pairs:
            pair["base"], pair["after"] = stub_scores(pair)
    else:
        base_scores = read_scored("base")
        after_scores = read_scored("ckpt-20")
        if base_scores is None or after_scores is None:
            sys.exit("samples_scored.jsonl 缺失: 打分尚未完成; 预览用 --stub")
        for pair in pairs:
            pair["base"] = base_scores[pair["id"]]
            pair["after"] = after_scores[pair["id"]]

    base_values = [pair["base"] for pair in pairs]
    after_values = [pair["after"] for pair in pairs]
    deltas = [pair["after"] - pair["base"] for pair in pairs]

    payload = {
        "meta": {
            "preview": stub,
            "nPrompts": len(pairs),
        },
        "summary": {
            "baseMean": statistics.mean(base_values),
            "afterMean": statistics.mean(after_values),
            "baseStd": statistics.pstdev(base_values),
            "afterStd": statistics.pstdev(after_values),
            "baseMin": min(base_values),
            "baseMax": max(base_values),
            "afterMin": min(after_values),
            "afterMax": max(after_values),
            "meanDelta": statistics.mean(deltas),
            "winRate": sum(1 for delta in deltas if delta > 0) / len(deltas),
        },
        "pairs": pairs,
    }

    data_js = "window.VE_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    (PAGE_DIR / "data.js").write_text(data_js, encoding="utf-8")

    summary_out = {
        "n": len(pairs),
        "stub": stub,
        "base": payload["summary"],
        "per_pair": [
            {"id": pair["id"], "base": pair["base"], "after": pair["after"]}
            for pair in pairs
        ],
    }
    out_dir = PAGE_DIR / "assets" / "data"
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "reward_summary.json").write_text(
        json.dumps(summary_out, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    summary = payload["summary"]
    print(
        f"{'[stub] ' if stub else ''}{len(pairs)} pairs -> data.js | "
        f"base {summary['baseMean']:.3f} -> after {summary['afterMean']:.3f} "
        f"(mean delta {summary['meanDelta']:+.3f}, win {summary['winRate'] * 100:.1f}%)"
    )


if __name__ == "__main__":
    main()
