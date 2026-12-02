import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const SERVER_NM = "D:/code playground/Ayphic/Backend/server/node_modules";
const EDITOR_NM = "D:/code playground/Ayphic/Editor/client/node_modules";

const { bundle } = require(path.join(SERVER_NM, "@remotion/bundler"));
const { openBrowser, renderStill, selectComposition } = require(
  path.join(SERVER_NM, "@remotion/renderer")
);
const babelParser = require(path.join(SERVER_NM, "@babel/parser"));
const webpack = require(path.join(SERVER_NM, "webpack"));

const BASE_DIR = path.resolve("D:/code playground/Pico-Editor-Dataset");
const CLEAN_JSONL = path.join(BASE_DIR, "clean", "remotion_2k.jsonl");
const SHEETS_DIR = path.join(BASE_DIR, "sheets");
const WORK_DIR = path.join(BASE_DIR, "_render_work");
const SHIMS_DIR = path.join(BASE_DIR, "_render_shims");

fs.mkdirSync(SHEETS_DIR, { recursive: true });
fs.mkdirSync(WORK_DIR, { recursive: true });
fs.mkdirSync(SHIMS_DIR, { recursive: true });

const LIMIT = parseInt(process.env.LIMIT || "300", 10);
const BATCH_SIZE = parseInt(process.env.BATCH_SIZE || "20", 10);
const FRAMES = [0, 20, 45, 75];

const ALLOWED_PKGS = new Set([
  "react",
  "react-dom",
  "remotion",
  "zod",
  "lucide-react",
  "framer-motion",
  "@remotion/shapes",
  "@remotion/paths",
  "@remotion/media",
  "@remotion/media-utils",
  "@remotion/effects",
  "@remotion/player",
  "@remotion/zod-types",
  "ayphic-animations",
  "ayphic-captions",
]);

// Create offline Google Fonts shim
const googleFontShimPath = path.join(SHIMS_DIR, "google-fonts-shim.js");
fs.writeFileSync(
  googleFontShimPath,
  `export const fontFamily = "Inter, system-ui, -apple-system, sans-serif";
export const loadFont = () => ({
  fontFamily: "Inter, system-ui, -apple-system, sans-serif",
  waitUntilDone: async () => {},
});
export default { fontFamily, loadFont };
`,
  "utf8"
);

function getImports(code) {
  const pkgs = [];
  for (const m of code.matchAll(/from\s+["']([^"']+)["']/g)) {
    pkgs.push(m[1]);
  }
  for (const m of code.matchAll(/import\s+["']([^"']+)["']/g)) {
    pkgs.push(m[1]);
  }
  return pkgs;
}

function getPkgRoot(spec) {
  if (spec.startsWith("@")) {
    const parts = spec.split("/");
    return parts.slice(0, 2).join("/");
  }
  return spec.split("/")[0];
}

function isRenderableCandidate(rec) {
  if (rec.total_local_deps !== 0) return false;
  const code = rec.code;
  // Skip components that fetch external HTTP assets, staticFile assets, or Video/Audio tags (offline)
  if (/https?:\/\/[^\s"'`]+?\.(mp4|mov|webm|mp3|wav|png|jpg|jpeg|webp)/i.test(code)) return false;
  if (/\b(staticFile|OffthreadVideo|Audio|Video)\b/.test(code)) return false;
  if (/\bregisterRoot\b/.test(code)) return false;

  const imports = getImports(code);
  for (const imp of imports) {
    if (imp.startsWith(".") || imp.startsWith("@/") || imp.startsWith("~/")) return false;
    if (imp.startsWith("@remotion/google-fonts")) continue; // shimmed!
    const root = getPkgRoot(imp);
    if (!ALLOWED_PKGS.has(root)) return false;
  }
  return true;
}

function findExportedComponent(code) {
  try {
    const ast = babelParser.parse(code, {
      sourceType: "module",
      plugins: ["typescript", "jsx"],
    });
    let defaultExport = false;
    const namedExports = [];
    for (const node of ast.program.body) {
      if (node.type === "ExportDefaultDeclaration") {
        defaultExport = true;
      } else if (node.type === "ExportNamedDeclaration") {
        if (node.declaration) {
          if (node.declaration.type === "FunctionDeclaration" && node.declaration.id) {
            namedExports.push(node.declaration.id.name);
          } else if (node.declaration.type === "VariableDeclaration") {
            for (const d of node.declaration.declarations) {
              if (d.id && d.id.name) {
                const n = d.id.name;
                // Component names usually start with uppercase and aren't schema/config
                if (/^[A-Z]/.test(n)) namedExports.push(n);
              }
            }
          }
        }
        for (const s of node.specifiers || []) {
          if (s.exported && s.exported.name && /^[A-Z]/.test(s.exported.name)) {
            namedExports.push(s.exported.name);
          }
        }
      }
    }
    if (defaultExport) return { kind: "default", name: "DefaultComp" };
    if (namedExports.length > 0) return { kind: "named", name: namedExports[0] };
  } catch {}
  return null;
}

function buildWebpackOverride(batchDir) {
  return (config) => ({
    ...config,
    resolve: {
      ...config.resolve,
      modules: [
        batchDir,
        SERVER_NM,
        EDITOR_NM,
        "node_modules",
        ...(config.resolve?.modules || []),
      ],
      alias: {
        ...(config.resolve?.alias || {}),
        remotion: path.join(SERVER_NM, "remotion"),
        react: path.join(SERVER_NM, "react"),
        "react-dom": path.join(SERVER_NM, "react-dom"),
        zod: path.join(SERVER_NM, "zod"),
        "lucide-react": path.join(EDITOR_NM, "lucide-react"),
        "framer-motion": path.join(EDITOR_NM, "framer-motion"),
        "@remotion/shapes": path.join(SERVER_NM, "@remotion/shapes"),
        "@remotion/paths": path.join(SERVER_NM, "@remotion/paths"),
        "@remotion/media": path.join(SERVER_NM, "@remotion/media"),
        "@remotion/media-utils": path.join(SERVER_NM, "@remotion/media-utils"),
        "@remotion/effects": path.join(SERVER_NM, "@remotion/effects"),
        "ayphic-animations": "D:/code playground/Ayphic/Backend/shared/ayphic-animations/src/index.jsx",
        "ayphic-captions": "D:/code playground/Ayphic/Backend/shared/ayphic-captions/src/index.jsx",
      },
    },
    plugins: [
      ...(config.plugins || []),
      new webpack.NormalModuleReplacementPlugin(
        /^@remotion\/google-fonts(\/.*)?$/,
        googleFontShimPath
      ),
    ],
  });
}

async function renderBatch(batch, browser) {
  const batchDir = path.join(WORK_DIR, "batch");
  fs.rmSync(batchDir, { recursive: true, force: true });
  fs.mkdirSync(batchDir, { recursive: true });

  const imports = [];
  const compositions = [];

  for (let i = 0; i < batch.length; i++) {
    const { rec, exp } = batch[i];
    const ext = path.extname(rec.file || ".tsx") || ".tsx";
    const compFile = `Comp_${i}${ext}`;
    fs.writeFileSync(path.join(batchDir, compFile), rec.code, "utf8");

    const alias = `C_${i}`;
    if (exp.kind === "default") {
      imports.push(`import ${alias} from "./${compFile}";`);
    } else {
      imports.push(`import { ${exp.name} as ${alias} } from "./${compFile}";`);
    }

    const isPortrait = rec.aspectRatio === "9:16" || /1080.*1920|9:16|vertical|reel|short/i.test(rec.code);
    const width = isPortrait ? 1080 : 1920;
    const height = isPortrait ? 1920 : 1080;

    const compId = rec.id.replace(/_/g, "-");
    compositions.push(
      `      <Composition
        id="${compId}"
        component={SafeWrap(${alias})}
        durationInFrames={150}
        fps={30}
        width={${width}}
        height={${height}}
      />`
    );
  }

  const rootCode = `import React from "react";
import { AbsoluteFill, Composition, registerRoot } from "remotion";
${imports.join("\n")}

class ErrBound extends React.Component {
  constructor(props) { super(props); this.state = { err: false }; }
  static getDerivedStateFromError() { return { err: true }; }
  render() {
    if (this.state.err) return <AbsoluteFill style={{ backgroundColor: "#111" }} />;
    return this.props.children;
  }
}

const SafeWrap = (Comp) => (props) => (
  <ErrBound>
    <AbsoluteFill style={{ backgroundColor: "#0a0a0f" }}>
      <Comp {...props}>
        <div style={{ color: "#fff", fontSize: 64, fontWeight: 700, fontFamily: "sans-serif" }}>
          Motion Graphics
        </div>
      </Comp>
    </AbsoluteFill>
  </ErrBound>
);

const Root = () => (
  <>
${compositions.join("\n")}
  </>
);

registerRoot(Root);
`;

  const entryPath = path.join(batchDir, "index.tsx");
  fs.writeFileSync(entryPath, rootCode, "utf8");

  let bundleLocation;
  try {
    bundleLocation = await bundle({
      entryPoint: entryPath,
      webpackOverride: buildWebpackOverride(batchDir),
      onProgress: () => {},
    });
  } catch (e) {
    console.warn("  Batch bundle failed:", e.message.slice(0, 200));
    return [];
  }

  const manifest = [];
  const framesTmpDir = path.join(batchDir, "frames");
  fs.mkdirSync(framesTmpDir, { recursive: true });

  for (const { rec } of batch) {
    const compId = rec.id.replace(/_/g, "-");
    const sheetPath = path.join(SHEETS_DIR, `${rec.id}.jpg`);
    try {
      const comp = await selectComposition({
        serveUrl: bundleLocation,
        id: compId,
        puppeteerInstance: browser,
      });

      const isPortrait = comp.height > comp.width;
      const scale = isPortrait ? 0.30 : 0.35;
      const framePaths = [];
      for (const f of FRAMES) {
        const outPng = path.join(framesTmpDir, `${rec.id}_f${f}.png`);
        await renderStill({
          composition: comp,
          serveUrl: bundleLocation,
          output: outPng,
          frame: f,
          scale,
          puppeteerInstance: browser,
        });
        framePaths.push(outPng);
      }

      manifest.push({
        id: rec.id,
        frames: framePaths,
        labels: FRAMES.map((f) => `f=${f}`),
        out: sheetPath,
      });
    } catch (e) {
      console.warn(`  [FAIL ${rec.id}]:`, e.message.split("\n")[0]);
    }
  }

  if (manifest.length > 0) {
    const manifestPath = path.join(batchDir, "manifest.json");
    fs.writeFileSync(manifestPath, JSON.stringify(manifest), "utf8");
    execFileSync("py", [path.join(BASE_DIR, "scripts", "stitch_sheets.py"), manifestPath], {
      stdio: "inherit",
    });
  }

  return manifest.map((m) => m.id);
}

async function main() {
  const rows = fs
    .readFileSync(CLEAN_JSONL, "utf8")
    .trim()
    .split("\n")
    .map(JSON.parse);

  const candidates = [];
  for (const rec of rows) {
    if (fs.existsSync(path.join(SHEETS_DIR, `${rec.id}.jpg`))) continue;
    if (!isRenderableCandidate(rec)) continue;
    const exp = findExportedComponent(rec.code);
    if (!exp) continue;
    candidates.push({ rec, exp });
    if (candidates.length >= LIMIT) break;
  }

  console.log(`Found ${candidates.length} offline-renderable Remotion components (LIMIT=${LIMIT}).`);
  if (candidates.length === 0) return;

  const chromePath = "C:/Program Files/Google/Chrome/Application/chrome.exe";
  const browser = await openBrowser("chrome", {
    browserExecutable: fs.existsSync(chromePath) ? chromePath : undefined,
    chromiumOptions: { args: ["--no-sandbox", "--disable-dev-shm-usage"] },
  });

  let renderedTotal = 0;
  try {
    for (let i = 0; i < candidates.length; i += BATCH_SIZE) {
      const batch = candidates.slice(i, i + BATCH_SIZE);
      console.log(`\nRendering batch ${Math.floor(i / BATCH_SIZE) + 1} (${batch.length} components)...`);
      const okIds = await renderBatch(batch, browser);
      renderedTotal += okIds.length;
      console.log(`  Rendered +${okIds.length} sheets (session total: ${renderedTotal})`);
    }
  } finally {
    await browser.close({ silent: false });
    fs.rmSync(WORK_DIR, { recursive: true, force: true });
  }
  console.log(`\nDone! Rendered ${renderedTotal} contact image sheets into ${SHEETS_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
