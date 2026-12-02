import hashlib
import json
import re
from pathlib import Path

BASE_DIR = Path("D:/code playground/Pico-Editor-Dataset")
AYPHIC_DIR = BASE_DIR / "ayphic_templates"
COMP_DIR = AYPHIC_DIR / "components"
COMP_DIR.mkdir(parents=True, exist_ok=True)
OUT_JSONL = AYPHIC_DIR / "ayphic_all.jsonl"

STEP_DIRS = [175, 176, 177, 178, 179, 180, 181, 182, 184, 185, 186, 187, 188, 189, 190, 191]
LOG_ROOT = Path(
    r"C:\Users\pc\.gemini\antigravity\brain\02a48832-d066-493e-87ee-5ca6de520218\.system_generated\steps"
)

REMOTION_APIS = [
    "useCurrentFrame", "useVideoConfig", "spring", "interpolate", "interpolateColors",
    "Sequence", "Series", "TransitionSeries", "AbsoluteFill", "Composition", "Still",
    "Audio", "Video", "OffthreadVideo", "Img", "staticFile", "Loop", "Freeze", "random", "Easing",
]
API_REGEXES = {api: re.compile(rf"\b{api}\b") for api in REMOTION_APIS}
REMOTION_IMPORT_RE = re.compile(r"""from\s+["'](@remotion/[^"']+|remotion|ayphic-[^"']+)["']""")
LOCAL_IMPORT_RE = re.compile(r"""import\s+[\s\S]*?from\s+["'](\.\.?/[^"']+|@/[^"']+)["']""")


def norm_hash(code: str) -> str:
    s = re.sub(r"/\*[\s\S]*?\*/", "", code)
    s = re.sub(r"//.*$", "", s, flags=re.MULTILINE)
    s = re.sub(r"\s+", " ", s).strip()
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


def safe(s: str) -> str:
    return re.sub(r"[^A-Za-z0-9_.-]", "_", s)[:50]


def main():
    seen = set()
    records = []

    def add_item(title, desc, tags, aspect, source, rel_path, code, template_id=None):
        if not code or not code.strip():
            return
        lines = len(code.splitlines())
        if lines < 15:
            return
        h = norm_hash(code)
        if h in seen:
            return
        seen.add(h)

        idx = len(records) + 1
        cid = f"ayphic_{idx:04d}"
        stem = safe(Path(rel_path).stem if rel_path else title)
        fname = f"{cid}_{stem}.tsx"
        (COMP_DIR / fname).write_text(code, encoding="utf-8")

        apis = [a for a, rx in API_REGEXES.items() if rx.search(code)]
        rem_imps = sorted(set(REMOTION_IMPORT_RE.findall(code)))
        loc_imps = LOCAL_IMPORT_RE.findall(code)

        records.append({
            "id": cid,
            "file": f"ayphic_templates/components/{fname}",
            "repo": "ayphic-editor/templates",
            "stars": 9999,
            "license": "Proprietary-User-Owned",
            "remotion_version": "4.x",
            "source_path": rel_path or title,
            "source": source,
            "template_id": template_id,
            "title": title,
            "description": desc,
            "tags": tags,
            "aspectRatio": aspect,
            "lines": lines,
            "chars": len(code),
            "local_import_count": len(loc_imps),
            "remotion_apis": apis,
            "remotion_imports": rem_imps,
            "sha256": h,
            "code": code,
        })

    # 1. Extract all 16 Ayphic MCP templates (main code + all component files)
    for step_id in STEP_DIRS:
        p = LOG_ROOT / str(step_id) / "output.txt"
        if not p.exists():
            continue
        data = json.loads(p.read_text(encoding="utf-8"))
        # Inspect schema keys dynamically
        tpl = data.get("template") or data
        tid = tpl.get("templateId") or data.get("templateId")
        title = tpl.get("title") or "Ayphic Template"
        desc = tpl.get("description") or ""
        tags = tpl.get("tags") or []
        aspect = tpl.get("aspectRatio") or "16:9"

        # Files dict or array
        files = tpl.get("files") or data.get("files") or {}
        if isinstance(files, dict):
            for fpath, fcode in files.items():
                if isinstance(fcode, str) and re.search(r"\.(tsx?|jsx?)$", fpath, re.I):
                    add_item(title, desc, tags, aspect, "ayphic-template-vfs", fpath, fcode, tid)
        elif isinstance(files, list):
            for fobj in files:
                if isinstance(fobj, dict):
                    fpath = fobj.get("path") or fobj.get("filePath") or fobj.get("name") or "component.jsx"
                    fcode = fobj.get("code") or fobj.get("content") or ""
                    add_item(title, desc, tags, aspect, "ayphic-template-vfs", fpath, fcode, tid)

        main_code = tpl.get("code") or data.get("code") or tpl.get("mainCode") or ""
        if main_code:
            add_item(title, desc, tags, aspect, "ayphic-template-main", f"{safe(title)}_main.tsx", main_code, tid)

        cap_code = tpl.get("captionsCode") or data.get("captionsCode") or ""
        if cap_code and len(cap_code.strip()) > 100:
            add_item(title, desc, tags, aspect, "ayphic-template-captions", f"{safe(title)}_captions.tsx", cap_code, tid)

    # 2. Extract local Ayphic shared captions & animations
    cap_dir = Path("D:/code playground/Ayphic/Backend/shared/ayphic-captions/src")
    if cap_dir.exists():
        for f in sorted(cap_dir.glob("*.jsx")):
            add_item(
                f"Ayphic Caption {f.stem}",
                "Ayphic built-in caption animation preset",
                ["captions", "subtitles", "ayphic"],
                "9:16",
                "ayphic-shared-captions",
                f"ayphic-captions/{f.name}",
                f.read_text(encoding="utf-8"),
            )

    anim_file = Path("D:/code playground/Ayphic/Backend/shared/ayphic-animations/src/index.jsx")
    if anim_file.exists():
        add_item(
            "Ayphic Animations Library",
            "Ayphic reusable motion graphics animation primitives",
            ["animations", "primitives", "ayphic"],
            "16:9",
            "ayphic-shared-animations",
            "ayphic-animations/index.jsx",
            anim_file.read_text(encoding="utf-8"),
        )

    with OUT_JSONL.open("w", encoding="utf-8") as out:
        for r in records:
            out.write(json.dumps(r, ensure_ascii=False) + "\n")

    print(f"Extracted {len(records)} unique Ayphic templates & components to {OUT_JSONL}")


if __name__ == "__main__":
    main()
