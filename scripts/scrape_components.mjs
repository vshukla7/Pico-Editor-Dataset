import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";

const BASE_DIR = path.resolve("D:/code playground/Pico-Editor-Dataset");
const REPOS_JSON = path.join(BASE_DIR, "metadata", "repos.json");
const CLONE_DIR = path.join(BASE_DIR, "_tmp_repos");
const RAW_DIR = path.join(BASE_DIR, "raw");
const COMP_DIR = path.join(RAW_DIR, "components");
const JSONL_PATH = path.join(RAW_DIR, "components.jsonl");
const PROCESSED_PATH = path.join(BASE_DIR, "metadata", "processed_repos.txt");

fs.mkdirSync(CLONE_DIR, { recursive: true });
fs.mkdirSync(COMP_DIR, { recursive: true });

const TARGET_COUNT = parseInt(process.env.TARGET_COUNT || "1400", 10);
const MIN_LINES = parseInt(process.env.MIN_LINES || "35", 10);
const MAX_LINES = parseInt(process.env.MAX_LINES || "450", 10);
const MAX_LOCAL_IMPORTS = parseInt(process.env.MAX_LOCAL_IMPORTS || "3", 10);

const SKIP_DIRS = new Set([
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
]);

const REMOTION_APIS = [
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
];

function loadExistingState() {
  const seenHashes = new Set();
  const processedRepos = new Set();
  let count = 0;

  if (fs.existsSync(JSONL_PATH)) {
    const lines = fs.readFileSync(JSONL_PATH, "utf8").split("\n");
    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const obj = JSON.parse(line);
        if (obj.sha256) seenHashes.add(obj.sha256);
        count++;
      } catch {}
    }
  }

  if (fs.existsSync(PROCESSED_PATH)) {
    const lines = fs.readFileSync(PROCESSED_PATH, "utf8").split("\n");
    for (const l of lines) {
      if (l.trim()) processedRepos.add(l.trim());
    }
  }

  return { seenHashes, processedRepos, count };
}

function normalizeCodeForHash(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

function walkTsxFiles(dir, results = []) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const ent of entries) {
    if (ent.isDirectory()) {
      if (SKIP_DIRS.has(ent.name)) continue;
      walkTsxFiles(path.join(dir, ent.name), results);
    } else if (ent.isFile()) {
      const lower = ent.name.toLowerCase();
      if (
        lower.endsWith(".tsx") &&
        !lower.endsWith(".test.tsx") &&
        !lower.endsWith(".spec.tsx") &&
        !lower.endsWith(".stories.tsx") &&
        !lower.endsWith(".d.ts")
      ) {
        results.push(path.join(dir, ent.name));
      }
    }
  }
  return results;
}

function findRemotionPackageInfo(repoDir) {
  let remotionVersion = null;
  let hasRemotionDep = false;

  const pkgFiles = [];
  const checkPkg = (p) => {
    if (fs.existsSync(p)) pkgFiles.push(p);
  };
  checkPkg(path.join(repoDir, "package.json"));

  // Check 1 level deep (monorepos / templates)
  try {
    for (const ent of fs.readdirSync(repoDir, { withFileTypes: true })) {
      if (ent.isDirectory() && !SKIP_DIRS.has(ent.name)) {
        checkPkg(path.join(repoDir, ent.name, "package.json"));
      }
    }
  } catch {}

  for (const pkgPath of pkgFiles) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
      const allDeps = {
        ...(pkg.dependencies || {}),
        ...(pkg.devDependencies || {}),
      };
      if (allDeps.remotion) {
        hasRemotionDep = true;
        remotionVersion = allDeps.remotion;
        break;
      }
      for (const k of Object.keys(allDeps)) {
        if (k.startsWith("@remotion/")) {
          hasRemotionDep = true;
          if (!remotionVersion) remotionVersion = allDeps[k];
        }
      }
    } catch {}
  }
  return { hasRemotionDep, remotionVersion };
}

function analyzeComponent(code) {
  const linesArr = code.split(/\r?\n/);
  const lines = linesArr.length;
  if (lines < MIN_LINES || lines > MAX_LINES) return null;

  // Must import from remotion or @remotion/*
  const remotionImportMatches = code.match(
    /from\s+["'](@remotion\/[^"']+|remotion)["']/g
  );
  if (!remotionImportMatches || remotionImportMatches.length === 0) return null;

  // Must export or define a React component
  const hasExport =
    /export\s+(const|function|default|type|interface)/.test(code) ||
    /React\.FC/.test(code);
  if (!hasExport) return null;

  // Must have JSX
  if (!/<[A-Za-z][A-Za-z0-9.]*/.test(code)) return null;

  // Check Remotion APIs used
  const apisUsed = REMOTION_APIS.filter((api) =>
    new RegExp(`\\b${api}\\b`).test(code)
  );
  const hasAnimationCore = apisUsed.some((a) =>
    [
      "useCurrentFrame",
      "spring",
      "interpolate",
      "interpolateColors",
      "Sequence",
      "Series",
      "TransitionSeries",
      "AbsoluteFill",
    ].includes(a)
  );
  if (!hasAnimationCore) return null;

  // Count relative local imports
  const localImports =
    code.match(/import\s+[\s\S]*?from\s+["']\.\.?\/[^"']+["']/g) || [];
  if (localImports.length > MAX_LOCAL_IMPORTS) return null;

  // Filter out huge base64 blobs or minified lines
  if (linesArr.some((l) => l.length > 500)) return null;
  if (code.includes("data:image/") && code.length > 25000) return null;

  return {
    lines,
    chars: code.length,
    apisUsed,
    localImportCount: localImports.length,
    remotionImports: remotionImportMatches.map((m) =>
      m.replace(/^from\s+["']|["']$/g, "")
    ),
  };
}

function safeFileName(name) {
  return name.replace(/[^A-Za-z0-9_.-]/g, "_").slice(0, 60);
}

function rmDirSafe(dirPath) {
  try {
    fs.rmSync(dirPath, { recursive: true, force: true, maxRetries: 3 });
  } catch {}
}

function main() {
  if (!fs.existsSync(REPOS_JSON)) {
    console.error("repos.json not found! Run discover_repos.mjs first.");
    process.exit(1);
  }

  const repos = JSON.parse(fs.readFileSync(REPOS_JSON, "utf8"));
  const { seenHashes, processedRepos, count: initialCount } = loadExistingState();
  let totalSaved = initialCount;

  console.log(
    `Loaded ${repos.length} candidate repos. Already saved: ${totalSaved} components. Target: ${TARGET_COUNT}`
  );

  for (let i = 0; i < repos.length; i++) {
    if (totalSaved >= TARGET_COUNT) {
      console.log(`\nReached target of ${TARGET_COUNT} components!`);
      break;
    }

    const repo = repos[i];
    if (processedRepos.has(repo.full_name)) continue;

    // Skip huge monorepo remotion-dev/remotion? Wait: remotion-dev/remotion itself has awesome templates in packages/example & templates!
    const slug = repo.full_name.replace("/", "__");
    const repoDir = path.join(CLONE_DIR, slug);
    rmDirSafe(repoDir);

    console.log(
      `[${i + 1}/${repos.length}] Cloning ${repo.full_name} (stars: ${repo.stars}) | saved=${totalSaved}`
    );

    try {
      execFileSync(
        "git",
        ["clone", "--depth", "1", "--quiet", repo.clone_url, repoDir],
        {
          stdio: "pipe",
          timeout: 60000,
          env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
        }
      );
    } catch (e) {
      console.log(`  Clone failed/timeout, skipping.`);
      rmDirSafe(repoDir);
      fs.appendFileSync(PROCESSED_PATH, repo.full_name + "\n", "utf8");
      continue;
    }

    const { hasRemotionDep, remotionVersion } = findRemotionPackageInfo(repoDir);
    const tsxFiles = walkTsxFiles(repoDir);

    let repoSaved = 0;
    for (const filePath of tsxFiles) {
      if (totalSaved >= TARGET_COUNT) break;
      let code;
      try {
        code = fs.readFileSync(filePath, "utf8");
      } catch {
        continue;
      }

      const analysis = analyzeComponent(code);
      if (!analysis) continue;

      const norm = normalizeCodeForHash(code);
      if (norm.length < 200) continue;
      const sha256 = crypto.createHash("sha256").update(norm).digest("hex");
      if (seenHashes.has(sha256)) continue;

      seenHashes.add(sha256);
      totalSaved++;
      repoSaved++;

      const relPath = path.relative(repoDir, filePath).replace(/\\/g, "/");
      const id = `rem_${String(totalSaved).padStart(5, "0")}`;
      const baseName = safeFileName(path.basename(filePath, ".tsx"));
      const outTsxName = `${id}_${baseName}.tsx`;
      const outTsxPath = path.join(COMP_DIR, outTsxName);

      fs.writeFileSync(outTsxPath, code, "utf8");

      const record = {
        id,
        file: `components/${outTsxName}`,
        repo: repo.full_name,
        stars: repo.stars,
        license: repo.license,
        remotion_version: remotionVersion,
        has_remotion_pkg: hasRemotionDep,
        source_path: relPath,
        lines: analysis.lines,
        chars: analysis.chars,
        local_import_count: analysis.localImportCount,
        remotion_apis: analysis.apisUsed,
        remotion_imports: analysis.remotionImports,
        sha256,
        code,
      };
      fs.appendFileSync(JSONL_PATH, JSON.stringify(record) + "\n", "utf8");
    }

    console.log(
      `  Scanned ${tsxFiles.length} .tsx files -> extracted ${repoSaved} clean components (total: ${totalSaved})`
    );

    rmDirSafe(repoDir);
    fs.appendFileSync(PROCESSED_PATH, repo.full_name + "\n", "utf8");
  }

  rmDirSafe(CLONE_DIR);
  console.log(`\nDone! Total unique raw Remotion components saved: ${totalSaved}`);
}

main();
