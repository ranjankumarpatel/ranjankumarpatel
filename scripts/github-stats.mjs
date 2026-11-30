// Renders assets/github-stats.svg and assets/top-langs.svg from the GitHub GraphQL API.
//
// Runs as the token's owner, so private and organisation work is counted.
// This repo is public: only combined totals are written or logged. Never print
// repository or organisation names, and never print raw API error messages
// (they can contain those names).
//
// Usage: GH_TOKEN=<token with repo + read:org> node scripts/github-stats.mjs

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const token = process.env.STATS_TOKEN || process.env.GH_TOKEN;
if (!token) {
  console.error("Set STATS_TOKEN or GH_TOKEN.");
  process.exit(1);
}

const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "assets");

// tokyonight, matching the other README cards.
const theme = { bg: "#1a1b27", title: "#70a5fd", text: "#38bdae", muted: "#565f89" };
const font = "'Segoe UI', Ubuntu, 'Helvetica Neue', sans-serif";

async function gql(query, variables = {}) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `bearer ${token}`, "user-agent": "profile-stats" },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GitHub API HTTP ${res.status}`);
  const body = await res.json();
  if (!body.data) {
    // Error types only: messages can name private repositories or organisations.
    const types = [...new Set((body.errors ?? []).map((e) => e.type ?? "UNKNOWN"))];
    throw new Error(`GitHub API error (${types.join(", ")})`);
  }
  return body.data;
}

const AFFILIATIONS = "[OWNER, ORGANIZATION_MEMBER, COLLABORATOR]";
// Generated or vendored files, not code I write.
const EXCLUDED_LANGUAGES = new Set(["Roff"]);

async function fetchTotals() {
  const { viewer } = await gql(`{
    viewer {
      organizations { totalCount }
      pullRequests { totalCount }
      issues { totalCount }
      repositories(ownerAffiliations: ${AFFILIATIONS}, isFork: false) { totalCount }
      contributionsCollection {
        contributionYears
        contributionCalendar { totalContributions }
      }
    }
  }`);

  const years = viewer.contributionsCollection.contributionYears;
  const perYear = await gql(`{
    viewer {
      ${years
        .map(
          (y) =>
            `y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") { contributionCalendar { totalContributions } }`,
        )
        .join("\n")}
    }
  }`);
  const allTime = Object.values(perYear.viewer).reduce(
    (sum, y) => sum + y.contributionCalendar.totalContributions,
    0,
  );

  return {
    allTime,
    lastYear: viewer.contributionsCollection.contributionCalendar.totalContributions,
    pullRequests: viewer.pullRequests.totalCount,
    issues: viewer.issues.totalCount,
    repositories: viewer.repositories.totalCount,
    organisations: viewer.organizations.totalCount,
  };
}

async function fetchLanguages() {
  const bytes = new Map();
  let after = null;
  do {
    const { viewer } = await gql(
      `query ($after: String) {
        viewer {
          repositories(first: 100, after: $after, ownerAffiliations: ${AFFILIATIONS}, isFork: false) {
            pageInfo { hasNextPage endCursor }
            nodes {
              languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
                edges { size node { name color } }
              }
            }
          }
        }
      }`,
      { after },
    );
    for (const repo of viewer.repositories.nodes) {
      for (const edge of repo?.languages?.edges ?? []) {
        if (EXCLUDED_LANGUAGES.has(edge.node.name)) continue;
        const entry = bytes.get(edge.node.name) ?? { color: edge.node.color ?? "#8b949e", size: 0 };
        entry.size += edge.size;
        bytes.set(edge.node.name, entry);
      }
    }
    const page = viewer.repositories.pageInfo;
    after = page.hasNextPage ? page.endCursor : null;
  } while (after);

  const top = [...bytes.entries()]
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.size - a.size)
    .slice(0, 8);
  const total = top.reduce((sum, l) => sum + l.size, 0);
  return top.map((l) => ({ ...l, pct: (l.size / total) * 100 }));
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const num = (n) => n.toLocaleString("en-US");

function card(width, height, title, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">
  <rect width="${width}" height="${height}" rx="4.5" fill="${theme.bg}"/>
  <text x="25" y="35" font-family="${font}" font-size="18" font-weight="600" fill="${theme.title}">${esc(title)}</text>
${body}
</svg>
`;
}

function statsCard(t) {
  const rows = [
    ["Contributions (all time)", t.allTime],
    ["Contributions (last year)", t.lastYear],
    ["Pull requests", t.pullRequests],
    ["Issues", t.issues],
    ["Repositories", t.repositories],
    ["Organisations", t.organisations],
  ];
  const body = rows
    .map(([label, value], i) => {
      const y = 66 + i * 22;
      return `  <text x="25" y="${y}" font-family="${font}" font-size="14" font-weight="600" fill="${theme.text}">${esc(label)}</text>
  <text x="425" y="${y}" text-anchor="end" font-family="${font}" font-size="14" font-weight="700" fill="${theme.text}">${num(value)}</text>`;
    })
    .join("\n");
  return card(450, 195, "GitHub Stats (public + private)", body);
}

function langsCard(langs) {
  const barWidth = 300;
  let x = 25;
  const bar = langs
    .map((l) => {
      const w = (l.pct / 100) * barWidth;
      const rect = `    <rect x="${x.toFixed(2)}" y="52" width="${w.toFixed(2)}" height="8" fill="${l.color}"/>`;
      x += w;
      return rect;
    })
    .join("\n");
  const legend = langs
    .map((l, i) => {
      const cx = 30 + (i % 2) * 155;
      const cy = 84 + Math.floor(i / 2) * 25;
      return `  <circle cx="${cx}" cy="${cy}" r="5" fill="${l.color}"/>
  <text x="${cx + 12}" y="${cy + 4}" font-family="${font}" font-size="11" fill="${theme.text}">${esc(l.name)} ${l.pct.toFixed(1)}%</text>`;
    })
    .join("\n");
  const body = `  <clipPath id="bar"><rect x="25" y="52" width="${barWidth}" height="8" rx="4"/></clipPath>
  <g clip-path="url(#bar)">
${bar}
  </g>
${legend}`;
  return card(350, 195, "Most Used Languages", body);
}

const [totals, langs] = await Promise.all([fetchTotals(), fetchLanguages()]);
await mkdir(outDir, { recursive: true });
await writeFile(join(outDir, "github-stats.svg"), statsCard(totals));
await writeFile(join(outDir, "top-langs.svg"), langsCard(langs));
console.log("Wrote assets/github-stats.svg and assets/top-langs.svg");
