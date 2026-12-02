import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.resolve("D:/code playground/Pico-Editor-Dataset");
fs.mkdirSync(path.join(OUT_DIR, "metadata"), { recursive: true });

const headers = {
  "User-Agent": "pico-editor-dataset-scraper",
  Accept: "application/vnd.github+json",
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status} for ${url}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

async function main() {
  const reposMap = new Map();

  const addRepo = (repo, source) => {
    if (!repo || !repo.full_name) return;
    if (repo.fork && (repo.stargazers_count || 0) < 20) return;
    if (repo.archived && (repo.stargazers_count || 0) < 20) return;
    const existing = reposMap.get(repo.full_name);
    if (!existing || (repo.stargazers_count || 0) > existing.stars) {
      reposMap.set(repo.full_name, {
        full_name: repo.full_name,
        clone_url: repo.clone_url || `https://github.com/${repo.full_name}.git`,
        stars: repo.stargazers_count ?? 0,
        language: repo.language || "TypeScript",
        license: repo.license?.spdx_id || null,
        description: repo.description || "",
        default_branch: repo.default_branch || "main",
        source,
      });
    }
  };

  // 1. Official remotion-dev org repos
  console.log("Fetching remotion-dev org repos...");
  try {
    const orgRepos = await fetchJson(
      "https://api.github.com/orgs/remotion-dev/repos?per_page=100&sort=updated"
    );
    for (const r of orgRepos) addRepo(r, "remotion-dev");
    console.log(`  Found ${orgRepos.length} remotion-dev repos`);
  } catch (e) {
    console.warn("Failed remotion-dev org fetch:", e.message);
  }

  // 2. GitHub repo searches (diverse Remotion queries)
  const queries = [
    "remotion in:name,description,topics language:TypeScript stars:>=10",
    "remotion video in:description,topics language:TypeScript stars:>=5",
    "useCurrentFrame remotion in:readme language:TypeScript stars:>=3",
    "remotion template OR motion graphics OR reels OR shorts stars:>=5",
    "\"@remotion/transitions\" OR \"@remotion/shapes\" OR \"remotion\" stars:>=3 language:TypeScript",
    "remotion created:>=2024-01-01 language:TypeScript stars:>=2",
  ];

  for (const q of queries) {
    for (let page = 1; page <= 2; page++) {
      const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(
        q
      )}&sort=stars&order=desc&per_page=100&page=${page}`;
      console.log(`Searching GitHub: [${q}] page ${page}...`);
      try {
        const data = await fetchJson(url);
        const items = data.items || [];
        for (const r of items) addRepo(r, "github-search");
        console.log(`  Got ${items.length} items (total unique: ${reposMap.size})`);
        if (items.length < 100) break;
      } catch (e) {
        console.warn(`  Search failed: ${e.message}`);
        if (e.message.includes("403") || e.message.includes("429")) {
          console.log("  Rate limited, waiting 65s...");
          await sleep(65000);
        } else {
          break;
        }
      }
      await sleep(7000);
    }
  }

  // 3. Also check Remotion showcase page for any extra GitHub links
  console.log("Checking remotion.dev/showcase for GitHub repos...");
  try {
    const html = await fetch("https://www.remotion.dev/showcase").then((r) =>
      r.text()
    );
    const matches = html.matchAll(
      /https:\/\/github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)/g
    );
    let showcaseCount = 0;
    for (const m of matches) {
      let fullName = m[1].replace(/\.git$/, "").replace(/\/+$/, "");
      if (
        fullName.includes("/issues") ||
        fullName.includes("/pull") ||
        fullName.includes("/blob")
      )
        continue;
      if (!reposMap.has(fullName)) {
        addRepo(
          {
            full_name: fullName,
            stargazers_count: 50,
            description: "From remotion.dev/showcase",
          },
          "remotion-showcase"
        );
        showcaseCount++;
      }
    }
    console.log(`  Added ${showcaseCount} extra repos from showcase`);
  } catch (e) {
    console.warn("Showcase fetch failed:", e.message);
  }

  const repos = Array.from(reposMap.values()).sort((a, b) => b.stars - a.stars);
  const outPath = path.join(OUT_DIR, "metadata", "repos.json");
  fs.writeFileSync(outPath, JSON.stringify(repos, null, 2), "utf8");
  console.log(`\nSaved ${repos.length} unique repos to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
