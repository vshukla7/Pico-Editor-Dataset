import fs from "node:fs";
import path from "node:path";

const BASE_DIR = path.resolve("D:/code playground/Pico-Editor-Dataset");
const RAW_JSONL = path.join(BASE_DIR, "raw", "components.jsonl");
const AYPHIC_JSONL = path.join(BASE_DIR, "ayphic_templates", "ayphic_all.jsonl");
const CLEAN_DIR = path.join(BASE_DIR, "clean");
const CLEAN_COMP_DIR = path.join(CLEAN_DIR, "components");
const CLEAN_JSONL = path.join(CLEAN_DIR, "remotion_2k.jsonl");
const STATS_JSON = path.join(CLEAN_DIR, "stats.json");

let ts = null;
let babelParser = null;
const tsPaths = [
  path.join(BASE_DIR, "_validator", "node_modules", "typescript", "lib", "typescript.js"),
  path.resolve("D:/code playground/Ayphic/Backend/node_modules/typescript/lib/typescript.js"),
];
for (const p of tsPaths) {
  if (fs.existsSync(p)) {
    ts = (await import("file:///" + p.replace(/\\/g, "/"))).default;
    break;
  }
}
const babelPath = path.resolve(
  "D:/code playground/Ayphic/Backend/server/node_modules/@babel/parser/lib/index.js"
);
if (!ts && fs.existsSync(babelPath)) {
  babelParser = (await import("file:///" + babelPath.replace(/\\/g, "/"))).default;
}

function checkTsxSyntax(code, fileName) {
  if (ts) {
    const sf = ts.createSourceFile(
      fileName,
      code,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX
    );
    const diags = sf.parseDiagnostics || [];
    const errors = diags
      .filter((d) => d.category === ts.DiagnosticCategory.Error)
      .map((d) => ts.flattenDiagnosticMessageText(d.messageText, " "));
    return { ok: errors.length === 0, errors };
  }
  if (babelParser) {
    try {
      babelParser.parse(code, {
        sourceType: "module",
        plugins: ["typescript", "jsx"],
      });
      return { ok: true, errors: [] };
    } catch (e) {
      return { ok: false, errors: [e.message] };
    }
  }
  return { ok: true, errors: [] };
}

function scoreComponent(rec, isAyphic) {
  const code = rec.code;
  let score = 0;

  const apis = new Set(rec.remotion_apis || []);
  if (apis.has("useCurrentFrame")) score += 25;
  if (apis.has("spring")) score += 15;
  if (apis.has("interpolate") || apis.has("interpolateColors")) score += 15;
  if (apis.has("AbsoluteFill")) score += 10;
  if (apis.has("Sequence") || apis.has("Series") || apis.has("TransitionSeries"))
    score += 12;
  if (apis.has("useVideoConfig")) score += 8;

  const isPureRoot =
    !isAyphic &&
    (apis.has("Composition") || apis.has("Still")) &&
    !apis.has("useCurrentFrame") &&
    !apis.has("spring") &&
    !apis.has("interpolate") &&
    !apis.has("Sequence") &&
    !apis.has("Series") &&
    !apis.has("TransitionSeries");
  if (isPureRoot) score -= 50;

  if (rec.lines >= 50 && rec.lines <= 350) score += 15;
  else if (rec.lines >= 30 && rec.lines <= 600) score += 8;

  const aliasImports =
    code.match(/import\s+[\s\S]*?from\s+["'](@\/|~\/|src\/)[^"']+["']/g) || [];
  const totalLocalDeps = (rec.local_import_count || 0) + aliasImports.length;

  if (totalLocalDeps === 0) score += 20;
  else if (totalLocalDeps === 1) score += 10;
  else if (totalLocalDeps <= 3) score += 2;
  else if (!isAyphic) score -= 15;

  if (isAyphic) {
    score += 40; // prioritize user's own high-quality Ayphic editor templates
  } else if (rec.stars >= 1000) score += 12;
  else if (rec.stars >= 100) score += 8;
  else if (rec.stars >= 20) score += 4;

  if ((rec.remotion_imports || []).some((i) => i.startsWith("@remotion/"))) {
    score += 10;
  }
  if (/className=/.test(code)) score += 4;
  if (/transform:|opacity:|clipPath|filter:/.test(code)) score += 6;

  return { score, isPureRoot, aliasImportCount: aliasImports.length, totalLocalDeps };
}

function readJsonl(filePath, origin) {
  if (!fs.existsSync(filePath)) return [];
  return fs
    .readFileSync(filePath, "utf8")
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => {
      try {
        return { ...JSON.parse(l), origin };
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

function main() {
  const ayphicRows = readJsonl(AYPHIC_JSONL, "ayphic");
  const githubRows = readJsonl(RAW_JSONL, "github");
  console.log(
    `Loaded ${ayphicRows.length} Ayphic templates/components + ${githubRows.length} GitHub scraped components. TSX AST parser: ${
      ts ? "TypeScript" : babelParser ? "@babel/parser" : "unavailable"
    }`
  );

  fs.rmSync(CLEAN_COMP_DIR, { recursive: true, force: true });
  fs.mkdirSync(CLEAN_COMP_DIR, { recursive: true });

  const valid = [];
  const seenHashes = new Set();
  let syntaxErrors = 0;
  let pureRootSkipped = 0;
  let duplicatesRemoved = 0;

  // Process Ayphic first so all unique Ayphic items are preserved
  for (const rec of [...ayphicRows, ...githubRows]) {
    const isAyphic = rec.origin === "ayphic";
    if (rec.sha256 && seenHashes.has(rec.sha256)) {
      duplicatesRemoved++;
      continue;
    }

    const syn = checkTsxSyntax(rec.code, rec.file || "comp.tsx");
    if (!syn.ok) {
      syntaxErrors++;
      continue;
    }

    const { score, isPureRoot, aliasImportCount, totalLocalDeps } = scoreComponent(
      rec,
      isAyphic
    );
    if (isPureRoot) {
      pureRootSkipped++;
      continue;
    }

    if (rec.sha256) seenHashes.add(rec.sha256);
    valid.push({
      ...rec,
      alias_import_count: aliasImportCount,
      total_local_deps: totalLocalDeps,
      quality_score: score,
    });
  }

  valid.sort((a, b) => b.quality_score - a.quality_score || b.stars - a.stars);

  const outStream = fs.createWriteStream(CLEAN_JSONL, "utf8");
  const apiCounts = {};
  const repoCounts = {};
  let totalLines = 0;
  let ayphicCount = 0;
  let githubCount = 0;

  for (let i = 0; i < valid.length; i++) {
    const rec = valid[i];
    const cleanId = `pico_rem_${String(i + 1).padStart(5, "0")}`;
    const origBase = path
      .basename(rec.file || `${cleanId}.tsx`)
      .replace(/^(rem|ayphic)_\d+_/, "");
    const cleanFileName = `${cleanId}_${origBase}`;

    fs.writeFileSync(path.join(CLEAN_COMP_DIR, cleanFileName), rec.code, "utf8");

    if (rec.origin === "ayphic") ayphicCount++;
    else githubCount++;

    const cleanRec = {
      id: cleanId,
      origin: rec.origin,
      source: rec.source || rec.origin,
      title: rec.title || null,
      description: rec.description || null,
      tags: rec.tags || null,
      aspectRatio: rec.aspectRatio || null,
      file: `components/${cleanFileName}`,
      quality_score: rec.quality_score,
      repo: rec.repo,
      stars: rec.stars,
      license: rec.license,
      remotion_version: rec.remotion_version,
      source_path: rec.source_path,
      lines: rec.lines,
      chars: rec.chars,
      local_import_count: rec.local_import_count,
      alias_import_count: rec.alias_import_count,
      total_local_deps: rec.total_local_deps,
      remotion_apis: rec.remotion_apis,
      remotion_imports: rec.remotion_imports,
      sha256: rec.sha256,
      code: rec.code,
    };
    outStream.write(JSON.stringify(cleanRec) + "\n");

    totalLines += rec.lines;
    repoCounts[rec.repo] = (repoCounts[rec.repo] || 0) + 1;
    for (const api of rec.remotion_apis || []) {
      apiCounts[api] = (apiCounts[api] || 0) + 1;
    }
  }
  outStream.end();

  const stats = {
    raw_ayphic_total: ayphicRows.length,
    raw_github_total: githubRows.length,
    duplicates_removed: duplicatesRemoved,
    syntax_errors_removed: syntaxErrors,
    pure_root_wrappers_removed: pureRootSkipped,
    clean_total: valid.length,
    clean_ayphic: ayphicCount,
    clean_github: githubCount,
    unique_repos_represented: Object.keys(repoCounts).length,
    avg_lines: valid.length ? Math.round(totalLines / valid.length) : 0,
    standalone_zero_local_or_alias_imports: valid.filter((x) => x.total_local_deps === 0).length,
    low_coupling_le_2_deps: valid.filter((x) => x.total_local_deps <= 2).length,
    top_apis: Object.entries(apiCounts).sort((a, b) => b[1] - a[1]),
    top_repos: Object.entries(repoCounts).sort((a, b) => b[1] - a[1]).slice(0, 20),
  };

  fs.writeFileSync(STATS_JSON, JSON.stringify(stats, null, 2), "utf8");
  console.log("\n=== CLEAN 2K DATASET STATS ===");
  console.log(JSON.stringify(stats, null, 2));
}

main();
