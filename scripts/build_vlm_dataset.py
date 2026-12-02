import json
import random
import re
import shutil
from pathlib import Path

BASE_DIR = Path("D:/code playground/Pico-Editor-Dataset")
CLEAN_JSONL = BASE_DIR / "clean" / "remotion_2k.jsonl"
SHEETS_DIR = BASE_DIR / "sheets"
BUNDLE_DIR = BASE_DIR / "colab_bundle"
BUNDLE_SHEETS = BUNDLE_DIR / "sheets"

BUNDLE_DIR.mkdir(parents=True, exist_ok=True)
BUNDLE_SHEETS.mkdir(parents=True, exist_ok=True)

SYSTEM_PROMPT = (
    "You are Pico-Editor, an expert Remotion v4 motion graphics and video editing engineer. "
    "Given a visual reference contact sheet (showing animation keyframes f=0, f=20, f=45, f=75) "
    "and/or a motion design prompt, output clean, production-grade Remotion TSX code using "
    "useCurrentFrame, useVideoConfig, spring, interpolate, AbsoluteFill, and Sequence."
)

HEX_RE = re.compile(r"#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b")
FONT_IMPORT_RE = re.compile(r"@remotion/google-fonts/([A-Za-z0-9_]+)")
COMP_NAME_RE = re.compile(r"export\s+(?:default\s+)?(?:function|const)\s+([A-Z][A-Za-z0-9_]*)")
JSX_TEXT_RE = re.compile(r">([A-Za-z0-9][A-Za-z0-9 ,.!?'\"$%+\-:&/]{2,42})<")

VISION_TEMPLATES = [
    "Recreate the Remotion motion graphic shown in this 4-frame contact sheet (f=0, f=20, f=45, f=75). {details}",
    "Look at the 2x2 animation storyboard frames (f=0 to f=75) and write the exact Remotion TSX component for it. {details}",
    "Generate a complete Remotion video component matching the layout, colors, and frame-by-frame motion in this image sheet. {details}",
    "Build this Remotion motion graphic scene shown across keyframes f=0, 20, 45, 75. {details}",
]

TEXT_TEMPLATES = [
    "Create a complete Remotion TSX motion graphics component. {details}",
    "Write production-ready Remotion React code for this video scene: {details}",
    "Build a Remotion animation component with the following design and timing specs: {details}",
]


def camel_to_words(name: str) -> str:
    s = re.sub(r"([a-z0-9])([A-Z])", r"\1 \2", name)
    s = s.replace("_", " ").replace("-", " ")
    return re.sub(r"\s+", " ", s).strip()


def extract_prompt_details(rec: dict) -> str:
    code = rec["code"]
    parts = []

    # 1. Title / description if available (e.g. Ayphic templates)
    if rec.get("title"):
        t = rec["title"].strip()
        d = (rec.get("description") or "").strip()
        if d and d.lower() != t.lower():
            parts.append(f"Concept: {t} — {d}.")
        else:
            parts.append(f"Concept: {t}.")
    else:
        m = COMP_NAME_RE.search(code)
        if m:
            parts.append(f"Scene/Component: {camel_to_words(m.group(1))}.")

    # 2. Aspect ratio / layout
    if rec.get("aspectRatio"):
        parts.append(f"Aspect ratio: {rec['aspectRatio']}.")
    elif re.search(r"1080.*1920|9:16|vertical|reel|short", code, re.I):
        parts.append("Format: 9:16 vertical reel/short (1080x1920).")
    else:
        parts.append("Format: 16:9 landscape (1920x1080).")

    # 3. Colors
    colors = []
    for c in HEX_RE.findall(code):
        cl = c.lower()
        if cl not in colors:
            colors.append(cl)
        if len(colors) >= 5:
            break
    if colors:
        parts.append(f"Palette: {', '.join(colors)}.")

    # 4. Fonts
    fonts = FONT_IMPORT_RE.findall(code)
    if fonts:
        parts.append(f"Fonts: {', '.join(dict.fromkeys(fonts))}.")

    # 5. Animation & visual techniques
    techs = []
    apis = set(rec.get("remotion_apis") or [])
    if "spring" in apis:
        techs.append("spring physics pop/bounce")
    if "interpolate" in apis:
        techs.append("frame-interpolated motion")
    if "interpolateColors" in apis:
        techs.append("animated color transitions")
    if "Easing" in apis:
        techs.append("custom easing curves")
    if "TransitionSeries" in apis:
        techs.append("TransitionSeries scene transitions")
    elif "Sequence" in apis or "Series" in apis:
        techs.append("multi-beat Sequence timing")
    if "<svg" in code.lower() or "@remotion/shapes" in code or "@remotion/paths" in code:
        techs.append("SVG vector shapes/paths")
    if "linear-gradient" in code or "radial-gradient" in code:
        techs.append("gradient styling")
    if "blur(" in code or "drop-shadow" in code or "boxShadow" in code:
        techs.append("glow/blur depth effects")
    if "lucide-react" in code:
        techs.append("Lucide UI icons")
    if techs:
        parts.append("Motion & effects: " + ", ".join(techs) + ".")

    # 6. Visible text snippets (up to 4 clean phrases)
    texts = []
    for m in JSX_TEXT_RE.findall(code):
        txt = m.strip()
        if "{" in txt or "}" in txt or ";" in txt or "=>" in txt:
            continue
        if txt not in texts:
            texts.append(f'"{txt}"')
        if len(texts) >= 4:
            break
    if texts:
        parts.append("On-screen text includes: " + ", ".join(texts) + ".")

    return " ".join(parts)


def main():
    random.seed(42)
    rows = [json.loads(l) for l in CLEAN_JSONL.read_text(encoding="utf-8").splitlines() if l.strip()]

    # Clear old bundle sheets
    for f in BUNDLE_SHEETS.glob("*.jpg"):
        f.unlink()

    vlm_records = []
    with_image_count = 0
    text_only_count = 0

    for idx, rec in enumerate(rows):
        sheet_src = SHEETS_DIR / f"{rec['id']}.jpg"
        has_image = sheet_src.exists()
        details = extract_prompt_details(rec)

        if has_image:
            dst_name = f"{rec['id']}.jpg"
            shutil.copy2(sheet_src, BUNDLE_SHEETS / dst_name)
            tmpl = VISION_TEMPLATES[idx % len(VISION_TEMPLATES)]
            user_text = tmpl.format(details=details)
            rel_img = f"sheets/{dst_name}"
            with_image_count += 1
            messages = [
                {"role": "system", "content": SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": [
                        {"type": "image", "image": rel_img},
                        {"type": "text", "text": user_text},
                    ],
                },
                {"role": "assistant", "content": rec["code"]},
            ]
        else:
            tmpl = TEXT_TEMPLATES[idx % len(TEXT_TEMPLATES)]
            user_text = tmpl.format(details=details)
            text_only_count += 1
            messages = [
                {"role": "system", "content": SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": [{"type": "text", "text": user_text}],
                },
                {"role": "assistant", "content": rec["code"]},
            ]

        vlm_records.append({
            "id": rec["id"],
            "origin": rec.get("origin"),
            "has_image": has_image,
            "image": f"sheets/{rec['id']}.jpg" if has_image else None,
            "prompt": user_text,
            "code": rec["code"],
            "messages": messages,
        })

    # Shuffle and split 95% train / 5% val (keeping balanced image vs text)
    img_rows = [r for r in vlm_records if r["has_image"]]
    txt_rows = [r for r in vlm_records if not r["has_image"]]
    random.shuffle(img_rows)
    random.shuffle(txt_rows)

    val_img_n = max(10, int(len(img_rows) * 0.08)) if img_rows else 0
    val_txt_n = max(20, int(len(txt_rows) * 0.05)) if txt_rows else 0

    val_set = img_rows[:val_img_n] + txt_rows[:val_txt_n]
    train_set = img_rows[val_img_n:] + txt_rows[val_txt_n:]
    random.shuffle(train_set)
    random.shuffle(val_set)

    # Also save an image-only focused subset for quick VLM ablation / fast Colab runs
    with (BUNDLE_DIR / "train_vlm.jsonl").open("w", encoding="utf-8") as f:
        for r in train_set:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")
    with (BUNDLE_DIR / "val_vlm.jsonl").open("w", encoding="utf-8") as f:
        for r in val_set:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")
    with (BUNDLE_DIR / "train_vision_only.jsonl").open("w", encoding="utf-8") as f:
        for r in img_rows[val_img_n:]:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")

    # Save the standardized Dynamic Benchmark Prompt (Base Model BEFORE vs Pico-Editor AFTER)
    benchmark = {
        "name": "pico_editor_dynamic_benchmark_v1",
        "fps": 30,
        "durationInFrames": 150,
        "width": 1920,
        "height": 1080,
        "system_prompt": SYSTEM_PROMPT,
        "prompt": (
            "Create a complete, self-contained 5-second (150 frames @ 30fps, 1920x1080) "
            "Remotion TSX component named DynamicShowcase. "
            "Visual style: Dark obsidian #09090B background with a subtle animated radial purple-blue glow, "
            "a top pill badge saying 'PICO-EDITOR AI' that springs in at frame 0, "
            "a bold kinetic headline 'Motion Code Reimagined' sliding up with spring physics at frame 12, "
            "an animated counter card climbing smoothly from 0% to 100% between frames 30 and 95 using interpolate, "
            "and a glowing progress bar filling across the bottom. "
            "Use only 'react' and 'remotion' imports (no external assets or local imports) and export DynamicShowcase."
        ),
    }
    (BUNDLE_DIR / "benchmark_prompt.json").write_text(
        json.dumps(benchmark, indent=2), encoding="utf-8"
    )

    summary = {
        "total_records": len(vlm_records),
        "with_rendered_contact_sheet_image": with_image_count,
        "text_only_records": text_only_count,
        "train_count": len(train_set),
        "val_count": len(val_set),
        "vision_only_train_count": len(img_rows[val_img_n:]),
        "benchmark_file": "benchmark_prompt.json",
    }
    (BUNDLE_DIR / "dataset_summary.json").write_text(
        json.dumps(summary, indent=2), encoding="utf-8"
    )
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
