import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const SERVER_NM = "D:/code playground/Ayphic/Backend/server/node_modules";
const EDITOR_NM = "D:/code playground/Ayphic/Editor/client/node_modules";

const { bundle } = require(path.join(SERVER_NM, "@remotion/bundler"));
const { renderMedia, selectComposition } = require(
  path.join(SERVER_NM, "@remotion/renderer")
);
const babelParser = require(path.join(SERVER_NM, "@babel/parser"));
const ffmpegInstaller = require(path.join(SERVER_NM, "@ffmpeg-installer/ffmpeg"));

const inputTsx = process.argv[2];
const outputMp4 = process.argv[3] || inputTsx.replace(/\.tsx?$/i, ".mp4");

if (!inputTsx || !fs.existsSync(inputTsx)) {
  console.error("Usage: node render_benchmark.mjs <path/to/component.tsx> [output.mp4]");
  process.exit(1);
}

let rawCode = fs.readFileSync(inputTsx, "utf8");
// Strip markdown fences if model wrapped output in ```tsx / ```typescript ... ```
const fenceMatch = rawCode.match(/```(?:typescript|tsx|ts|jsx|js)?\s*\n([\s\S]*?)```/);
if (fenceMatch) rawCode = fenceMatch[1];

// Detect exported component name
let importStmt = `import { DynamicShowcase as TargetComp } from "./Target";`;
try {
  const ast = babelParser.parse(rawCode, {
    sourceType: "module",
    plugins: ["typescript", "jsx"],
  });
  let hasDefault = false;
  const named = [];
  for (const node of ast.program.body) {
    if (node.type === "ExportDefaultDeclaration") hasDefault = true;
    else if (node.type === "ExportNamedDeclaration") {
      if (node.declaration?.id?.name) named.push(node.declaration.id.name);
      for (const d of node.declaration?.declarations || []) {
        if (d.id?.name && /^[A-Z]/.test(d.id.name)) named.push(d.id.name);
      }
    }
  }
  if (named.includes("DynamicShowcase")) {
    importStmt = `import { DynamicShowcase as TargetComp } from "./Target";`;
  } else if (named.length > 0) {
    importStmt = `import { ${named[0]} as TargetComp } from "./Target";`;
  } else if (hasDefault) {
    importStmt = `import TargetComp from "./Target";`;
  }
} catch (e) {
  console.error("TSX parse error in generated code:", e.message);
  process.exit(2);
}

const tmpDir = path.resolve("D:/code playground/Pico-Editor-Dataset/_bench_work");
fs.rmSync(tmpDir, { recursive: true, force: true });
fs.mkdirSync(tmpDir, { recursive: true });

fs.writeFileSync(path.join(tmpDir, "Target.tsx"), rawCode, "utf8");
fs.writeFileSync(
  path.join(tmpDir, "index.tsx"),
  `import React from "react";
import { Composition, registerRoot } from "remotion";
${importStmt}

const Root = () => (
  <Composition
    id="DynamicShowcase"
    component={TargetComp}
    durationInFrames={150}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
`,
  "utf8"
);

const webpackOverride = (config) => ({
  ...config,
  resolve: {
    ...config.resolve,
    modules: [tmpDir, SERVER_NM, EDITOR_NM, "node_modules", ...(config.resolve?.modules || [])],
    alias: {
      ...(config.resolve?.alias || {}),
      remotion: path.join(SERVER_NM, "remotion"),
      react: path.join(SERVER_NM, "react"),
      "react-dom": path.join(SERVER_NM, "react-dom"),
      "lucide-react": path.join(EDITOR_NM, "lucide-react"),
    },
  },
});

async function main() {
  console.log("Bundling:", inputTsx);
  const serveUrl = await bundle({
    entryPoint: path.join(tmpDir, "index.tsx"),
    webpackOverride,
  });

  const chromePath = "C:/Program Files/Google/Chrome/Application/chrome.exe";
  const comp = await selectComposition({
    serveUrl,
    id: "DynamicShowcase",
    browserExecutable: fs.existsSync(chromePath) ? chromePath : undefined,
  });

  console.log("Rendering MP4 to:", outputMp4);
  await renderMedia({
    composition: comp,
    serveUrl,
    codec: "h264",
    outputLocation: outputMp4,
    browserExecutable: fs.existsSync(chromePath) ? chromePath : undefined,
    ffmpegExecutable: ffmpegInstaller.path,
  });

  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log("Rendered successfully:", outputMp4);
}

main().catch((e) => {
  console.error("Render failed:", e);
  fs.rmSync(tmpDir, { recursive: true, force: true });
  process.exit(1);
});
