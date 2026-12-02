import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageStat


def is_blank_sheet(imgs):
    # Check if every frame is nearly uniform solid color (e.g. missing required props)
    max_std = 0.0
    for img in imgs:
        st = ImageStat.Stat(img)
        max_std = max(max_std, max(st.stddev))
    return max_std < 3.5


def make_sheet(frame_paths, out_path, labels):
    imgs = []
    for p in frame_paths:
        if Path(p).exists():
            imgs.append(Image.open(p).convert("RGB"))
    if not imgs:
        return False
    if is_blank_sheet(imgs):
        return False
    while len(imgs) < 4:
        imgs.append(imgs[-1].copy())

    w, h = imgs[0].size
    pad = 8
    sheet = Image.new("RGB", (w * 2 + pad * 3, h * 2 + pad * 3), (18, 18, 22))
    draw = ImageDraw.Draw(sheet)

    positions = [
        (pad, pad),
        (w + pad * 2, pad),
        (pad, h + pad * 2),
        (w + pad * 2, h + pad * 2),
    ]
    for idx, (img, (x, y)) in enumerate(zip(imgs[:4], positions)):
        if img.size != (w, h):
            img = img.resize((w, h), Image.Resampling.LANCZOS)
        sheet.paste(img, (x, y))
        lbl = labels[idx] if idx < len(labels) else f"f{idx}"
        draw.rectangle([x + 6, y + 6, x + 78, y + 28], fill=(0, 0, 0))
        draw.text((x + 12, y + 10), lbl, fill=(255, 255, 255))

    sheet.save(out_path, "JPEG", quality=88)
    return True


if __name__ == "__main__":
    manifest = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    ok = 0
    for item in manifest:
        if make_sheet(item["frames"], item["out"], item["labels"]):
            ok += 1
    print(f"Stitched {ok}/{len(manifest)} non-blank contact sheets")
