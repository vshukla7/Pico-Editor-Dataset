import fs from "node:fs";
import path from "node:path";

const REPOS_JSON = path.resolve("D:/code playground/Pico-Editor-Dataset/metadata/repos.json");
const headers = {
  "User-Agent": "pico-editor-dataset-scraper",
  Accept: "application/vnd.github+json",
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`HTTP ${res.status}: ${txt.slice(0, 150)}`);
  }
  return res.json();
}

async function main() {
  const existing = JSON.parse(fs.readFileSync(REPOS_JSON, "utf8"));
  const map = new Map(existing.map((r) => [r.full_name, r]));
  console.log(`Starting with ${map.size} existing repos.`);

  const queries = [
    { q: "remotion in:name,description,topics stars:>=2", pages: 6, sort: "stars" },
    { q: "remotion in:name,description,topics language:JavaScript stars:>=2", pages: 3, sort: "stars" },
    { q: "remotion in:name,description,topics stars:1..1 created:>=2024-06-01", pages: 5, sort: "updated" },
    { q: "remotion video in:name,description,topics stars:0..1 created:>=2025-06-01", pages: 4, sort: "updated" },
    { q: "useCurrentFrame remotion in:readme", pages: 3, sort: "stars" },
    { q: "remotion motion graphics in:name,description,topics,readme", pages: 3, sort: "stars" },
  ];

  let added = 0;
  for (const item of queries) {
    for (let page = 1; page <= item.pages; page++) {
      const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(
        item.q
      )}&sort=${item.sort}&order=desc&per_page=100&page=${page}`;
      console.log(`Searching [${item.q}] p${page}...`);
      let retries = 0;
      while (retries < 3) {
        try {
          const data = await fetchJson(url);
          const repos = data.items || [];
          for (const r of repos) {
            if (!r || !r.full_name) continue;
            if (r.archived && (r.stargazers_count || 0) < 5) continue;
            if (!/remotion/i.test(r.full_name + " " + (r.description || "") + " " + (r.topics || []).join(" "))) {
              continue;
            }
            if (!map.has(r.full_name)) {
              map.set(r.full_name, {
                full_name: r.full_name,
                clone_url: r.clone_url || `https://github.com/${r.full_name}.git`,
                stars: r.stargazers_count ?? 0,
                language: r.language || "TypeScript",
                license: r.license?.spdx_id || null,
                description: r.description || "",
                default_branch: r.default_branch || "main",
                source: "github-search-5k",
              });
              added++;
            }
          }
          console.log(`  Got ${repos.length} items (+${added} new, total=${map.size})`);
          if (repos.length < 100) {
            page = item.pages + 1; // exit page loop
          }
          break;
        } catch (e) {
          console.warn(`  Error: ${e.message}`);
          if (e.message.includes("403") || e.message.includes("429")) {
            retries++;
            console.log("  Rate limited -> sleeping 65s...");
            await sleep(65000);
          } else {
            break;
          }
        }
      }
      await sleep(6800);
    }
  }

  const out = Array.from(map.values()).sort((a, b) => b.stars - a.stars);
  fs.writeFileSync(REPOS_JSON, JSON.stringify(out, null, 2), "utf8");
  console.log(`\nFinished! Total repos in repos.json: ${out.length} (+${added} newly discovered).`);
}

main();
