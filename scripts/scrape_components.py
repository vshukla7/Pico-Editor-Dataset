import concurrent.futures
import hashlib
import io
import json
import os
import re
import threading
import time
import urllib.error
import urllib.request
import zipfile
from pathlib import Path

BASE_DIR = Path("D:/code playground/Pico-Editor-Dataset")
REPOS_JSON = BASE_DIR / "metadata" / "repos.json"
RAW_DIR = BASE_DIR / "raw"
COMP_DIR = RAW_DIR / "components"
JSONL_PATH = RAW_DIR / "components.jsonl"
PROCESSED_PATH = BASE_DIR / "metadata" / "processed_repos.txt"

COMP_DIR.mkdir(parents=True, exist_ok=True)
(BASE_DIR / "metadata").mkdir(parents=True, exist_ok=True)

TARGET_COUNT = int(os.environ.get("TARGET_COUNT", "5300"))
MIN_LINES = int(os.environ.get("MIN_LINES", "30"))
MAX_LINES = int(os.environ.get("MAX_LINES", "500"))
MAX_LOCAL_IMPORTS = int(os.environ.get("MAX_LOCAL_IMPORTS", "4"))
MAX_ZIP_BYTES = 100 * 1024 * 1024  # 100 MB cap per repo zip

SKIP_PARTS = {
    "node_modules",
    ".git",
    "dist",
    "build",
    ".next",
    "out",
    ".turbo",
    ".cache",
    "coverage",
    "__tests__",
    "test",
    "tests",
}

REMOTION_APIS = [
    "useCurrentFrame",
    "useVideoConfig",
    "spring",
    "interpolate",
    "interpolateColors",
    "Sequence",
    "Series",
    "TransitionSeries",
    "AbsoluteFill",
    "Composition",
    "Still",
    "Audio",
    "Video",
    "OffthreadVideo",
    "Img",
    "staticFile",
    "Loop",
    "Freeze",
    "random",
    "Easing",
]

CORE_ANIMATION_APIS = {
    "useCurrentFrame",
    "spring",
    "interpolate",
    "interpolateColors",
    "Sequence",
    "Series",
    "TransitionSeries",
    "AbsoluteFill",
}

API_REGEXES = {api: re.compile(rf"\b{api}\b") for api in REMOTION_APIS}
REMOTION_IMPORT_RE = re.compile(r"""from\s+["'](@remotion/[^"']+|remotion)["']""")
EXPORT_RE = re.compile(r"(export\s+(const|function|default|type|interface)|React\.FC|module\.exports)")
JSX_RE = re.compile(r"<[A-Za-z][A-Za-z0-9.]*")
LOCAL_IMPORT_RE = re.compile(r"""import\s+[\s\S]*?from\s+["']\.\.?/[^"']+["']""")
COMMENT_BLOCK_RE = re.compile(r"/\*[\s\S]*?\*/")
COMMENT_LINE_RE = re.compile(r"//.*$", re.MULTILINE)
WHITESPACE_RE = re.compile(r"\s+")

lock = threading.Lock()
seen_hashes = set()
processed_repos = set()
total_saved = 0


def load_existing():
    global total_saved
    if JSONL_PATH.exists():
        with JSONL_PATH.open("r", encoding="utf-8", errors="ignore") as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                try:
                    obj = json.loads(line)
                    if obj.get("sha256"):
                        seen_hashes.add(obj["sha256"])
                    total_saved += 1
                except Exception:
                    pass
    if PROCESSED_PATH.exists():
        with PROCESSED_PATH.open("r", encoding="utf-8", errors="ignore") as f:
            for line in f:
                if line.strip():
                    processed_repos.add(line.strip())


def normalize_code(code: str) -> str:
    s = COMMENT_BLOCK_RE.sub("", code)
    s = COMMENT_LINE_RE.sub("", s)
    s = WHITESPACE_RE.sub(" ", s).strip()
    return s


def analyze_component(code: str):
    lines_arr = code.splitlines()
    lines = len(lines_arr)
    if lines < MIN_LINES or lines > MAX_LINES:
        return None

    rem_imports = REMOTION_IMPORT_RE.findall(code)
    if not rem_imports:
        return None

    if not EXPORT_RE.search(code):
        return None

    if not JSX_RE.search(code):
        return None

    apis_used = [api for api, rx in API_REGEXES.items() if rx.search(code)]
    if not any(a in CORE_ANIMATION_APIS for a in apis_used):
        return None

    local_imports = LOCAL_IMPORT_RE.findall(code)
    if len(local_imports) > MAX_LOCAL_IMPORTS:
        return None

    if any(len(l) > 500 for l in lines_arr):
        return None
    if "data:image/" in code and len(code) > 25000:
        return None

    return {
        "lines": lines,
        "chars": len(code),
        "apis_used": apis_used,
        "local_import_count": len(local_imports),
        "remotion_imports": sorted(set(rem_imports)),
    }


def download_zip(full_name: str, default_branch: str):
    branches = []
    for b in [default_branch, "main", "master"]:
        if b and b not in branches:
            branches.append(b)

    last_err = "unknown"
    is_transient = False

    for branch in branches:
        url = f"https://codeload.github.com/{full_name}/zip/refs/heads/{branch}"
        for attempt in range(3):
            req = urllib.request.Request(
                url, headers={"User-Agent": "pico-editor-dataset-scraper"}
            )
            try:
                with urllib.request.urlopen(req, timeout=35) as resp:
                    buf = io.BytesIO()
                    downloaded = 0
                    while True:
                        chunk = resp.read(256 * 1024)
                        if not chunk:
                            break
                        downloaded += len(chunk)
                        if downloaded > MAX_ZIP_BYTES:
                            return None, f"too_large (>{MAX_ZIP_BYTES // (1024*1024)}MB)", False
                        buf.write(chunk)
                    buf.seek(0)
                    return buf, None, False
            except urllib.error.HTTPError as e:
                last_err = f"HTTP {e.code}"
                if e.code == 404:
                    is_transient = False
                    break  # try next branch
                is_transient = e.code >= 500 or e.code == 429
                time.sleep(2 * (attempt + 1))
            except Exception as e:
                last_err = str(e)
                is_transient = True
                time.sleep(2 * (attempt + 1))

    return None, last_err, is_transient


def safe_name(name: str) -> str:
    return re.sub(r"[^A-Za-z0-9_.-]", "_", name)[:60]


def mark_processed(full_name: str):
    with lock:
        if full_name not in processed_repos:
            with PROCESSED_PATH.open("a", encoding="utf-8") as f:
                f.write(full_name + "\n")
            processed_repos.add(full_name)


def process_repo(idx: int, total: int, repo: dict):
    global total_saved
    with lock:
        if total_saved >= TARGET_COUNT:
            return
        if repo["full_name"] in processed_repos:
            return

    full_name = repo["full_name"]
    buf, err, is_transient = download_zip(full_name, repo.get("default_branch", "main"))
    if err or buf is None:
        print(f"[{idx}/{total}] {full_name} -> skip ({err})", flush=True)
        if not is_transient:
            mark_processed(full_name)
        return

    remotion_version = None
    has_remotion_pkg = False
    extracted = []

    try:
        with zipfile.ZipFile(buf) as zf:
            names = zf.namelist()
            for name in names:
                parts = name.split("/")
                if parts[-1] == "package.json" and len(parts) <= 3:
                    try:
                        pkg = json.loads(zf.read(name).decode("utf-8", errors="ignore"))
                        deps = {}
                        deps.update(pkg.get("dependencies") or {})
                        deps.update(pkg.get("devDependencies") or {})
                        if "remotion" in deps:
                            has_remotion_pkg = True
                            remotion_version = deps["remotion"]
                            break
                        for k, v in deps.items():
                            if k.startswith("@remotion/"):
                                has_remotion_pkg = True
                                if not remotion_version:
                                    remotion_version = v
                    except Exception:
                        pass

            code_names = []
            for name in names:
                lower = name.lower()
                if not (lower.endswith(".tsx") or lower.endswith(".jsx")):
                    continue
                if (
                    lower.endswith(".test.tsx")
                    or lower.endswith(".spec.tsx")
                    or lower.endswith(".stories.tsx")
                    or lower.endswith(".test.jsx")
                    or lower.endswith(".spec.jsx")
                    or lower.endswith(".stories.jsx")
                    or lower.endswith(".d.ts")
                ):
                    continue
                parts = set(name.split("/"))
                if parts & SKIP_PARTS:
                    continue
                code_names.append(name)

            for name in code_names:
                try:
                    code = zf.read(name).decode("utf-8", errors="ignore")
                except Exception:
                    continue
                analysis = analyze_component(code)
                if not analysis:
                    continue
                norm = normalize_code(code)
                if len(norm) < 200:
                    continue
                sha = hashlib.sha256(norm.encode("utf-8")).hexdigest()
                rel_path = "/".join(name.split("/")[1:]) if "/" in name else name
                extracted.append((rel_path, code, analysis, sha))
    except Exception as e:
        print(f"[{idx}/{total}] {full_name} -> zip error ({e})", flush=True)
        mark_processed(full_name)
        return

    repo_saved = 0
    with lock:
        for rel_path, code, analysis, sha in extracted:
            if total_saved >= TARGET_COUNT:
                break
            if sha in seen_hashes:
                continue
            seen_hashes.add(sha)
            total_saved += 1
            repo_saved += 1

            comp_id = f"rem_{total_saved:05d}"
            ext = Path(rel_path).suffix or ".tsx"
            base = safe_name(Path(rel_path).stem)
            out_name = f"{comp_id}_{base}{ext}"
            (COMP_DIR / out_name).write_text(code, encoding="utf-8")

            record = {
                "id": comp_id,
                "file": f"components/{out_name}",
                "repo": full_name,
                "stars": repo.get("stars", 0),
                "license": repo.get("license"),
                "remotion_version": remotion_version,
                "has_remotion_pkg": has_remotion_pkg,
                "source_path": rel_path,
                "lines": analysis["lines"],
                "chars": analysis["chars"],
                "local_import_count": analysis["local_import_count"],
                "remotion_apis": analysis["apis_used"],
                "remotion_imports": analysis["remotion_imports"],
                "sha256": sha,
                "code": code,
            }
            with JSONL_PATH.open("a", encoding="utf-8") as jf:
                jf.write(json.dumps(record, ensure_ascii=False) + "\n")

        if full_name not in processed_repos:
            with PROCESSED_PATH.open("a", encoding="utf-8") as pf:
                pf.write(full_name + "\n")
            processed_repos.add(full_name)
        current_total = total_saved

    print(
        f"[{idx}/{total}] {full_name} ({repo.get('stars', 0)}*) -> +{repo_saved} (total={current_total})",
        flush=True,
    )


def main():
    load_existing()
    repos = json.loads(REPOS_JSON.read_text(encoding="utf-8"))
    print(
        f"Loaded {len(repos)} repos. Already saved: {total_saved}. Target: {TARGET_COUNT}",
        flush=True,
    )

    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        futures = []
        for idx, repo in enumerate(repos, 1):
            if repo["full_name"] in processed_repos:
                continue
            futures.append(ex.submit(process_repo, idx, len(repos), repo))
        for fut in concurrent.futures.as_completed(futures):
            try:
                fut.result()
            except Exception as e:
                print("Worker error:", e, flush=True)

    print(f"\nFinished scraping! Total unique components saved: {total_saved}", flush=True)


if __name__ == "__main__":
    main()
